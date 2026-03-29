
# Kalkulator Stratton — Opis Aplikacji (v3)

## 1. Cel i Kontekst Systemu

Aplikacja to zaawansowany **Kalkulator Optymalizacji Wynagrodzeń (Client-Side SPA)** zbudowany w oparciu o **React 19** i **TypeScript 5.8 (strict mode)**. Narzędzie służy do symulacji kosztów zatrudnienia w dwóch modelach:

1. **Model Standard (As-Is):** Tradycyjne zatrudnienie (UoP/UZ) z pełnym oskładkowaniem ZUS i PIT.
2. **Model Eliton Prime™ PLUS (To-Be):** Model optymalizowany — wynagrodzenie podzielone na część zasadniczą (pieniężną, stanowiącą podstawę ZUS) oraz świadczenie niepieniężne zwolnione z ZUS (opodatkowane wyłącznie PIT na podstawie art. 12 i 22 ustawy o PIT, rok 2025).

Aplikacja działa w trybie **offline-first**, przechowując dane w `localStorage`. Eksport do plików `.xlsx` i `.pdf` odbywa się po stronie klienta.

---

## 2. Stos Technologiczny

| Warstwa | Technologia |
|---|---|
| Framework | React 19, TypeScript 5.8 strict, Vite 6 |
| Stylizacja | Tailwind CSS 4 (CDN), motyw w `shared/config/theme.ts` |
| Stan | Context API (`CompanyContext`, `EmployeeContext`, `CalculationContext`, `ConfirmContext`) |
| Obliczenia | Silnik podatkowy w `features/tax-engine`, Web Worker dla ≥50 pracowników |
| Excel export | ExcelJS 4.3.0 (CDN, `window.ExcelJS`) |
| Excel import | SheetJS/XLSX (CDN, autodetekcja kolumn) |
| PDF export | Natywne `window.print()` + generatory stron w `services/offerPdfV3` i `services/ofertaZgrubna` |
| Testy | Vitest (169 testów, `features/tax-engine/tests/`) |

---

## 3. Architektura

Projekt stosuje **Domain-Driven Design** z hierarchią katalogów:

```
entities/          — modele danych (Pracownik, Firma, Config, Wyniki)
features/          — logika dziedziny i widoki kroków
  tax-engine/      — silnik obliczeń podatkowych + testy + Web Worker
  steps/           — komponenty kroków aplikacji
store/             — Context Providers (Company, Employee, Calculation, Confirm)
shared/            — UI komponenty, ikony, i18n, utils, typy globalne
services/          — generatory PDF i Excel
hooks/             — hooki wielokrotnego użytku
```

### Konteksty stanu

- **`CompanyContext`** — dane firmy (`Firma`) i globalna konfiguracja podatkowa (`Config`)
- **`EmployeeContext`** — tablica `Pracownik[]`, CRUD, duplikacja, import
- **`CalculationContext`** — wyniki obliczeń (`GlobalneWyniki`), prowizja, stan widoku porównania
- **`ConfirmContext`** — globalny dialog potwierdzenia (danger/warning)

---

## 4. Model Danych

### Pracownik (`entities/employee/model.ts`)

| Pole | Typ | Opis |
|---|---|---|
| `typUmowy` | `'UOP' \| 'UZ'` | Rodzaj umowy |
| `trybSkladek` | `'PELNE' \| 'BEZ_CHOROBOWEJ' \| 'STUDENT_UZ' \| 'INNY_TYTUL' \| 'EMERYT_RENCISTA'` | Tryb ZUS |
| `kupTyp` | `'STANDARD' \| 'PODWYZSZONE' \| 'PROC_20' \| 'PROC_50'` | Koszty uzyskania przychodu |
| `pit2` | `string` (`"300"/"150"/"100"/"0"`) | Kwota zmniejszająca zaliczkę PIT |
| `pitMode` | `'AUTO' \| 'FLAT_12' \| 'FLAT_32' \| 'FLAT_0'` | Tryb zaliczki PIT |
| `ulgaMlodych` | `boolean` | Ulga dla młodych (<26 lat) |
| `skladkaFP` | `boolean` | Składka FP/FGŚP (auto-wyłączana wg wieku/płci) |
| `nettoDocelowe` | `number` | Oczekiwane wynagrodzenie "na rękę" |
| `nettoZasadnicza` | `number` | Baza do ZUS w modelu Podział (domyślnie min. krajowa) |

### Konfiguracja globalna (`entities/company/model.ts`)

Parametry podatkowe 2025: progi PIT (12%/32%, limit 120 000 zł), kwota wolna (30 000 zł), stawki ZUS (pracownik/pracodawca), limit ulgi dla młodych (85 528 zł), płaca minimalna (4 666 zł brutto). Konfiguracja zawiera datę ważności — aplikacja wyświetla **baner ostrzegawczy** gdy data zbliża się lub minęła.

---

## 5. Silnik Obliczeniowy (`features/tax-engine/`)

### Algorytmy

- **`obliczWariantStandard(pracownik, stawkaWypadkowa, config)`** — pełne obliczenie brutto, ZUS, PIT, kosztu pracodawcy dla modelu standardowego
- **`obliczWariantPodzial(pracownik, stawkaWypadkowa, nettoZasadnicza, config)`** — obliczenie z podziałem na zasadniczą + świadczenie niepieniężne
- **`obliczNettoZBrutto(brutto, params, config)`** — konwersja brutto → netto z uwzględnieniem KUP, PIT, ZUS
- **`znajdzBruttoDlaNetto(netto, params, config)`** — iteracyjny "reverse gross-up" (bisekcja) dla zadanego netto

### Mechanizm Podziału

```
Zasadnicza Netto  = nettoZasadnicza (input)
Świadczenie Netto = nettoDocelowe - Zasadnicza Netto
ZUS               = naliczany TYLKO od brutto zasadniczej
PIT               = naliczany od (brutto zasadnicze + brutto świadczenia)
Świadczenie Brutto = gross-up iteracyjny (tylko PIT, brak ZUS)
```

Oszczędność = różnica kosztu pracodawcy między modelem Standard a Podział, pomniejszona o prowizję.

### Web Worker (`features/tax-engine/workers/calculationWorker.ts`)

Dla zespołów ≥ 50 pracowników obliczenia są przenoszone do dedykowanego wątku. `CalculationContext` utrzymuje synchroniczne wyniki (przez `useMemo`) jako natychmiastowy fallback, a wyniki workerowe (`useState`) zastępują je gdy gotowe. In-flight worker jest terminowany przy każdej zmianie wejść.

---

## 6. Przepływ Użytkownika

### Krok 1: Firma (`StepFirma`)
Walidacja NIP z sumą kontrolną. Konfiguracja stawki wypadkowej ZUS. Mock-up lookupów GUS.

### Krok 2: Pracownicy (`StepPracownicy`)
- Dwupanelowy layout: lista (z wyszukiwaniem, multi-select, bulk-delete) + panel szczegółów
- CRUD: dodaj, duplikuj, usuń, edytuj inline
- Import z Excela: heurystyczny parser nagłówków (SheetJS)
- Ostrzeżenie przy ulga dla młodych gdy roczny szacunek przekracza limit 85 528 zł

### Krok 3: Wynik Standard (`StepWynikStandard`)
- Szczegółowa tabela wyliczeń dla modelu as-is
- Kolumna "Kwota do ZUS" (`NettoZasadniczaCell`) z lokalnym stanem (edycja bez re-renderu całej tabeli)
- Live preview oszczędności przy edycji kwoty zasadniczej
- Bulk-set: Ustaw Min. Krajową / Min. UZ dla wszystkich widocznych wierszy

### Krok 4: Wynik Podział (`StepWynikPodzial`)
- Tabela mechaniki podziału z sekcjami collapsible
- Wizualizacja przepływu pieniądza (Netto → Brutto → Koszt pracodawcy)
- Panel ustawień indywidualnych per pracownik

### Krok 5: Porównanie (`StepPorownanie`)
- Zestawienie kosztów Standard vs Eliton Prime™ PLUS
- Dwie karty modeli (Standard ~24% / PLUS 26%) z przełącznikiem aktywnej karty
- Stan karty i stawek prowizji trwale przechowywany w `CalculationContext`
- Wyliczenie ROI, oszczędności miesięcznej i rocznej

### Krok 6: Podsumowanie (`StepPodsumowanie`)
- Manager Dashboard: KPI tiles, wykresy pasków CSS
- Baza zapisanych kalkulacji w `localStorage`
- Eksport Excel: Analiza Finansowa (`generatePremiumExcel`), Raport Menadżerski (`excelGenerator`), Pełna Historia (`generateFullHistoryExcel`)
- Eksport PDF: oferta handlowa wielostronicowa

### Szybka Symulacja (`StepSzybkaSymulacja`)
- Kalkulator jednego pracownika z pełnym podglądem wyliczeń
- Eksport indywidualnego raportu Excel (`generateEmployeeSimulationExcel`)

---

## 7. Generatory Excel (`services/`, `features/steps/summary/`, `features/steps/simulation/`)

Wszystkie raporty używają **ExcelJS 4.3.0 via CDN** z jednolitym standardem wizualnym:

| Cecha | Standard |
|---|---|
| Logo | Eliton Prime™ w wierszu 1 (160×52 px, wysokość wiersza 60) |
| Zamrożenie | Freeze pane na wierszu nagłówkowym/KPI |
| Kolory zakładek | Granat `#0F172A` (Podsumowanie), Niebieski `#1E40AF` (Kalkulator) |
| Druk | A4 landscape, fitToPage, fitToWidth:1 |
| Nagłówek/stopka | Eliton Prime™ + data / nazwa pliku + numer strony |
| Waluta | `#,##0.00 "zł"` wszędzie (spójne) |

### Pliki generatorów

| Plik | Opis | Odbiorcy |
|---|---|---|
| `generatePremiumExcel.ts` | Analiza Finansowa Podwyżek (2 arkusze: Dashboard KPI + Kalkulator Podwyżek interaktywny) | Klient |
| `excelGenerator.ts` → `generateManagementReport` | Raport Menadżerski (2 arkusze) | Właściciel firmy |
| `generateFullHistoryExcel.ts` | Pełna Historia Kalkulacji (5 arkuszy: pracownicy, standard, podział, porównanie, podsumowanie) | Księgowy / wewnętrzny |
| `generateEmployeeSimulationExcel.ts` | Raport Indywidualny Pracownika (5 arkuszy) | Pracownik / HR |
| `excelGenerator.ts` → `generateImportTemplate` | Szablon importu z walidacją dropdown | Wewnętrzny |

---

## 8. Generatory PDF (`services/`)

| Katalog | Opis |
|---|---|
| `services/offerPdfV3/` | Oferta handlowa v3 — wielostronicowy dokument z logo i tabelami |
| `services/ofertaZgrubna/pages5/` | Oferta zgrubna 5-stronicowa (Cover, Mechanizm, KosztZaniechania, Wiarygodność, Warianty, KolejneKroki) |
| `services/offerLegalizacjaPremii/` | Oferta legalizacji premii |

---

## 9. Wytyczne UI/UX

- **Motyw Microsoft D365** — jasne tło `#faf9f8`, linie `#edebe9`, akcent `#0078d4`
- **Kolorystyka funkcjonalna:** Granat `#0F172A` (nagłówki), Zielony `#059669` (zysk/oszczędność), Bursztynowy `#D97706` (ostrzeżenie), Czerwony `#ef4444` (strata/danger)
- **Animacje:** `animate-in fade-in` z konfigurowalnymi timingami w `shared/config/theme.ts`
- **Responsywność:** Kolumny zwijane na mobile, overflow-x dla tabel, ChevronLeft back-button w panelu pracownika
- **Dostępność:** Confirm dialog z wariantami `danger`/`warning`, komunikaty walidacyjne inline

---

## 10. Reguły Deweloperskie

1. **Optymalizacja tabel:** Inputy w tabelach używają lokalnego stanu + `onBlur` — nie powodują re-renderu całej listy (patrz `NettoZasadniczaCell`, `NettoInput` w `EmployeeDetailPanel`)
2. **Matematyka walutowa:** Wszystkie obliczenia przez `roundCurrency` (2 miejsca dziesiętne). Zaliczki PIT zawsze `Math.round` do pełnych złotych
3. **Single Source of Truth:** Tablica `pracownicy` w `EmployeeContext`. Zmiana w jednym kroku propaguje do wszystkich
4. **TypeScript strict:** Brak `any` poza `window.ExcelJS` (typed w `shared/types/global.d.ts`). Wszystkie publiczne API z interfejsami
5. **Testy:** Vitest — uruchamiaj `npm test` po każdej zmianie logiki podatkowej. 169 testów pokrywa gross-up, KUP (w tym UZ PROC_20/PROC_50), ZUS (wszystkie tryby), wariant Podział
6. **ExcelJS:** Mutuj właściwości obiektu (`ws.properties.tabColor`, `ws.pageSetup.paperSize = 9`) — nigdy nie zastępuj całych obiektów (`ws.properties = {...}` powoduje błędy XML w Excelu)
