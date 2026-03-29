# Architektura CRM — Kalkulator Stratton / Eliton Prime™
> Wersja: 1.0 | Data: 2026-03-29 | Stack: React 19 + TypeScript 5.8 + Vite 6

---

## 1. Kontekst i Cel

### Dla kogo jest CRM
Narzędzie dla doradców sprzedaży Eliton Prime™, którzy:
- Pozyskują firmy i przeprowadzają analizę wstępną
- Generują oferty z Kalkulatora (PDF + Excel)
- Prowadzą relację od leadu do aktywnego klienta

### Jak CRM integruje się z istniejącą aplikacją

```
┌──────────────────────────────────────────────────────────┐
│                 KALKULATOR STRATTON                       │
│  StepFirma → StepPracownicy → Wyniki → StepPodsumowanie  │
│       ↕ ZapisanaKalkulacja (historia lokalna)            │
└────────────────────┬─────────────────────────────────────┘
                     │  sync dwukierunkowy
                     ▼
┌──────────────────────────────────────────────────────────┐
│                      CRM MODULE                          │
│  Lead → Kontakt → Firma → Szansa → Umowa → Klient        │
│        + Aktywności + Pipeline + Raporty                 │
└──────────────────────────────────────────────────────────┘
```

**Kluczowe połączenia z istniejącym kodem:**
- `ZapisanaKalkulacja` (historia) → `SzansaSprzedazy.kalkulacjaId`
- `Firma` (entity) → `FirmaCRM` (rozszerzona o pola CRM)
- `Pracownik[]` → import/eksport przez `ImportModal`
- Generatory PDF (3 szablony) → `AktywnoscCRM.typ: 'OFERTA'`

---

## 2. Model Domenowy (Entities)

### 2.1 Lejek Sprzedaży — Etapy

```
PROSPEKT → PIERWSZY_KONTAKT → ANALIZA → OFERTA → NEGOCJACJE → UMOWA → KLIENT
    [10%]        [20%]         [35%]    [50%]       [75%]     [90%]   [100%]
```

| Etap | Opis | Trigger wyjścia | Dokument |
|------|------|----------------|----------|
| `PROSPEKT` | Firma zidentyfikowana, brak kontaktu | Pierwszy telefon/email | — |
| `PIERWSZY_KONTAKT` | Rozmowa kwalifikacyjna | Zgoda na spotkanie/analizę | Notatka |
| `ANALIZA` | Dane firmy w kalkulatorze | Gotowa analiza wstępna | `ofertaZgrubna` (V5) |
| `OFERTA` | Pełna oferta Eliton Prime™ | Oferta wysłana | `offerPdfV3` (12 stron) |
| `NEGOCJACJE` | Pytania, zmiany warunków | Decyzja | `offerLegalizacjaPremii` |
| `UMOWA` | Podpisanie umowy | Umowa podpisana | Kontrakt |
| `KLIENT` | Aktywny klient, rozliczenia miesięczne | — | Raporty Excel |

```typescript
// entities/crm/szansa/model.ts

export type EtapLejka =
  | 'PROSPEKT'
  | 'PIERWSZY_KONTAKT'
  | 'ANALIZA'
  | 'OFERTA'
  | 'NEGOCJACJE'
  | 'UMOWA'
  | 'KLIENT'
  | 'ZAMKNIETY_WYGRANA'
  | 'ZAMKNIETY_PRZEGRANA';

export type PrzyczynaPrzegranej =
  | 'CENA'
  | 'BRAK_ZAINTERESOWANIA'
  | 'KONKURENCJA'
  | 'BRAK_BUDZETU'
  | 'ODLOZONE'
  | 'INNE';

export interface SzansaSprzedazy {
  id: string;                          // UUID
  firmaCrmId: string;                  // FK → FirmaCRM
  kontaktId: string;                   // FK → KontaktCRM (główna osoba decyzyjna)
  etap: EtapLejka;
  dataUtworzenia: string;              // ISO
  dataOstatniejZmiany: string;         // ISO
  dataZamkniecia?: string;             // ISO — planowana lub faktyczna
  wartoscMiesięczna: number;           // PLN — szacowana oszczędność pracodawcy/miesiąc
  wartoscRoczna: number;               // = wartoscMiesięczna * 12
  liczbaPracownikow: number;           // z analizy wstępnej
  prawdopodobienstwoProcent: number;   // override lub auto z etapu
  kalkulacjaId?: string;               // FK → ZapisanaKalkulacja.id (lokalna historia)
  przyczynaPrzegranej?: PrzyczynaPrzegranej;
  notatkiPrzegrana?: string;
  opiekunId: string;                   // FK → UzytkownikCRM
  tagi: string[];
}
```

---

### 2.2 Firma CRM (rozszerzenie istniejącej `Firma`)

```typescript
// entities/crm/firma/model.ts

import { Firma } from '../../company/model';

export type StatusFirmyCRM =
  | 'LEAD'          // niezweryfikowana
  | 'PROSPECT'      // zakwalifikowana
  | 'KLIENT_AKTYWNY'
  | 'KLIENT_NIEAKTYWNY'
  | 'ZABLOKOWANA';

export type BranzaFirmy =
  | 'PRODUKCJA'
  | 'BUDOWNICTWO'
  | 'IT'
  | 'HANDEL'
  | 'USLGI'
  | 'FINANSE'
  | 'ZDROWIE'
  | 'EDUKACJA'
  | 'INNA';

export interface FirmaCRM {
  id: string;                          // UUID
  firma: Firma;                        // PEŁNA istniejąca encja Firma (nip, nazwa, adres, itd.)
  status: StatusFirmyCRM;
  branza: BranzaFirmy;
  zrodloPozyskania:
    | 'COLD_CALL'
    | 'POLECENIE'
    | 'TARGI'
    | 'SOCIAL_MEDIA'
    | 'STRONA_WWW'
    | 'INBOUND'
    | 'INNE';
  dataUtworzenia: string;              // ISO
  dataOstatniegokontaktu?: string;     // ISO — auto-aktualizowane
  liczbaPracownikowFirmy?: number;     // deklarowana przez klienta
  szacowanyBudzetMiesięczny?: number;  // PLN
  wwwFirmy?: string;
  notatki?: string;
  kontakty: KontaktCRM[];              // embedded — lista osób w firmie
  szanse: SzansaSprzedazy[];          // embedded lub FK[]
  historia: ZdarzenieHistorii[];       // log zmian (immutable)
}
```

---

### 2.3 Kontakt CRM

```typescript
// entities/crm/kontakt/model.ts

export type RolaKontaktu =
  | 'DECYDENT'          // Właściciel / Prezes / Dyrektor
  | 'WPLYWOWY'          // HR Manager / CFO
  | 'UZYTKOWNIK'        // Specjalista kadr
  | 'BLOKER'            // Osoba utrudniająca
  | 'CHAMPION';         // Wewnętrzny sojusznik

export interface KontaktCRM {
  id: string;
  firmaCrmId: string;
  imie: string;
  nazwisko: string;
  stanowisko: string;
  rola: RolaKontaktu;
  email?: string;
  telefon?: string;
  linkedInUrl?: string;
  notatki?: string;
  dataUtworzenia: string;
  preferowanyKanalKontaktu: 'TELEFON' | 'EMAIL' | 'LINKEDIN' | 'SPOTKANIE';
}
```

---

### 2.4 Aktywność CRM

```typescript
// entities/crm/aktywnosc/model.ts

export type TypAktywnosci =
  | 'TELEFON'
  | 'EMAIL'
  | 'SPOTKANIE'
  | 'DEMO'
  | 'OFERTA'              // wygenerowany PDF z kalkulatora
  | 'ANALIZA_WSTEPNA'     // ofertaZgrubna (V5)
  | 'PREZENTACJA'
  | 'FOLLOW_UP'
  | 'NOTATKA'
  | 'UMOWA';

export type StatusAktywnosci = 'ZAPLANOWANA' | 'ZAKONCZONA' | 'ANULOWANA';

export interface AktywnoscCRM {
  id: string;
  szansaId: string;                    // FK → SzansaSprzedazy
  firmaCrmId: string;
  kontaktId?: string;
  opiekunId: string;
  typ: TypAktywnosci;
  status: StatusAktywnosci;
  dataAktywnosci: string;              // ISO — kiedy się odbyła lub ma się odbyć
  czas?: number;                       // minuty — czas trwania
  tematRozmowy?: string;
  notatki?: string;
  wynik?: 'POZYTYWNY' | 'NEUTRALNY' | 'NEGATYWNY';
  plikPdf?: {                          // link do wygenerowanego dokumentu
    typ: 'ELITON_PRIME' | 'LEGALIZACJA_PREMII' | 'ANALIZA_WSTEPNA';
    kalkulacjaId: string;
    dataWygenerowania: string;
  };
  zadanieNastepne?: ZadanieCRM;
}

export interface ZadanieCRM {
  id: string;
  szansaId: string;
  opiekunId: string;
  tytul: string;
  dataTerminu: string;                 // ISO — deadline
  priorytet: 'NISKI' | 'SREDNI' | 'WYSOKI' | 'PILNY';
  status: 'OTWARTE' | 'ZAKONCZONE' | 'PRZETERMINOWANE';
  powiadomienie?: number;              // minuty przed terminem
  notatki?: string;
}
```

---

### 2.5 Umowa Klienta

```typescript
// entities/crm/umowa/model.ts

export type StatusUmowy = 'DRAFT' | 'WYSLANA' | 'PODPISANA' | 'AKTYWNA' | 'WYPOWIEDZIANA';

export interface UmowaCRM {
  id: string;
  firmaCrmId: string;
  szansaId: string;
  numer: string;                       // np. "ELT/2026/0042"
  dataZawarcia: string;               // ISO
  dataObowiazywaniaOd: string;        // ISO
  dataObowiazywaniaDo?: string;       // ISO — null = bezterminowo
  status: StatusUmowy;
  modelProwizji: 'STANDARD' | 'PLUS'; // 28% vs 26%
  stawkaProwizji: number;             // % — może być negocjowana
  liczbaPracownikowObjętych: number;
  szacowanaOszczednoscMiesieczna: number;
  kalkulacjaId: string;               // FK → ZapisanaKalkulacja (snapshot)
  podpisanyPrzez?: string;            // imię i nazwisko
  uwagi?: string;
}
```

---

### 2.6 Zdarzenie Historii (Audit Log)

```typescript
// entities/crm/historia/model.ts

export type TypZdarzenia =
  | 'FIRMA_DODANA'
  | 'ETAP_ZMIENIONY'
  | 'OFERTA_WYSLANA'
  | 'KALKULACJA_ZAPISANA'
  | 'UMOWA_PODPISANA'
  | 'STATUS_ZMIENIONY'
  | 'KONTAKT_DODANY'
  | 'NOTATKA_DODANA';

export interface ZdarzenieHistorii {
  id: string;
  timestamp: string;              // ISO
  typ: TypZdarzenia;
  opiekunId: string;
  poprzedniStanJSON?: string;     // snapshot przed zmianą (Zod-validated)
  nowyStanJSON?: string;          // snapshot po zmianie
  opis: string;                   // czytelny log
}
```

---

## 3. Architektura Warstw (DDD)

```
entities/crm/
├── firma/
│   └── model.ts              FirmaCRM, StatusFirmyCRM, BranzaFirmy
├── kontakt/
│   └── model.ts              KontaktCRM, RolaKontaktu
├── szansa/
│   └── model.ts              SzansaSprzedazy, EtapLejka
├── aktywnosc/
│   └── model.ts              AktywnoscCRM, ZadanieCRM
├── umowa/
│   └── model.ts              UmowaCRM
├── historia/
│   └── model.ts              ZdarzenieHistorii
└── index.ts                  re-export publiczne

features/crm/
├── pipeline/
│   ├── PipelineKanban.tsx    widok Kanban kolumn (etapy)
│   ├── PipelineList.tsx      widok lista z filtrowaniem
│   └── PipelineCard.tsx      karta szansy
├── firms/
│   ├── FirmList.tsx          lista firm CRM
│   ├── FirmDetail.tsx        profil firmy (+ embedded szanse, aktywności)
│   └── FirmForm.tsx          formularz dodaj/edytuj
├── contacts/
│   ├── ContactList.tsx
│   └── ContactForm.tsx
├── activities/
│   ├── ActivityFeed.tsx      timeline aktywności (per firma / per szansa)
│   ├── ActivityForm.tsx      dodaj aktywność + zadanie
│   └── TaskList.tsx          lista zadań (todo dla opiekuna)
├── reports/
│   ├── SalesDashboard.tsx    KPI (MRR, ARR, konwersja, lejek)
│   ├── FunnelChart.tsx       wizualizacja etapów lejka
│   ├── MonthlyReport.tsx     raport miesięczny dla managementu
│   └── ExportCRM.tsx         eksport do Excel / CSV
└── integration/
    ├── useSyncKalkulator.ts   sync ZapisanaKalkulacja ↔ SzansaSprzedazy
    └── useCrmOffer.ts         wyzwalacz generatorów PDF z poziomu CRM

store/crm/
├── CrmContext.tsx             główny kontekst CRM (firmy, szanse, aktywności)
├── CrmPipelineContext.tsx     widok pipeline + filtry
├── CrmTasksContext.tsx        zadania + powiadomienia
└── crmStorage.ts             persystencja (localStorage lub API REST)

hooks/crm/
├── useFirmaActions.ts        CRUD dla FirmaCRM
├── useSzansaActions.ts       zmiana etapów, zamykanie szans
├── useAktywnoscActions.ts    logowanie aktywności
└── useCrmSearch.ts           pełnotekstowe przeszukiwanie CRM

shared/utils/
└── crmFormatters.ts          formatowanie walut, dat, etapów dla CRM
```

---

## 4. Przepływ Danych

### 4.1 Nowy Lead → Szansa

```
[Sprzedawca]
     │
     ▼
FirmForm.tsx (NIP → auto-fetch GUS)
     │  FirmaCRM { status: 'LEAD' }
     ▼
CrmContext.addFirma()
     │
     ▼
SzansaSprzedazy { etap: 'PROSPEKT' }
     │  automatycznie tworzona przy pierwszym kontakcie
     ▼
ActivityForm.tsx → AktywnoscCRM { typ: 'TELEFON', status: 'ZAKONCZONA' }
     │
     ▼  (zmiana etapu)
SzansaSprzedazy { etap: 'ANALIZA' }
     │
     ▼
[Kalkulator] → StepFirma (wczytaj dane firmy z FirmaCRM)
              → StepPracownicy (importuj pracowników)
              → StepPodsumowanie → ZapisanaKalkulacja
     │  sync przez useSyncKalkulator
     ▼
SzansaSprzedazy.kalkulacjaId = ZapisanaKalkulacja.id
SzansaSprzedazy.wartoscRoczna = oszczednoscRoczna
     │
     ▼
ActivityFeed → AktywnoscCRM { typ: 'ANALIZA_WSTEPNA', plikPdf: {...} }
```

### 4.2 Oferta → Zamknięcie

```
[Oferta wygenerowana]
AktywnoscCRM { typ: 'OFERTA', plikPdf: { typ: 'ELITON_PRIME', ... } }
SzansaSprzedazy { etap: 'OFERTA' }
     │
     ▼
[Negocjacje / Pytania]
ZadanieCRM { tytul: 'Follow-up po ofercie', dataTerminu: +3 dni }
     │
     ▼
[Decyzja TAK]
SzansaSprzedazy { etap: 'UMOWA' }
UmowaCRM { status: 'DRAFT' → 'PODPISANA' }
FirmaCRM { status: 'KLIENT_AKTYWNY' }
     │
     ▼
[Decyzja NIE]
SzansaSprzedazy { etap: 'ZAMKNIETY_PRZEGRANA', przyczynaPrzegranej: 'CENA' }
ZdarzenieHistorii { typ: 'ETAP_ZMIENIONY', ... }
```

---

## 5. Store — Zarządzanie Stanem CRM

```typescript
// store/crm/CrmContext.tsx

interface CrmContextType {
  // Dane
  firmy: FirmaCRM[];
  szanse: SzansaSprzedazy[];
  aktywnosci: AktywnoscCRM[];
  zadania: ZadanieCRM[];
  umowy: UmowaCRM[];

  // CRUD Firmy
  addFirma: (firma: Omit<FirmaCRM, 'id' | 'dataUtworzenia' | 'historia'>) => string;
  updateFirma: (id: string, patch: Partial<FirmaCRM>) => void;
  deleteFirma: (id: string) => void;

  // Pipeline
  zmienEtap: (szansaId: string, nowyEtap: EtapLejka, notatka?: string) => void;
  zamknijWygrana: (szansaId: string, umowa: Omit<UmowaCRM, 'id'>) => void;
  zamknijPrzegrana: (szansaId: string, przyczyna: PrzyczynaPrzegranej, notatki?: string) => void;

  // Aktywności
  logAktywnosc: (aktywnosc: Omit<AktywnoscCRM, 'id'>) => void;
  addZadanie: (zadanie: Omit<ZadanieCRM, 'id'>) => void;
  completeZadanie: (zadanieId: string) => void;

  // Integracja z Kalkulatorem
  syncKalkulacja: (kalkulacja: ZapisanaKalkulacja) => void; // upsert szansy
  getFirmyDlaImportu: () => Pick<Firma, 'nip' | 'nazwa' | 'adres'>[];
}
```

### Persystencja — Wielopoziomowa

```
Poziom 1 (lokalna):  encrypted localStorage (jak istniejąca historia)
Poziom 2 (API REST): opcjonalne — backend Express + PostgreSQL lub Supabase
Poziom 3 (eksport):  ZIP z plikami JSON (GDPR-compliant backup)
```

---

## 6. UI — Nowe Ekrany

### 6.1 Pipeline Kanban

```
┌────────────┬──────────────┬──────────────┬──────────────┬──────────────┐
│  PROSPEKT  │   ANALIZA    │    OFERTA    │  NEGOCJACJE  │    UMOWA     │
│    (3)     │     (5)      │     (7)      │     (2)      │     (1)      │
├────────────┼──────────────┼──────────────┼──────────────┼──────────────┤
│ ┌────────┐ │ ┌──────────┐ │ ┌──────────┐ │ ┌──────────┐ │ ┌──────────┐ │
│ │ABC Sp. │ │ │XYZ Sp.z │ │ │Firma DEF │ │ │GHI S.A. │ │ │JKL Sp.  │ │
│ │12 prac.│ │ │oo 45 pr.│ │ │23 pracow.│ │ │60 pracow│ │ │30 pracow│ │
│ │8 400/m │ │ │36 200/m │ │ │15 600/m  │ │ │52 800/m │ │ │22 000/m │ │
│ └────────┘ │ └──────────┘ │ └──────────┘ │ └──────────┘ │ └──────────┘ │
│            │ ┌──────────┐ │ ┌──────────┐ │             │             │
│            │ │...       │ │ │...       │ │             │             │
└────────────┴──────────────┴──────────────┴──────────────┴─────────────-┘
  Drag & Drop między kolumnami → zmiana etapu + log aktywności
```

### 6.2 Profil Firmy CRM

```
┌─────────────────────────────────────────────────────────────┐
│  [ABC Sp. z o.o.]  ●  KLIENT_AKTYWNY  ● Produkcja          │
│  NIP: 123-456-78-90 | ul. Lipowa 5, Warszawa               │
│  Kontakt: Jan Kowalski (DECYDENT) | +48 600 100 200        │
│  Opiekun: Anna Nowak | Szansa: 45 000 PLN/rok              │
├──────────────────┬────────────────────────────────────────--┤
│  AKTYWNOŚCI      │  SZANSE I OFERTY                         │
│  ─────────────── │  ────────────────────────────────────── │
│  📞 15.03 Telefon│  [AKTYWNA] Eliton Prime™ — 30 pracow.  │
│  📄 20.03 Oferta │  Oszczędność: 38 400 PLN/rok            │
│  ✅ 25.03 Umowa  │  Umowa: ELT/2026/0042 (10.03.2026)     │
│  📅 Zadanie:     │  [ZAMK.] Legalizacja premii — odrzuc.  │
│     Follow-up    │                                         │
│     +7 dni       │                                         │
├──────────────────┴─────────────────────────────────────────┤
│  [Otwórz w Kalkulatorze] [Generuj Raport] [Dodaj Notatke]  │
└─────────────────────────────────────────────────────────────┘
```

### 6.3 Dashboard Sprzedażowy

```
┌────────────┬────────────┬────────────┬────────────┐
│  MRR       │  ARR       │  Lejek     │  Konwersja │
│  28 400 zł │ 340 800 zł │  18 szans  │  24%       │
└────────────┴────────────┴────────────┴────────────┘

  Lejek wartości          Aktywność w tygodniu
  ─────────────────       ──────────────────────
  PROSPEKT   ████░  12%   📞 Telefony:      8
  ANALIZA    ████░  23%   📧 Emaile:        5
  OFERTA     ████░  30%   📅 Spotkania:     3
  NEGOCJACJE ████░  18%   📄 Oferty PDF:    2
  UMOWA      ████░  17%
```

---

## 7. Integracja z Kalkulatorem

### 7.1 Hook: `useSyncKalkulator`

```typescript
// features/crm/integration/useSyncKalkulator.ts

export const useSyncKalkulator = () => {
  const { szanse, syncKalkulacja, zmienEtap } = useCrm();
  const { historia } = useHistory(); // istniejący HistoryContext

  // Gdy pojawi się nowa ZapisanaKalkulacja → upsert szansy CRM
  const syncFromHistory = useCallback((kalkulacja: ZapisanaKalkulacja) => {
    syncKalkulacja(kalkulacja);
    // Jeśli szansa była na etapie ANALIZA → przesuń do OFERTA (sugestia)
  }, [syncKalkulacja]);

  // Wczytaj dane FirmaCRM do istniejącego StepFirma
  const loadFirmToKalkulator = useCallback((firmaCrmId: string) => {
    const firma = getCrmFirma(firmaCrmId);
    if (firma) loadFirmaToContext(firma.firma);
  }, []);

  return { syncFromHistory, loadFirmToKalkulator };
};
```

### 7.2 Dodatkowy przycisk w `StepPodsumowanie`

```
[Zapisz do historii]  → istniejące (bez zmian)
[Zapisz + Dodaj do CRM]  → NOWE: tworzy/aktualizuje SzansaSprzedazy
```

### 7.3 Dodatkowy przycisk w `StepDashboard`

```
[Nowa kalkulacja]      → istniejące
[Wczytaj z historii]   → istniejące
[Wczytaj z CRM]        → NOWE: lista firm CRM z szansami + import danych firmy
```

---

## 8. API REST (Backend — Opcjonalny Poziom 2)

Jeśli CRM ma działać wielostanowiskowo (wielu doradców), potrzebny jest backend:

```
Express (istniejący server/index.js rozbudowany)
    │
    ├── POST   /api/crm/firmy              create FirmaCRM
    ├── GET    /api/crm/firmy              list (z filtrowaniem)
    ├── GET    /api/crm/firmy/:id          get by id
    ├── PATCH  /api/crm/firmy/:id          partial update
    ├── DELETE /api/crm/firmy/:id
    │
    ├── POST   /api/crm/szanse
    ├── PATCH  /api/crm/szanse/:id/etap    { etap, notatka }
    ├── POST   /api/crm/szanse/:id/zamknij { wynik, przyczyna }
    │
    ├── POST   /api/crm/aktywnosci
    ├── GET    /api/crm/aktywnosci?szansaId=...
    │
    ├── POST   /api/crm/zadania
    ├── PATCH  /api/crm/zadania/:id/complete
    │
    ├── POST   /api/crm/sync/kalkulacja    { kalkulacjaId } → upsert szansy
    └── GET    /api/crm/raporty/pipeline   → dane do SalesDashboard
```

**Baza danych** (wybór):
- **Etap 1 (Solo)** — encrypted localStorage (istniejący `secureSetItem`)
- **Etap 2 (Zespół)** — SQLite (lokalnie) lub PostgreSQL via Supabase
- **Etap 3 (Enterprise)** — PostgreSQL + Redis (cache pipeline) + S3 (PDFy)

---

## 9. Walidacja Danych (Zod)

```typescript
// store/crm/crmSchemas.ts

import { z } from 'zod';

export const SzansaSchema = z.object({
  id: z.string().uuid(),
  firmaCrmId: z.string().uuid(),
  etap: z.enum(['PROSPEKT','PIERWSZY_KONTAKT','ANALIZA','OFERTA',
                 'NEGOCJACJE','UMOWA','KLIENT','ZAMKNIETY_WYGRANA','ZAMKNIETY_PRZEGRANA']),
  wartoscMiesięczna: z.number().min(0).max(10_000_000),
  liczbaPracownikow: z.number().int().min(1).max(10_000),
  prawdopodobienstwoProcent: z.number().min(0).max(100),
  dataUtworzenia: z.string().datetime(),
  tagi: z.array(z.string().max(50)).max(10),
});

export const FirmaCrmSchema = z.object({
  id: z.string().uuid(),
  firma: FirmaSchema,                      // istniejący schemat z backupSchema.ts
  status: z.enum(['LEAD','PROSPECT','KLIENT_AKTYWNY','KLIENT_NIEAKTYWNY','ZABLOKOWANA']),
  branza: z.enum(['PRODUKCJA','BUDOWNICTWO','IT','HANDEL',
                   'USLGI','FINANSE','ZDROWIE','EDUKACJA','INNA']),
});

export const CrmBackupSchema = z.object({
  version: z.literal(1),
  exportDate: z.string().datetime(),
  firmy: z.array(FirmaCrmSchema),
  szanse: z.array(SzansaSchema),
  aktywnosci: z.array(AktywnoscSchema),
  zadania: z.array(ZadanieSchema),
  umowy: z.array(UmowaSchema),
});
```

---

## 10. Plan Implementacji — Etapy

### Etap 1 — Fundament (2–3 dni)
- [ ] `entities/crm/*/model.ts` — wszystkie typy TypeScript
- [ ] `store/crm/CrmContext.tsx` — kontekst z localStorage
- [ ] `store/crm/crmSchemas.ts` — walidacja Zod
- [ ] `features/crm/firms/FirmList.tsx` + `FirmDetail.tsx`
- [ ] Nawigacja: nowy krok `-3` lub osobny moduł `/crm`

### Etap 2 — Pipeline (2–3 dni)
- [ ] `features/crm/pipeline/PipelineKanban.tsx` — drag & drop
- [ ] `features/crm/activities/ActivityFeed.tsx`
- [ ] `features/crm/activities/ActivityForm.tsx`
- [ ] `features/crm/activities/TaskList.tsx` — alerty o deadlinach

### Etap 3 — Integracja (1–2 dni)
- [ ] `features/crm/integration/useSyncKalkulator.ts`
- [ ] Dodanie "Zapisz + Dodaj do CRM" w `StepPodsumowanie`
- [ ] Dodanie "Wczytaj z CRM" w `StepDashboard`
- [ ] `features/crm/reports/SalesDashboard.tsx`

### Etap 4 — Backend (opcjonalny, 3–5 dni)
- [ ] Rozbudowa `server/index.js` o endpointy CRM
- [ ] Wybór bazy (SQLite → PostgreSQL)
- [ ] Autentykacja (JWT) + role (admin, sprzedawca)
- [ ] Synchronizacja offline-first (conflict resolution)

---

## 11. Metryki Sprzedażowe — KPI Dashboard

| Metrika | Formuła | Cel |
|---------|---------|-----|
| **MRR** | Σ `UmowaCRM.szacowanaOszczednoscMiesieczna` aktywnych | Wzrost MoM |
| **ARR** | MRR × 12 | — |
| **Konwersja Lejka** | `ZAMKNIETY_WYGRANA` / (`WYGRANA` + `PRZEGRANA`) | > 25% |
| **Avg. Cykl Sprzedaży** | Śr. dni od `PROSPEKT` do `UMOWA` | < 30 dni |
| **Avg. Wartość Szansy** | Śr. `SzansaSprzedazy.wartoscRoczna` | > 40k PLN |
| **Aktywność/Tydzień** | Liczba `AktywnoscCRM` | > 15/tydz. |
| **Pipeline Coverage** | Σ szacowana wartość pipeline / target kwartalny | > 3x |

---

## 12. Bezpieczeństwo i RODO

```
Dane osobowe przechowywane w CRM:
  KontaktCRM: imię, nazwisko, email, telefon, LinkedIn
  → Podstawa: art. 6 ust. 1 lit. b RODO (umowa/działania przed umową)
  → Retencja: do 3 lat od ostatniego kontaktu

Techniczne środki ochrony:
  ✅ Szyfrowanie localStorage (istniejący secureSetItem/secureGetItem)
  ✅ Zod walidacja przy imporcie/eksporcie
  ✅ Audit log w ZdarzenieHistorii (immutable)
  ⬜ Prawo do usunięcia: `anonymizeKontakt(id)` → zastąpienie danych hash'em
  ⬜ Eksport danych (RODO art. 20): `exportKontaktData(id)` → JSON

Backup:
  ZIP z plikami JSON (zaszyfrowany kluczem użytkownika)
  Format: CrmBackupSchema (Zod-validated przy przywracaniu)
```

---

*Architektura zaprojektowana z zachowaniem pełnej kompatybilności z istniejącymi entities, hooks i services aplikacji Kalkulator Stratton.*
