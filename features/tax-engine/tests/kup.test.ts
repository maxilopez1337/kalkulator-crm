import { describe, it, expect } from 'vitest';
import { obliczNettoZBrutto } from '../logic/grossUp';
import { obliczWariantStandard, DEFAULT_CONFIG } from '../index';
import type { CalcParams } from '../logic/grossUp';
import type { Pracownik } from '../../../entities/employee/model';

const CFG = JSON.parse(JSON.stringify(DEFAULT_CONFIG));

// ── Helpers ──────────────────────────────────────────────────────────────────

const uzParams = (
  kupTyp: CalcParams['kupTyp'],
  trybSkladek: CalcParams['trybSkladek'] = 'PELNE'
): CalcParams => ({
  typUmowy: 'UZ',
  trybSkladek,
  choroboweAktywne: false,
  pit2: '0',
  ulgaMlodych: false,
  kupTyp,
  pitMode: 'AUTO',
});

const uopParams = (kupTyp: CalcParams['kupTyp']): CalcParams => ({
  typUmowy: 'UOP',
  trybSkladek: 'PELNE',
  choroboweAktywne: true,
  pit2: '0',
  ulgaMlodych: false,
  kupTyp,
  pitMode: 'AUTO',
});

const makeUzPracownik = (
  nettoDocelowe: number,
  kupTyp: Pracownik['kupTyp'],
  trybSkladek: Pracownik['trybSkladek'] = 'PELNE'
): Pracownik => ({
  id: 1,
  imie: 'Test',
  nazwisko: 'Testowy',
  dataUrodzenia: '1990-01-01',
  plec: 'M',
  typUmowy: 'UZ',
  trybSkladek,
  choroboweAktywne: false,
  pit2: '0',
  ulgaMlodych: false,
  kupTyp,
  pitMode: 'AUTO',
  nettoDocelowe,
  nettoZasadnicza: nettoDocelowe * 0.5,
  skladkaFP: false,
  skladkaFGSP: false,
});

// ── 1. UNIT: obliczNettoZBrutto KUP dla UZ ───────────────────────────────────

describe('KUP dla Umowy Zlecenie (PROC_20 i PROC_50)', () => {
  const BRUTTO = 5000;

  describe('PELNE składki, choroboweAktywne=false', () => {
    // ZUS: emerytalna 9.76% = 488, rentowa 1.5% = 75, chorobowa = 0 → suma = 563
    // podstawaKup = BRUTTO - 563 = 4437

    it('PROC_20: KUP = 20% z (brutto – ZUS)', () => {
      const res = obliczNettoZBrutto(BRUTTO, uzParams('PROC_20'), CFG);
      // 4437 * 0.20 = 887.40
      expect(res.kup).toBeCloseTo(887.4, 2);
    });

    it('PROC_50: KUP = 50% z (brutto – ZUS)', () => {
      const res = obliczNettoZBrutto(BRUTTO, uzParams('PROC_50'), CFG);
      // 4437 * 0.50 = 2218.50
      expect(res.kup).toBeCloseTo(2218.5, 2);
    });

    it('PROC_50 obniża PIT względem PROC_20 (wyższa ulga → mniejszy podatek)', () => {
      const r20 = obliczNettoZBrutto(BRUTTO, uzParams('PROC_20'), CFG);
      const r50 = obliczNettoZBrutto(BRUTTO, uzParams('PROC_50'), CFG);
      expect(r50.pit).toBeLessThan(r20.pit);
    });

    it('PROC_50 daje wyższe netto niż PROC_20 przy tym samym brutto', () => {
      const r20 = obliczNettoZBrutto(BRUTTO, uzParams('PROC_20'), CFG);
      const r50 = obliczNettoZBrutto(BRUTTO, uzParams('PROC_50'), CFG);
      expect(r50.netto).toBeGreaterThan(r20.netto);
    });

    it('PROC_20: podstawaPit = brutto − ZUS − KUP (zaokrąglona)', () => {
      const res = obliczNettoZBrutto(BRUTTO, uzParams('PROC_20'), CFG);
      // 5000 - 563 - 887.40 = 3549.60 → 3550
      expect(res.podstawaPit).toBe(3550);
    });

    it('PROC_50: podstawaPit = brutto − ZUS − KUP (zaokrąglona)', () => {
      const res = obliczNettoZBrutto(BRUTTO, uzParams('PROC_50'), CFG);
      // 5000 - 563 - 2218.50 = 2218.50 → 2219
      expect(res.podstawaPit).toBe(2219);
    });

    it('PROC_20: netto ≈ 3611.67', () => {
      const res = obliczNettoZBrutto(BRUTTO, uzParams('PROC_20'), CFG);
      // 5000 - 563 - 399.33 - 426 = 3611.67
      expect(res.netto).toBeCloseTo(3611.67, 1);
    });

    it('PROC_50: netto ≈ 3771.67', () => {
      const res = obliczNettoZBrutto(BRUTTO, uzParams('PROC_50'), CFG);
      // 5000 - 563 - 399.33 - 266 = 3771.67
      expect(res.netto).toBeCloseTo(3771.67, 1);
    });
  });

  describe('STUDENT_UZ (brak składek ZUS)', () => {
    // ZUS = 0, zdrowotna = 0
    // podstawaKup = BRUTTO (brak ZUS)

    it('PROC_20: KUP = 20% z brutto (ZUS = 0)', () => {
      const res = obliczNettoZBrutto(BRUTTO, uzParams('PROC_20', 'STUDENT_UZ'), CFG);
      // 5000 * 0.20 = 1000
      expect(res.kup).toBeCloseTo(1000.0, 2);
    });

    it('PROC_50: KUP = 50% z brutto (ZUS = 0)', () => {
      const res = obliczNettoZBrutto(BRUTTO, uzParams('PROC_50', 'STUDENT_UZ'), CFG);
      // 5000 * 0.50 = 2500
      expect(res.kup).toBeCloseTo(2500.0, 2);
    });

    it('STUDENT_UZ PROC_20: zdrowotna = 0, netto = brutto − PIT', () => {
      const res = obliczNettoZBrutto(BRUTTO, uzParams('PROC_20', 'STUDENT_UZ'), CFG);
      expect(res.zdrowotna).toBe(0);
      // pit = 4000 * 12% = 480; netto = 5000 - 480 = 4520
      expect(res.netto).toBe(4520);
    });

    it('STUDENT_UZ PROC_50: netto = brutto − PIT', () => {
      const res = obliczNettoZBrutto(BRUTTO, uzParams('PROC_50', 'STUDENT_UZ'), CFG);
      // pit = 2500 * 12% = 300; netto = 5000 - 300 = 4700
      expect(res.netto).toBe(4700);
    });
  });
});

// ── 2. UNIT: UOP – KUP ryczałtowe ────────────────────────────────────────────

describe('KUP dla Umowy o Pracę (stałe kwoty)', () => {
  it('STANDARD: KUP = 250 zł niezależnie od brutto', () => {
    const r1 = obliczNettoZBrutto(3000, uopParams('STANDARD'), CFG);
    const r2 = obliczNettoZBrutto(8000, uopParams('STANDARD'), CFG);
    expect(r1.kup).toBe(250);
    expect(r2.kup).toBe(250);
  });

  it('PODWYZSZONE: KUP = 300 zł niezależnie od brutto', () => {
    const r1 = obliczNettoZBrutto(3000, uopParams('PODWYZSZONE'), CFG);
    const r2 = obliczNettoZBrutto(8000, uopParams('PODWYZSZONE'), CFG);
    expect(r1.kup).toBe(300);
    expect(r2.kup).toBe(300);
  });

  it('PODWYZSZONE daje niższy PIT od STANDARD (wyższa ulga)', () => {
    const rSTD = obliczNettoZBrutto(5000, uopParams('STANDARD'), CFG);
    const rPOD = obliczNettoZBrutto(5000, uopParams('PODWYZSZONE'), CFG);
    expect(rPOD.pit).toBeLessThanOrEqual(rSTD.pit);
  });
});

// ── 3. INTEGRATION: obliczWariantStandard z UZ KUP ───────────────────────────

describe('obliczWariantStandard – KUP UZ (integracja)', () => {
  const STAWKA_WYPADKOWA = 1.67;
  const NETTO = 3500;

  it('PROC_20: kup / (brutto − ZUSprac) ≈ 20%', () => {
    const p = makeUzPracownik(NETTO, 'PROC_20');
    const wynik = obliczWariantStandard(p, STAWKA_WYPADKOWA, CFG);
    const podstawaKup = wynik.brutto - wynik.zusPracownik.suma;
    const efektywnyProc = wynik.kup / podstawaKup;
    expect(efektywnyProc).toBeCloseTo(0.2, 3);
  });

  it('PROC_50: kup / (brutto − ZUSprac) ≈ 50%', () => {
    const p = makeUzPracownik(NETTO, 'PROC_50');
    const wynik = obliczWariantStandard(p, STAWKA_WYPADKOWA, CFG);
    const podstawaKup = wynik.brutto - wynik.zusPracownik.suma;
    const efektywnyProc = wynik.kup / podstawaKup;
    expect(efektywnyProc).toBeCloseTo(0.5, 3);
  });

  it('PROC_50 wymaga niższego brutto niż PROC_20 dla tego samego netto', () => {
    const p20 = makeUzPracownik(NETTO, 'PROC_20');
    const p50 = makeUzPracownik(NETTO, 'PROC_50');
    const w20 = obliczWariantStandard(p20, STAWKA_WYPADKOWA, CFG);
    const w50 = obliczWariantStandard(p50, STAWKA_WYPADKOWA, CFG);
    // Wyższe KUP → niższy PIT → niższe brutto wymagane do osiągnięcia tego samego netto
    expect(w50.brutto).toBeLessThan(w20.brutto);
  });

  it('PROC_50 jest tańszy dla pracodawcy niż PROC_20 (niższe koszty)', () => {
    const p20 = makeUzPracownik(NETTO, 'PROC_20');
    const p50 = makeUzPracownik(NETTO, 'PROC_50');
    const w20 = obliczWariantStandard(p20, STAWKA_WYPADKOWA, CFG);
    const w50 = obliczWariantStandard(p50, STAWKA_WYPADKOWA, CFG);
    expect(w50.kosztPracodawcy).toBeLessThan(w20.kosztPracodawcy);
  });

  it('netto obliczone odwrotnie odpowiada docelowemu (gross-up precyzja)', () => {
    const p20 = makeUzPracownik(NETTO, 'PROC_20');
    const wynik = obliczWariantStandard(p20, STAWKA_WYPADKOWA, CFG);
    // Binary search powinien trafić netto z dokładnością do 1 grosza
    expect(wynik.netto).toBeCloseTo(NETTO, 0);
  });

  it('STUDENT_UZ PROC_50: ZUS pracownika = 0, zdrowotna = 0', () => {
    const p = makeUzPracownik(NETTO, 'PROC_50', 'STUDENT_UZ');
    const wynik = obliczWariantStandard(p, STAWKA_WYPADKOWA, CFG);
    expect(wynik.zusPracownik.suma).toBe(0);
    expect(wynik.zdrowotna).toBe(0);
  });

  it('STUDENT_UZ: ZUS pracodawcy = 0', () => {
    const p = makeUzPracownik(NETTO, 'PROC_20', 'STUDENT_UZ');
    const wynik = obliczWariantStandard(p, STAWKA_WYPADKOWA, CFG);
    expect(wynik.zusPracodawca.suma).toBe(0);
  });
});
