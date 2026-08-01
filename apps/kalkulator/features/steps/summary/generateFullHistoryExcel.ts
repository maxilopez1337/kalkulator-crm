import { Firma } from '../../../entities/company/model';
import { GlobalneWyniki } from '../../../entities/calculation/model';
import { Pracownik } from '../../../entities/employee/model';

interface ExcelCell {
  fill?: Record<string, unknown>;
  font?: Record<string, unknown>;
  alignment?: Record<string, unknown>;
  border?: Record<string, unknown>;
  value?: unknown;
  numFmt?: string;
}

interface ExcelRow {
  font?: Record<string, unknown>;
  fill?: Record<string, unknown>;
  alignment?: Record<string, unknown>;
  height?: number;
  getCell: (col: number) => ExcelCell;
  eachCell: (callback: (cell: ExcelCell, colNumber: number) => void) => void;
}

interface ExcelColumn {
  key?: string;
  width?: number;
  eachCell: (options: { includeEmpty: boolean }, callback: (cell: ExcelCell) => void) => void;
}

interface ExcelWorksheet {
  name: string;
  columns: ExcelColumn[];
  getRow: (row: number) => ExcelRow;
  addRow: (values: unknown) => ExcelRow;
}

interface GeneratorOptions {
  firma: Firma;
  pracownicy: Pracownik[];
  wyniki: GlobalneWyniki;
  prowizjaProc: number;
  activeModel: 'STANDARD' | 'PRIME';
  isLegalizacja?: boolean;
}

export const generateFullHistoryExcel = async ({
  firma,
  pracownicy,
  wyniki,
  prowizjaProc,
  activeModel,
  isLegalizacja = false,
}: GeneratorOptions) => {
  if (!window.ExcelJS) {
    alert('Biblioteka ExcelJS nie została załadowana.');
    return;
  }

  const Workbook = window.ExcelJS.Workbook;
  const workbook = new Workbook();

  const styles = {
    headerFill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E40AF' } },
    headerFont: { bold: true, size: 10, color: { argb: 'FFFFFFFF' } },
    strattonFill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFFFF' } },
    standardFill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } },
    diffFill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E1B4B' } },
    diffFont: { bold: true, color: { argb: 'FFFFFFFF' } },
    currency: '#,##0.00 "zł"',
    currencyPlain: '#,##0.00',
    center: { vertical: 'middle', horizontal: 'center' },
    sumsRowFill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E3A8A' } },
    sumsRowFont: { bold: true, color: { argb: 'FFFFFFFF' } },
  };

  const catColors = {
    arkusz1: {
      fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E40AF' } },
      font: { bold: true, size: 10, color: { argb: 'FFFFFFFF' } },
    },
    input: {
      fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E40AF' } },
      font: { bold: true, size: 10, color: { argb: 'FFFFFFFF' } },
    },
    zusPrac: {
      fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E40AF' } },
      font: { bold: true, size: 10, color: { argb: 'FFFFFFFF' } },
    },
    pit: {
      fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E40AF' } },
      font: { bold: true, size: 10, color: { argb: 'FFFFFFFF' } },
    },
    zusPracod: {
      fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E40AF' } },
      font: { bold: true, size: 10, color: { argb: 'FFFFFFFF' } },
    },
    podsumowanie: {
      fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E40AF' } },
      font: { bold: true, size: 11, color: { argb: 'FFFFFFFF' } },
    },
  };

  const getCategoryForKey = (key: string): keyof typeof catColors => {
    const zusPracKeys = [
      'ePracownik',
      'rPracownik',
      'cPracownik',
      'spolecznePrac',
      'spolecznePracownik',
      'podstZdrowotna',
      'podstZdr',
      'zdrowotna',
      'zusPracSuma',
      'zusPracownikSuma',
    ];
    const pitKeys = [
      'podstPit',
      'kup',
      'stawkaPit',
      'pit',
      'kwotaPit',
      'potracenieStratton',
      'pitZaliczka',
    ];
    const zusPracodKeys = [
      'ePracodawca',
      'rPracodawca',
      'wPracodawca',
      'fpPracodawca',
      'fp',
      'fgspPracodawca',
      'fgsp',
      'zusPracodawcaSuma',
      'zusRazem',
      'zusSumaCalkowita',
    ];
    if (zusPracKeys.includes(key)) return 'zusPrac';
    if (pitKeys.includes(key)) return 'pit';
    if (zusPracodKeys.includes(key)) return 'zusPracod';
    return 'input';
  };

  const applySegmentedHeaders = (
    ws: ExcelWorksheet,
    styleType: 'arkusz1' | 'podsumowanie' | 'segmented' = 'segmented'
  ) => {
    const headerRow = ws.getRow(1);
    headerRow.height = 50;
    headerRow.eachCell((cell: ExcelCell, colNumber: number) => {
      cell.alignment = { wrapText: true, vertical: 'middle', horizontal: 'center' };
      cell.border = { bottom: { style: 'thin' } };

      if (styleType === 'arkusz1') {
        cell.fill = catColors.arkusz1.fill;
        cell.font = catColors.arkusz1.font;
      } else if (styleType === 'podsumowanie') {
        cell.fill = catColors.podsumowanie.fill;
        cell.font = catColors.podsumowanie.font;
      } else {
        const colKey = ws.columns[colNumber - 1]?.key || '';
        const cat = getCategoryForKey(colKey);
        cell.fill = catColors[cat].fill;
        cell.font = catColors[cat].font;
      }
    });
  };

  const applyGroupedHeaders = (
    ws: ExcelWorksheet,
    groups: Array<{ label: string; from: number; to: number; darkArgb: string; lightArgb: string; dataArgb: string }>
  ) => {
    const totalCols = groups[groups.length - 1].to;
    // Step 1: Style existing column-header row (row 1) with lightArgb per group
    const colHdrRow = ws.getRow(1);
    colHdrRow.height = 40;
    for (let colNum = 1; colNum <= totalCols; colNum++) {
      const cell = colHdrRow.getCell(colNum);
      const group = groups.find(g => colNum >= g.from && colNum <= g.to);
      const argb = group ? group.lightArgb : 'FF475569';
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb } };
      cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 9 };
      cell.alignment = { wrapText: true, vertical: 'middle', horizontal: 'center' };
    }
    // Step 2: Insert blank row at top (column-header row becomes row 2)
    (ws as any).spliceRows(1, 0, []);
    // Step 3: Populate category row (row 1) with group labels and merges
    const catRow = ws.getRow(1);
    catRow.height = 22;
    for (const g of groups) {
      const cell = catRow.getCell(g.from);
      cell.value = g.label;
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: g.darkArgb } };
      cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 9 };
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
      if (g.from < g.to) {
        (ws as any).mergeCells(1, g.from, 1, g.to);
      }
    }
  };

  const calculateAge = (dateString: string) => {
    if (!dateString) return '';
    const birthDate = new Date(dateString);
    if (isNaN(birthDate.getTime())) return '';
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  // ============================================================================
  // ARKUSZ 1: DANE WEJŚCIOWE PRACOWNIKÓW
  // ============================================================================
  const wsPracownicy = workbook.addWorksheet('1. Dane Pracowników');
  wsPracownicy.columns = [
    { header: 'ID Pracownika', key: 'id', width: 25 },
    { header: 'Data urodzenia', key: 'dataUrodzenia', width: 15 },
    { header: 'Wiek', key: 'wiek', width: 10 },
    { header: 'Rodzaj umowy ETAT/ZLECENIE', key: 'typUmowy', width: 25 },
    { header: 'Płeć K/M', key: 'plec', width: 10 },
    {
      header: 'Koszty uzyskania przychodu',
      key: 'kup',
      width: 25,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Kwota zmniejszająca podatek',
      key: 'pit2',
      width: 25,
      style: { numFmt: styles.currencyPlain },
    },
    { header: 'Składki ZUS zleceniobiorcy', key: 'trybZus', width: 25 },
    { header: 'Podatek zleceniobiorcy', key: 'podatek', width: 25 },
  ];

  applySegmentedHeaders(wsPracownicy, 'arkusz1');

  pracownicy.forEach((p, idx) => {
    const row = wsPracownicy.addRow({
      id: p.imie ? `${p.imie} ${p.nazwisko}` : `Pracownik ${p.id}`,
      dataUrodzenia: p.dataUrodzenia || '',
      wiek: calculateAge(p.dataUrodzenia),
      typUmowy: p.typUmowy === 'UOP' ? 'ETAT' : 'ZLECENIE',
      plec: p.plec || '',
      kup: p.kupTyp === 'PODWYZSZONE' ? 300 : p.kupTyp === 'STANDARD' ? 250 : 0,
      pit2: parseFloat(p.pit2) || 0,
      trybZus: p.trybSkladek,
      podatek: p.ulgaMlodych
        ? 'Ulga dla młodych (0)'
        : p.pitMode === 'AUTO' || (p.pitMode as string) === 'ZASADY_OGOLNE'
          ? 'Zasady ogólne (12%)'
          : p.pitMode,
    });
    row.height = 30;
    const zebraArgb = idx % 2 === 0 ? 'FFFFFFFF' : 'FFF8FAFC';
    row.eachCell((c: ExcelCell) => {
      c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: zebraArgb } };
    });
  });

  // ============================================================================
  // ARKUSZ 2: STANDARD (Krok 3)
  // ============================================================================
  const wsStandard = workbook.addWorksheet('2. Kalkulacja Standard');
  const stdColumns = [
    { header: 'ID Pracownika', key: 'id', width: 25 },
    { header: 'Etat / Zlecenie', key: 'typUmowy', width: 15 },
    {
      header: 'Łączna wartość wynagrodzenia netto',
      key: 'netto',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Łączna wartość brutto na umowie',
      key: 'brutto',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Łączny koszt pracodawcy (BRUTTO BRUTTO)',
      key: 'kosztPracodawcy',
      width: 20,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Podstawa do naliczenia składek ZUS',
      key: 'podstZus',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Składki Emerytalne',
      key: 'ePracownik',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Składki Rentowe',
      key: 'rPracownik',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Składki Chorobowe',
      key: 'cPracownik',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Składki społeczne pracownika',
      key: 'spolecznePrac',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Podstawa wymiaru składki zdrowotnej',
      key: 'podstZdrowotna',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Składka zdrowotna',
      key: 'zdrowotna',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Podstawa opodatkowania',
      key: 'podstPit',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    { header: 'KUP', key: 'kup', width: 15, style: { numFmt: styles.currencyPlain } },
    { header: 'Stawka podatku', key: 'stawkaPit', width: 15 },
    { header: 'Kwota podatku', key: 'pit', width: 15, style: { numFmt: styles.currencyPlain } },
    { header: 'Netto', key: 'nettoWlasciwe', width: 15, style: { numFmt: styles.currencyPlain } },
    {
      header: 'Emerytalna [pracodawcy]',
      key: 'ePracodawca',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Rentowa [pracodawcy]',
      key: 'rPracodawca',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Wypadkowa [pracodawcy]',
      key: 'wPracodawca',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    { header: 'FP', key: 'fpPracodawca', width: 15, style: { numFmt: styles.currencyPlain } },
    { header: 'FGŚP', key: 'fgspPracodawca', width: 15, style: { numFmt: styles.currencyPlain } },
    {
      header: 'Suma składek ZUS pracodawcy',
      key: 'zusPracodawcaSuma',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Łączna SUMA składek pracownika i pracodawcy',
      key: 'zusRazem',
      width: 20,
      style: { numFmt: styles.currencyPlain },
    },
  ];
  wsStandard.columns = stdColumns;

  const stdGroups = [
    { label: 'Identyfikacja',   from: 1,  to: 2,  darkArgb: 'FF1E3A8A', lightArgb: 'FF3B82F6', dataArgb: 'FFDBEAFE' },
    { label: 'Wyniki Kluczowe', from: 3,  to: 5,  darkArgb: 'FF166534', lightArgb: 'FF16A34A', dataArgb: 'FFD1FAE5' },
    { label: 'ZUS Pracownika',  from: 6,  to: 12, darkArgb: 'FF0F5681', lightArgb: 'FF0284C7', dataArgb: 'FFE0F2FE' },
    { label: 'Podatek PIT',     from: 13, to: 17, darkArgb: 'FF6D28D9', lightArgb: 'FF7C3AED', dataArgb: 'FFEDE9FE' },
    { label: 'ZUS Pracodawcy',  from: 18, to: 24, darkArgb: 'FF9F1239', lightArgb: 'FFE11D48', dataArgb: 'FFFFE4E6' },
  ];
  const stdDataArgbMap = new Map<number, string>(
    stdGroups.flatMap(g => { const r: [number, string][] = []; for (let c = g.from; c <= g.to; c++) r.push([c, g.dataArgb]); return r; })
  );
  applyGroupedHeaders(wsStandard, stdGroups);

  const stdTotals = Array(stdColumns.length).fill(0); // 0-based

  wyniki.szczegoly.forEach((w) => {
    const s = w.standard;
    const isStudent = w.pracownik.trybSkladek === 'STUDENT_UZ';
    const spoleczne = isStudent ? 0 : s.zusPracownik.suma;
    const zdrowotna = isStudent ? 0 : s.zdrowotna;
    const zusRazem = spoleczne + zdrowotna + s.zusPracodawca.suma;

    const rowValues = [
      `${w.pracownik.imie} ${w.pracownik.nazwisko}`.trim() || `Pracownik ${w.pracownik.id}`,
      w.pracownik.typUmowy === 'UOP' ? 'Etat' : 'Zlecenie',
      s.netto,
      s.brutto,
      s.kosztPracodawcy,
      s.podstawaZus,
      s.zusPracownik.emerytalna,
      s.zusPracownik.rentowa,
      s.zusPracownik.chorobowa,
      spoleczne,
      isStudent ? 0 : s.podstawaZdrowotna,
      zdrowotna,
      s.podstawaPit,
      s.kup,
      s.stawkaPit + '%',
      s.pit,
      s.netto, // Netto z powrotem
      s.zusPracodawca.emerytalna,
      s.zusPracodawca.rentowa,
      s.zusPracodawca.wypadkowa,
      s.zusPracodawca.fp,
      s.zusPracodawca.fgsp,
      s.zusPracodawca.suma,
      zusRazem,
    ];

    const stdRow = wsStandard.addRow(rowValues);
    stdRow.height = 30;
    {
      const isEven = wyniki.szczegoly.indexOf(w) % 2 === 0;
      for (let colNum = 1; colNum <= stdGroups[stdGroups.length - 1].to; colNum++) {
        const cell = stdRow.getCell(colNum);
        const argb = isEven ? (stdDataArgbMap.get(colNum) ?? 'FFFFFFFF') : 'FFFFFFFF';
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb } };
      }
    }

    // Add to totals for numeric columns (index 2 onwards, except stawkaPit at 14)
    for (let i = 2; i < rowValues.length; i++) {
      if (i !== 14 && typeof rowValues[i] === 'number') {
        stdTotals[i] += rowValues[i];
      }
    }
  });

  // STANDARD SUM ROW
  const stdSumRowValues = ['SUMA', '', ...stdTotals.slice(2)];
  const stdSumRow = wsStandard.addRow(stdSumRowValues);
  stdSumRow.getCell(15).value = ''; // stawkaPit is text
  stdSumRow.eachCell((c: ExcelCell) => {
    c.fill = styles.sumsRowFill;
    c.font = styles.sumsRowFont;
  });

  // ============================================================================
  // ARKUSZ 3: PODZIAŁ STRATTON (Krok 4)
  // ============================================================================
  const wsPodzial = workbook.addWorksheet('3. Kalkulacja STRATTON');
  const podzColumns = [
    { header: 'ID Pracownika', key: 'id', width: 25 },
    { header: 'Etat / Zlecenie', key: 'typUmowy', width: 15 },
    {
      header: 'Łączna wartość wynagrodzenia netto',
      key: 'nettoLaczne',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Wynagrodzenie w formie pieniężnej netto',
      key: 'pieniezneNetto',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Brutto od netto',
      key: 'zasadniczeBrutto',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Voucher Netto',
      key: 'strattonNetto',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Voucher Brutto',
      key: 'strattonBrutto',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Zaliczka od świadczenia netto',
      key: 'pomocnicza',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Łączna wartość brutto na umowie',
      key: 'bruttoLaczne',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Zaliczka na podatek (PIT) od kwoty brutto',
      key: 'pitZaliczka',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'DO WYPŁATY wynagrodzenie w formie pieniężnej',
      key: 'doWyplKasa',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'DO WYPŁATY przychód STRATTON',
      key: 'doWyplStratton',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'DO WYPŁATY suma świadczeń',
      key: 'doWyplSuma',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Łączny koszt pracodawcy (BRUTTO BRUTTO)',
      key: 'koszt',
      width: 20,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Podstawa do naliczenia składek ZUS',
      key: 'podstZus',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Składki Emerytalne',
      key: 'ePracownik',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Składki Rentowe',
      key: 'rPracownik',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Składki Chorobowe',
      key: 'cPracownik',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Składki społeczne pracownika',
      key: 'spolecznePrac',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Podstawa wymiaru składki zdrowotnej',
      key: 'podstZdr',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Składka zdrowotna',
      key: 'zdrowotna',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Suma składek ZUS pracownika',
      key: 'zusPracSuma',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Podstawa opodatkowania',
      key: 'podstPit',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    { header: 'KUP', key: 'kup', width: 15, style: { numFmt: styles.currencyPlain } },
    { header: 'Stawka podatku', key: 'stawkaPit', width: 15 },
    {
      header: 'Kwota podatku',
      key: 'kwotaPit',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Potrącenie STRATTON',
      key: 'potracenieStratton',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    { header: 'NETTO', key: 'nettoKoncowe', width: 15, style: { numFmt: styles.currencyPlain } },
    {
      header: 'Emerytalna [pracodawcy]',
      key: 'ePracodawca',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Rentowa [pracodawcy]',
      key: 'rPracodawca',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Wypadkowa [pracodawcy]',
      key: 'wPracodawca',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    { header: 'FP', key: 'fp', width: 15, style: { numFmt: styles.currencyPlain } },
    { header: 'FGŚP', key: 'fgsp', width: 15, style: { numFmt: styles.currencyPlain } },
    {
      header: 'Suma składek ZUS pracodawcy',
      key: 'zusPracodawcaSuma',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Łączna SUMA składek pracownika i pracodawcy',
      key: 'zusRazem',
      width: 20,
      style: { numFmt: styles.currencyPlain },
    },
  ];
  wsPodzial.columns = podzColumns;

  const podzGroups = [
    { label: 'Identyfikacja',  from: 1,  to: 2,  darkArgb: 'FF1E3A8A', lightArgb: 'FF3B82F6', dataArgb: 'FFDBEAFE' },
    { label: 'Wynagrodzenie',  from: 3,  to: 8,  darkArgb: 'FF166534', lightArgb: 'FF16A34A', dataArgb: 'FFD1FAE5' },
    { label: 'Rozliczenie',    from: 9,  to: 14, darkArgb: 'FF0F766E', lightArgb: 'FF0D9488', dataArgb: 'FFCCFBF1' },
    { label: 'ZUS Pracownika', from: 15, to: 22, darkArgb: 'FF0F5681', lightArgb: 'FF0284C7', dataArgb: 'FFE0F2FE' },
    { label: 'Podatek PIT',    from: 23, to: 28, darkArgb: 'FF6D28D9', lightArgb: 'FF7C3AED', dataArgb: 'FFEDE9FE' },
    { label: 'ZUS Pracodawcy', from: 29, to: 35, darkArgb: 'FF9F1239', lightArgb: 'FFE11D48', dataArgb: 'FFFFE4E6' },
  ];
  const podzDataArgbMap = new Map<number, string>(
    podzGroups.flatMap(g => { const r: [number, string][] = []; for (let c = g.from; c <= g.to; c++) r.push([c, g.dataArgb]); return r; })
  );
  applyGroupedHeaders(wsPodzial, podzGroups);

  const podzTotals = Array(podzColumns.length).fill(0);

  wyniki.szczegoly.forEach((w) => {
    const p = w.podzial;
    const s = w.standard;
    const isStudent = w.pracownik.trybSkladek === 'STUDENT_UZ';

    // Helper variables
    const zusPracownikSumaNum = isStudent ? s.zusPracownik.suma : p.zasadnicza.zusPracownik.suma;
    const zdrowotnaNum = isStudent ? 0 : p.zasadnicza.zdrowotna;
    const zusRazemPrac = zusPracownikSumaNum + zdrowotnaNum;
    const zusRazemPracodawca = isStudent ? s.zusPracodawca.suma : p.zasadnicza.zusPracodawca.suma;

    const rowValues = [
      `${w.pracownik.imie} ${w.pracownik.nazwisko}`.trim() || `Pracownik ${w.pracownik.id}`,
      w.pracownik.typUmowy === 'UOP' ? 'Etat' : 'Zlecenie',
      s.netto, // Łączna wartość wynagrodzenia netto
      isStudent ? s.netto : p.zasadnicza.netto, // Wynagrodzenie w formie pieniężnej netto
      isStudent ? s.brutto : p.zasadnicza.brutto, // Brutto od netto
      isStudent ? 0 : p.swiadczenie.netto, // Voucher Netto
      isStudent ? 0 : p.swiadczenie.brutto, // Voucher Brutto
      isStudent ? 0 : p.swiadczenie.zaliczka, // Zaliczka od świadczenia netto
      isStudent ? s.brutto : p.pit.lacznyPrzychod,
      isStudent ? s.pit : p.pit.kwota,
      isStudent ? s.netto : p.zasadnicza.netto, // DO WYPŁATY wynagrodzenie w formie pieniężnej
      isStudent ? 0 : p.swiadczenie.netto, // DO WYPŁATY przychód STRATTON
      s.netto, // DO WYPŁATY suma świadczeń
      isStudent ? s.kosztPracodawcy : p.kosztPracodawcy,
      isStudent ? s.podstawaZus : p.zasadnicza.podstawaZus,
      isStudent ? s.zusPracownik.emerytalna : p.zasadnicza.zusPracownik.emerytalna,
      isStudent ? s.zusPracownik.rentowa : p.zasadnicza.zusPracownik.rentowa,
      isStudent ? s.zusPracownik.chorobowa : p.zasadnicza.zusPracownik.chorobowa,
      zusPracownikSumaNum,
      isStudent ? 0 : p.zasadnicza.podstawaZdrowotna,
      zdrowotnaNum,
      zusRazemPrac, // Suma składek ZUS pracownika
      isStudent ? s.podstawaPit : p.pit.podstawa,
      isStudent ? s.kup : p.pit.kup,
      isStudent ? s.stawkaPit + '%' : p.pit.stawka + '%',
      isStudent ? s.pit : p.pit.kwota,
      isStudent ? 0 : 1.0, // Potrącenie STRATTON
      s.netto, // NETTO (ponownie)
      isStudent ? s.zusPracodawca.emerytalna : p.zasadnicza.zusPracodawca.emerytalna,
      isStudent ? s.zusPracodawca.rentowa : p.zasadnicza.zusPracodawca.rentowa,
      isStudent ? s.zusPracodawca.wypadkowa : p.zasadnicza.zusPracodawca.wypadkowa,
      isStudent ? s.zusPracodawca.fp : p.zasadnicza.zusPracodawca.fp,
      isStudent ? s.zusPracodawca.fgsp : p.zasadnicza.zusPracodawca.fgsp,
      zusRazemPracodawca,
      zusRazemPrac + zusRazemPracodawca,
    ];

    const podzRow = wsPodzial.addRow(rowValues);
    podzRow.height = 30;
    {
      const isEven = wyniki.szczegoly.indexOf(w) % 2 === 0;
      for (let colNum = 1; colNum <= podzGroups[podzGroups.length - 1].to; colNum++) {
        const cell = podzRow.getCell(colNum);
        const argb = isEven ? (podzDataArgbMap.get(colNum) ?? 'FFFFFFFF') : 'FFFFFFFF';
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb } };
      }
    }

    for (let i = 2; i < rowValues.length; i++) {
      if (i !== 24 && typeof rowValues[i] === 'number') {
        // 24 = stawkaPit (0-based)
        podzTotals[i] += rowValues[i];
      }
    }
  });

  const podzSumRowValues = ['SUMA', '', ...podzTotals.slice(2)];
  const podzSumRow = wsPodzial.addRow(podzSumRowValues);
  podzSumRow.getCell(25).value = ''; // stawkaPit is text
  podzSumRow.eachCell((c: ExcelCell) => {
    c.fill = styles.sumsRowFill;
    c.font = styles.sumsRowFont;
  });

  // ============================================================================
  // ARKUSZ 4: PORÓWNANIE (STRATTON VS STANDARD VS RÓŻNICA)
  // ============================================================================
  const wsCompare = workbook.addWorksheet('4. Porównanie Szczegółowe');
  const compColumns = [
    { header: 'STRATTON', key: 'wariant', width: 15 },
    { header: 'ID Pracownika', key: 'id', width: 25 },
    { header: 'Etat / Zlecenie', key: 'etatZlecenie', width: 15 },
    {
      header: 'Łączna wartość wynagrodzenia netto',
      key: 'laczneNetto',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Wynagrodzenie w formie pieniężnej netto',
      key: 'pienieznaNetto',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Voucher Brutto',
      key: 'strattonBrutto',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Voucher Netto',
      key: 'strattonNetto',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Łączna wartość brutto na Ustawie',
      key: 'laczneBrutto',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Zaliczka na podatek dochodowy od kwoty brutto',
      key: 'pitZaliczka',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'DO WYPŁATY wynagrodzenie w formnie pieniężnej',
      key: 'doWyplGotowka',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'DO WYPŁATY przychód STRATTON',
      key: 'doWyplStratton',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'DO WYPŁATY suma świadczeń',
      key: 'doWyplSuma',
      width: 15,
      style: { numFmt: styles.currencyPlain, font: { bold: true } },
    },
    {
      header: 'Łączny koszt wynagrodzenia (BRUTTO BRUTTO)',
      key: 'koszt',
      width: 15,
      style: { numFmt: styles.currencyPlain, font: { bold: true } },
    },
    {
      header: 'Podstawa do naliczenia składek',
      key: 'podstZus',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Składki Emerytalne',
      key: 'ePracownik',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Składki Rentowe',
      key: 'rPracownik',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Składki Chorobowe',
      key: 'cPracownik',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Składki społeczne pracownika',
      key: 'spolecznePracownik',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Składka Zdrowotna',
      key: 'zdrowotna',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Suma składek pracownika',
      key: 'zusPracownikSuma',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Podstawa opodatkowania',
      key: 'podstPit',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    { header: 'Stawka podatku', key: 'stawkaPit', width: 15 },
    {
      header: 'Kwota podatku',
      key: 'kwotaPit',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Potrącenie STRATTON',
      key: 'potracenieStratton',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Emerytalna',
      key: 'ePracodawca',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    { header: 'Rentowa', key: 'rPracodawca', width: 15, style: { numFmt: styles.currencyPlain } },
    { header: 'Wypadkowa', key: 'wPracodawca', width: 15, style: { numFmt: styles.currencyPlain } },
    { header: 'FP', key: 'fpPracodawca', width: 15, style: { numFmt: styles.currencyPlain } },
    { header: 'FGŚP', key: 'fgspPracodawca', width: 15, style: { numFmt: styles.currencyPlain } },
    {
      header: 'Suma składek pracodawcy',
      key: 'zusPracodawcaSuma',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
    {
      header: 'Łączna SUMA składek ZUS Pracownik i Pracodawca',
      key: 'zusSumaCalkowita',
      width: 15,
      style: { numFmt: styles.currencyPlain },
    },
  ];
  wsCompare.columns = compColumns;

  wsCompare.spliceRows(1, 0, []);
  wsCompare.getCell('A1').value = 'Dane wejsciowe';
  wsCompare.mergeCells('A1:C1');

  wsCompare.getRow(2).eachCell((c: ExcelCell) => {
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF475569' } };
    c.font = { color: { argb: 'FFFFFFFF' }, bold: true };
    c.alignment = { wrapText: true, vertical: 'middle', horizontal: 'center' };
    c.border = { bottom: { style: 'thin' } };
  });

  const compareTotalsStratton = Array(compColumns.length).fill(0);
  const compareTotalsStandard = Array(compColumns.length).fill(0);
  const compareTotalsDiff = Array(compColumns.length).fill(0);

  wyniki.szczegoly.forEach((w, empIdx) => {
    const isStudent = w.pracownik.trybSkladek === 'STUDENT_UZ';
    const std = w.standard;
    const podz = w.podzial;

    const pracownikString = w.pracownik.imie
      ? w.pracownik.imie + ' ' + w.pracownik.nazwisko
      : 'Pracownik ' + w.pracownik.id;
    const etatZlecenie = w.pracownik.typUmowy === 'UOP' ? 'Etat' : 'Zlecenie';
    const compZebraArgb = empIdx % 2 === 0 ? 'FFFFFFFF' : 'FFF8FAFC';

    const sLaczneNetto = std.netto;
    const sPienieznaNetto = std.netto;
    const sStrattonNetto = 0;
    const sStrattonBrutto = 0;
    const sLaczneBrutto = std.brutto;
    const sPitZaliczka = std.pit;
    const sDoWyplGotowka = std.netto;
    const sDoWyplStratton = 0;
    const sDoWyplSuma = std.netto;
    const sKoszt = std.kosztPracodawcy;
    const sPodstZus = std.podstawaZus;
    const sEPrac = std.zusPracownik.emerytalna;
    const sRPrac = std.zusPracownik.rentowa;
    const sCPrac = std.zusPracownik.chorobowa;
    const sSpoleczne = isStudent ? 0 : std.zusPracownik.suma;
    const sZdrowotna = isStudent ? 0 : std.zdrowotna;
    const sZusPracownikSuma = sSpoleczne + sZdrowotna;
    const sPodstPit = std.podstawaPit;
    const sKwotaPit = std.pit;
    const sPotracenieStratton = 0;
    const sEPracodawca = std.zusPracodawca.emerytalna;
    const sRPracodawca = std.zusPracodawca.rentowa;
    const sWPracodawca = std.zusPracodawca.wypadkowa;
    const sFp = std.zusPracodawca.fp;
    const sFgsp = std.zusPracodawca.fgsp;
    const sZusPracodawcaSuma = std.zusPracodawca.suma;
    const sZusSumaCalkowita = sZusPracownikSuma + sZusPracodawcaSuma + sKwotaPit;

    const etatRow = wsCompare.addRow({
      wariant: '1 ETAT',
      id: pracownikString,
      etatZlecenie: etatZlecenie,
      laczneNetto: sLaczneNetto,
      pienieznaNetto: sPienieznaNetto,
      strattonBrutto: sStrattonBrutto,
      strattonNetto: sStrattonNetto,
      laczneBrutto: sLaczneBrutto,
      pitZaliczka: sPitZaliczka,
      doWyplGotowka: sDoWyplGotowka,
      doWyplStratton: sDoWyplStratton,
      doWyplSuma: sDoWyplSuma,
      koszt: sKoszt,
      podstZus: sPodstZus,
      ePracownik: sEPrac,
      rPracownik: sRPrac,
      cPracownik: sCPrac,
      spolecznePracownik: sSpoleczne,
      zdrowotna: sZdrowotna,
      zusPracownikSuma: sZusPracownikSuma,
      podstPit: sPodstPit,
      stawkaPit: std.stawkaPit + '%',
      kwotaPit: sKwotaPit,
      potracenieStratton: sPotracenieStratton,
      ePracodawca: sEPracodawca,
      rPracodawca: sRPracodawca,
      wPracodawca: sWPracodawca,
      fpPracodawca: sFp,
      fgspPracodawca: sFgsp,
      zusPracodawcaSuma: sZusPracodawcaSuma,
      zusSumaCalkowita: sZusSumaCalkowita,
    });
    etatRow.height = 30;
    etatRow.eachCell((c: ExcelCell) => {
      c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: compZebraArgb } };
    });

    // ================= STRATTON ROW ==================
    const pPienieznaNetto = isStudent ? std.netto : podz.zasadnicza.netto;
    const pStrattonNetto = isStudent ? 0 : podz.swiadczenie.netto;
    const pLaczneNetto = pPienieznaNetto + pStrattonNetto;
    const pStrattonBrutto = isStudent ? 0 : podz.swiadczenie.brutto;
    const pLaczneBrutto = isStudent ? std.brutto : podz.pit.lacznyPrzychod;
    const pPitZaliczka = isStudent ? std.pit : podz.pit.kwota;
    const pPotracenieStratton = isStudent ? 0 : 1.0;
    const pDoWyplGotowka = podz.doWyplatyGotowka;
    const pDoWyplStratton = pStrattonNetto;
    const pDoWyplSuma = pDoWyplGotowka + pDoWyplStratton;
    const pKoszt = isStudent ? std.kosztPracodawcy : podz.kosztPracodawcy;
    const pPodstZus = isStudent ? std.podstawaZus : podz.zasadnicza.podstawaZus;
    const pEPrac = isStudent
      ? std.zusPracownik.emerytalna
      : podz.zasadnicza.zusPracownik.emerytalna;
    const pRPrac = isStudent ? std.zusPracownik.rentowa : podz.zasadnicza.zusPracownik.rentowa;
    const pCPrac = isStudent ? std.zusPracownik.chorobowa : podz.zasadnicza.zusPracownik.chorobowa;
    const pSpoleczne = isStudent ? std.zusPracownik.suma : podz.zasadnicza.zusPracownik.suma;
    const pZdrowotna = isStudent ? 0 : podz.zasadnicza.zdrowotna;
    const pZusPracownikSuma = pSpoleczne + pZdrowotna;
    const pPodstPit = isStudent ? std.podstawaPit : podz.pit.podstawa;
    const pKwotaPit = pPitZaliczka;
    const pEPracodawca = isStudent
      ? std.zusPracodawca.emerytalna
      : podz.zasadnicza.zusPracodawca.emerytalna;
    const pRPracodawca = isStudent
      ? std.zusPracodawca.rentowa
      : podz.zasadnicza.zusPracodawca.rentowa;
    const pWPracodawca = isStudent
      ? std.zusPracodawca.wypadkowa
      : podz.zasadnicza.zusPracodawca.wypadkowa;
    const pFp = isStudent ? std.zusPracodawca.fp : podz.zasadnicza.zusPracodawca.fp;
    const pFgsp = isStudent ? std.zusPracodawca.fgsp : podz.zasadnicza.zusPracodawca.fgsp;
    const pZusPracodawcaSuma = isStudent
      ? std.zusPracodawca.suma
      : podz.zasadnicza.zusPracodawca.suma;
    const pZusSumaCalkowita = pZusPracownikSuma + pZusPracodawcaSuma + pKwotaPit;

    const strattonRow = wsCompare.addRow({
      wariant: 'STRATTON',
      id: pracownikString,
      etatZlecenie: etatZlecenie,
      laczneNetto: pLaczneNetto,
      pienieznaNetto: pPienieznaNetto,
      strattonBrutto: pStrattonBrutto,
      strattonNetto: pStrattonNetto,
      laczneBrutto: pLaczneBrutto,
      pitZaliczka: pPitZaliczka,
      doWyplGotowka: pDoWyplGotowka,
      doWyplStratton: pDoWyplStratton,
      doWyplSuma: pDoWyplSuma,
      koszt: pKoszt,
      podstZus: pPodstZus,
      ePracownik: pEPrac,
      rPracownik: pRPrac,
      cPracownik: pCPrac,
      spolecznePracownik: pSpoleczne,
      zdrowotna: pZdrowotna,
      zusPracownikSuma: pZusPracownikSuma,
      podstPit: pPodstPit,
      stawkaPit: (isStudent ? std.stawkaPit : podz.pit.stawka) + '%',
      kwotaPit: pKwotaPit,
      potracenieStratton: pPotracenieStratton,
      ePracodawca: pEPracodawca,
      rPracodawca: pRPracodawca,
      wPracodawca: pWPracodawca,
      fpPracodawca: pFp,
      fgspPracodawca: pFgsp,
      zusPracodawcaSuma: pZusPracodawcaSuma,
      zusSumaCalkowita: pZusSumaCalkowita,
    });
    strattonRow.height = 30;
    strattonRow.eachCell((c: ExcelCell) => {
      c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: compZebraArgb } };
    });

    // ================= DIFF ROW ==================
    const dLaczneNetto = pLaczneNetto - sLaczneNetto;
    const dPienieznaNetto = pPienieznaNetto - sPienieznaNetto;
    const dStrattonBrutto = pStrattonBrutto - sStrattonBrutto;
    const dStrattonNetto = pStrattonNetto - sStrattonNetto;
    const dLaczneBrutto = pLaczneBrutto - sLaczneBrutto;
    const dPitZaliczka = pPitZaliczka - sPitZaliczka;
    const dDoWyplGotowka = pDoWyplGotowka - sDoWyplGotowka;
    const dDoWyplStratton = pDoWyplStratton - sDoWyplStratton;
    const dDoWyplSuma = pDoWyplSuma - sDoWyplSuma;
    const dKoszt = pKoszt - sKoszt;
    const dPodstZus = pPodstZus - sPodstZus;
    const dEPrac = pEPrac - sEPrac;
    const dRPrac = pRPrac - sRPrac;
    const dCPrac = pCPrac - sCPrac;
    const dSpoleczne = pSpoleczne - sSpoleczne;
    const dZdrowotna = pZdrowotna - sZdrowotna;
    const dZusPracownikSuma = pZusPracownikSuma - sZusPracownikSuma;
    const dPodstPit = pPodstPit - sPodstPit;
    const dKwotaPit = pKwotaPit - sKwotaPit;
    const dPotracenieStratton = pPotracenieStratton - sPotracenieStratton;
    const dEPracodawca = pEPracodawca - sEPracodawca;
    const dRPracodawca = pRPracodawca - sRPracodawca;
    const dWPracodawca = pWPracodawca - sWPracodawca;
    const dFp = pFp - sFp;
    const dFgsp = pFgsp - sFgsp;
    const dZusPracodawcaSuma = pZusPracodawcaSuma - sZusPracodawcaSuma;
    const dZusSumaCalkowita = pZusSumaCalkowita - sZusSumaCalkowita;

    const rowValuesStd = [
      sLaczneNetto,
      sPienieznaNetto,
      sStrattonBrutto,
      sStrattonNetto,
      sLaczneBrutto,
      sPitZaliczka,
      sDoWyplGotowka,
      sDoWyplStratton,
      sDoWyplSuma,
      sKoszt,
      sPodstZus,
      sEPrac,
      sRPrac,
      sCPrac,
      sSpoleczne,
      sZdrowotna,
      sZusPracownikSuma,
      sPodstPit,
      0,
      sKwotaPit,
      sPotracenieStratton,
      sEPracodawca,
      sRPracodawca,
      sWPracodawca,
      sFp,
      sFgsp,
      sZusPracodawcaSuma,
      sZusSumaCalkowita,
    ];
    const rowValuesStr = [
      pLaczneNetto,
      pPienieznaNetto,
      pStrattonBrutto,
      pStrattonNetto,
      pLaczneBrutto,
      pPitZaliczka,
      pDoWyplGotowka,
      pDoWyplStratton,
      pDoWyplSuma,
      pKoszt,
      pPodstZus,
      pEPrac,
      pRPrac,
      pCPrac,
      pSpoleczne,
      pZdrowotna,
      pZusPracownikSuma,
      pPodstPit,
      0,
      pKwotaPit,
      pPotracenieStratton,
      pEPracodawca,
      pRPracodawca,
      pWPracodawca,
      pFp,
      pFgsp,
      pZusPracodawcaSuma,
      pZusSumaCalkowita,
    ];
    const rowValuesDiff = [
      dLaczneNetto,
      dPienieznaNetto,
      dStrattonBrutto,
      dStrattonNetto,
      dLaczneBrutto,
      dPitZaliczka,
      dDoWyplGotowka,
      dDoWyplStratton,
      dDoWyplSuma,
      dKoszt,
      dPodstZus,
      dEPrac,
      dRPrac,
      dCPrac,
      dSpoleczne,
      dZdrowotna,
      dZusPracownikSuma,
      dPodstPit,
      0,
      dKwotaPit,
      dPotracenieStratton,
      dEPracodawca,
      dRPracodawca,
      dWPracodawca,
      dFp,
      dFgsp,
      dZusPracodawcaSuma,
      dZusSumaCalkowita,
    ];

    for (let i = 0; i < rowValuesStd.length; i++) {
      compareTotalsStandard[i + 3] += rowValuesStd[i];
      compareTotalsStratton[i + 3] += rowValuesStr[i];
      compareTotalsDiff[i + 3] += rowValuesDiff[i];
    }

    const diffRow = wsCompare.addRow({
      wariant: 'RÓŻNICA',
      id: pracownikString,
      etatZlecenie: etatZlecenie,
      laczneNetto: dLaczneNetto,
      pienieznaNetto: dPienieznaNetto,
      strattonBrutto: dStrattonBrutto,
      strattonNetto: dStrattonNetto,
      laczneBrutto: dLaczneBrutto,
      pitZaliczka: dPitZaliczka,
      doWyplGotowka: dDoWyplGotowka,
      doWyplStratton: dDoWyplStratton,
      doWyplSuma: dDoWyplSuma,
      koszt: dKoszt,
      podstZus: dPodstZus,
      ePracownik: dEPrac,
      rPracownik: dRPrac,
      cPracownik: dCPrac,
      spolecznePracownik: dSpoleczne,
      zdrowotna: dZdrowotna,
      zusPracownikSuma: dZusPracownikSuma,
      podstPit: dPodstPit,
      stawkaPit: '',
      kwotaPit: dKwotaPit,
      potracenieStratton: dPotracenieStratton,
      ePracodawca: dEPracodawca,
      rPracodawca: dRPracodawca,
      wPracodawca: dWPracodawca,
      fpPracodawca: dFp,
      fgspPracodawca: dFgsp,
      zusPracodawcaSuma: dZusPracodawcaSuma,
      zusSumaCalkowita: dZusSumaCalkowita,
    });

    diffRow.height = 30;
    diffRow.eachCell((c: ExcelCell) => {
      c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF00008B' } };
      c.font = { color: { argb: 'FFFFFFFF' }, bold: true };
    });
  });

  const sum1 = wsCompare.addRow(['1 ETAT', 'SUMA', '', ...compareTotalsStandard.slice(3)]);
  sum1.getCell(22).value = '';
  const sum2 = wsCompare.addRow(['STRATTON', 'SUMA', '', ...compareTotalsStratton.slice(3)]);
  sum2.getCell(22).value = '';
  const sum3 = wsCompare.addRow(['RÓŻNICA', 'SUMA', '', ...compareTotalsDiff.slice(3)]);
  sum3.getCell(22).value = '';

  [sum1, sum2, sum3].forEach((r) => {
    r.eachCell((c: ExcelCell, _colNumber: number) => {
      if (r === sum3) {
        c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF00008B' } };
        c.font = { color: { argb: 'FFFFFFFF' }, bold: true };
      } else {
        c.fill = styles.sumsRowFill;
        c.font = styles.sumsRowFont;
      }
    });
  });

  // ARKUSZ 5: PODSUMOWANIE SUMA
  // ============================================================================
  const wsPodsumowanie = workbook.addWorksheet('5. Podsumowanie');
  wsPodsumowanie.columns = [
    { header: 'Porównanie wszystkich pracowników z listy', key: 'kategoria', width: 65 },
    { header: 'Kalkulacja Standard', key: 'standard', width: 30, style: { numFmt: styles.currencyPlain } },
    { header: 'Kalkulacja STRATTON', key: 'eliton',   width: 22, style: { numFmt: styles.currencyPlain } },
    { header: 'Różnica',             key: 'roznica',  width: 18, style: { numFmt: styles.currencyPlain } },
  ];

  applySegmentedHeaders(wsPodsumowanie, 'podsumowanie');
  // Kolumna A nagłówka — bez zawijania tekstu (szerokość 65 wystarczy)
  wsPodsumowanie.getRow(1).getCell(1).alignment = { vertical: 'middle', horizontal: 'left' };
  wsPodsumowanie.getRow(1).height = 30;

  // ── Aggregated values ────────────────────────────────────────────────────
  const totalProvision   = wyniki.podsumowanie.prowizja;
  const baseBenefitNetto = prowizjaProc > 0 ? totalProvision / (prowizjaProc / 100) : 0;
  const includeRaises    = activeModel === 'PRIME';
  const raiseAmount      = 0; // +4% podwyżka usunięta
  const adminAmount      = (includeRaises && !isLegalizacja) ? baseBenefitNetto * 0.02 : 0;
  const feeAmount        = Math.max(0, totalProvision - raiseAmount - adminAmount);

  const stdBrutto = wyniki.szczegoly.reduce((acc, w) => acc + w.standard.brutto, 0);
  const strBrutto = wyniki.szczegoly.reduce(
    (acc, w) => acc + (w.pracownik.trybSkladek === 'STUDENT_UZ'
      ? w.standard.brutto
      : w.podzial.pit.lacznyPrzychod),
    0
  );
  const stdZusPracodawca = wyniki.szczegoly.reduce(
    (acc, w) => acc + w.standard.zusPracodawca.suma, 0
  );
  const strZusPracodawca = wyniki.szczegoly.reduce(
    (acc, w) => acc + (w.pracownik.trybSkladek === 'STUDENT_UZ'
      ? w.standard.zusPracodawca.suma
      : w.podzial.zasadnicza.zusPracodawca.suma),
    0
  );
  const stdZusPracown = wyniki.szczegoly.reduce(
    (acc, w) => acc + w.standard.zusPracownik.suma + w.standard.zdrowotna, 0
  );
  const strZusPracown = wyniki.szczegoly.reduce(
    (acc, w) => acc + (w.pracownik.trybSkladek === 'STUDENT_UZ'
      ? w.standard.zusPracownik.suma + w.standard.zdrowotna
      : w.podzial.zasadnicza.zusPracownik.suma + w.podzial.zasadnicza.zdrowotna),
    0
  );
  const stdNetto = wyniki.szczegoly.reduce((acc, w) => acc + w.standard.netto, 0);
  const strNetto = wyniki.szczegoly.reduce(
    (acc, w) => acc + (w.pracownik.trybSkladek === 'STUDENT_UZ' ? w.standard.netto : w.podzial.doWyplaty),
    0
  );
  const stdKosztBB      = stdBrutto + stdZusPracodawca;
  const strKosztBB      = strBrutto + strZusPracodawca;
  const stdKosztMiesiac = wyniki.podsumowanie.sumaKosztStandard;
  const strKosztMiesiac = wyniki.podsumowanie.sumaKosztPodzial + totalProvision;
  const oszczednosc     = stdKosztMiesiac - strKosztMiesiac;
  const totalSwiadczenieNettoSum = wyniki.szczegoly.reduce(
    (acc, w) => acc + (w.pracownik.trybSkladek === 'STUDENT_UZ' ? 0 : w.podzial.swiadczenie.netto),
    0
  );

  // ── Row number planning ───────────────────────────────────────────────────
  // Row 1 = column header (from ws.columns), addRow() assigns rows 2, 3, 4 ...
  let _rn = 2;
  _rn += 6; // rows 2-7: brutto, zus_prac, zus_pracown, koszt_bb, netto, prowizja
  if (includeRaises && raiseAmount > 0) _rn += 1;
  if (adminAmount > 0) _rn += 1;
  _rn += 1;                     // totalA
  _rn += 1;                     // spacer
  const rowLabel = _rn++;       // label "Wpisz ID pracownika"
  const rowInput = _rn++;       // input (yellow, value = 1)
  _rn += 1;                     // spacer
  _rn += 1;                     // header C
  _rn += 6;                     // rows brutto..prowizja (section C)
  if (includeRaises && raiseAmount > 0) _rn += 1;
  if (adminAmount > 0) _rn += 1;
  _rn += 1;                     // totalC
  _rn += 1;                     // spacer
  _rn += 1;                     // helper header row
  const helperDataStart = _rn;
  const helperDataEnd   = helperDataStart + wyniki.szczegoly.length - 1;

  // ── VLOOKUP helpers ───────────────────────────────────────────────────────
  // Cols F-U (6-21): ID, std_brutto, str_brutto, std_zus_prac, str_zus_prac,
  //   std_zus_pracown, str_zus_pracown, std_netto, str_netto,
  //   std_koszt_bb, str_koszt_bb, prowizja_prop, raise_prop, admin_prop,
  //   std_koszt_total, str_koszt_total   (16 cols total)
  const hlookupRange = `$F$${helperDataStart}:$U$${helperDataEnd}`;
  const dropRef      = `$B$${rowInput}`;
  const vl = (colOffset: number) =>
    `=IFERROR(VLOOKUP(${dropRef},${hlookupRange},${colOffset},FALSE),0)`;

  // ── Section A helper: add one data row ────────────────────────────────────
  let _rowAIdx = 0;
  const addSumRow = (kat: string, std: number | string, eliton: number, diff: number) => {
    const zebraArgb = _rowAIdx % 2 === 0 ? 'FFFFFFFF' : 'FFF8FAFC';
    _rowAIdx++;
    const row = wsPodsumowanie.addRow({ kategoria: kat, standard: std, eliton, roznica: diff });
    row.height = 22;
    row.eachCell((c: ExcelCell) => {
      c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: zebraArgb } };
    });
    row.getCell(1).font = { bold: true, size: 10, color: { argb: 'FF1E293B' } };
    row.getCell(1).alignment = { vertical: 'middle' };
    row.getCell(2).alignment = { horizontal: 'right', vertical: 'middle' };
    row.getCell(3).alignment = { horizontal: 'right', vertical: 'middle' };
    const diffCell = row.getCell(4);
    diffCell.alignment = { horizontal: 'right', vertical: 'middle' };
    if (diff < -0.01) {
      diffCell.font = { color: { argb: 'FF22C55E' }, bold: true };
    } else if (diff > 0.01) {
      diffCell.font = { color: { argb: 'FFEF4444' }, bold: true };
    }
    return row;
  };

  // ── Section A rows ────────────────────────────────────────────────────────
  addSumRow('Wynagrodzenie brutto na umowie',                         stdBrutto,        strBrutto,        strBrutto - stdBrutto);
  addSumRow('Suma składek ZUS pracodawcy',                            stdZusPracodawca, strZusPracodawca, strZusPracodawca - stdZusPracodawca);
  addSumRow('Suma składek ZUS (społeczna i zdrowotna) pracowników',   stdZusPracown,    strZusPracown,    strZusPracown - stdZusPracown);
  addSumRow('Całkowity koszt pracodawcy (BRUTTO BRUTTO)',             stdKosztBB,       strKosztBB,       strKosztBB - stdKosztBB);
  addSumRow('Wynagrodzenie netto pracowników',                        stdNetto,         strNetto,         strNetto - stdNetto);
  addSumRow('Prowizja STRATTON',                                      '-',              feeAmount,        feeAmount);
  if (includeRaises && raiseAmount > 0) {
    addSumRow('Bonus dla pracownika (+4% świadczeń rzeczowych EBS)', '-', raiseAmount, raiseAmount);
  }
  if (adminAmount > 0) {
    addSumRow('Bonus działu Księgowo-Kadrowego (2% świadczenia netto EBS)', '-', adminAmount, adminAmount);
  }

  // ── Total A row ───────────────────────────────────────────────────────────
  const totalARow = wsPodsumowanie.addRow({
    kategoria: 'Całkowity koszt pracodawcy z uwzględnieniem prowizji STRATTON',
    standard:  stdKosztMiesiac,
    eliton:    strKosztMiesiac,
    roznica:   strKosztMiesiac - stdKosztMiesiac,
  });
  totalARow.height = 30;
  totalARow.eachCell((c: ExcelCell) => {
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E3A8A' } };
    c.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    c.alignment = { vertical: 'middle' };
  });
  totalARow.getCell(2).alignment = { horizontal: 'right', vertical: 'middle' };
  totalARow.getCell(3).alignment = { horizontal: 'right', vertical: 'middle' };
  totalARow.getCell(4).font = { bold: true, color: { argb: oszczednosc > 0.01 ? 'FF22C55E' : 'FFEF4444' } };
  totalARow.getCell(4).alignment = { horizontal: 'right', vertical: 'middle' };

  // ── Spacer ────────────────────────────────────────────────────────────────
  wsPodsumowanie.addRow({});

  // ── Label row ─────────────────────────────────────────────────────────────
  const labelRow5 = wsPodsumowanie.addRow({});
  labelRow5.height = 24;
  labelRow5.getCell(1).value = 'Wybierz pracownika';
  labelRow5.getCell(1).font  = { bold: true, size: 11, color: { argb: 'FF1E293B' } };
  labelRow5.getCell(1).alignment = { vertical: 'middle' };
  (wsPodsumowanie as any).mergeCells(rowLabel, 1, rowLabel, 2);

  // ── Input row ─────────────────────────────────────────────────────────────
  const firstWorkerName = wyniki.szczegoly.length > 0
    ? (`${wyniki.szczegoly[0].pracownik.imie} ${wyniki.szczegoly[0].pracownik.nazwisko}`.trim() || 'Pracownik 1')
    : '';
  const inputRow5 = wsPodsumowanie.addRow({});
  inputRow5.height = 26;
  const inputCell5 = inputRow5.getCell(2);
  inputCell5.value = firstWorkerName;
  inputCell5.font  = { bold: true, size: 11, color: { argb: 'FF1E293B' } };
  inputCell5.fill  = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFF99' } };
  inputCell5.alignment = { horizontal: 'left', vertical: 'middle' };
  inputCell5.border = {
    top:    { style: 'medium', color: { argb: 'FFFFCC00' } },
    left:   { style: 'medium', color: { argb: 'FFFFCC00' } },
    bottom: { style: 'medium', color: { argb: 'FFFFCC00' } },
    right:  { style: 'medium', color: { argb: 'FFFFCC00' } },
  };
  inputCell5.protection = { locked: false };
  (wsPodsumowanie as any).getCell(`B${rowInput}`).dataValidation = {
    type: 'list',
    allowBlank: false,
    showDropDown: false,
    formulae: [`$F$${helperDataStart}:$F$${helperDataEnd}`],
  };
  inputRow5.getCell(3).value = '← wybierz pracownika z listy';
  inputRow5.getCell(3).font  = { italic: true, size: 9, color: { argb: 'FF64748B' } };

  // ── Spacer ────────────────────────────────────────────────────────────────
  wsPodsumowanie.addRow({});

  // ── Section C header ──────────────────────────────────────────────────────
  const secCHdrRow = wsPodsumowanie.addRow({
    kategoria: 'Porównanie dla wyszukiwanego pracownika',
    standard:  'Kalkulacja standard',
    eliton:    'Kalkulacja STRATTON',
    roznica:   'Różnica',
  });
  secCHdrRow.height = 26;
  secCHdrRow.eachCell((c: ExcelCell) => {
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E40AF' } };
    c.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    c.alignment = { horizontal: 'center', vertical: 'middle' };
  });
  secCHdrRow.getCell(1).alignment = { horizontal: 'left', vertical: 'middle' };

  // ── Section C helper: add VLOOKUP row ─────────────────────────────────────
  // stdOffset = 0 → standard cell shows literal '-', otherwise VLOOKUP(stdOffset)
  // isAddedCost = true → diff colored red (additional cost)
  let _rowCIdx = 0;
  const addVlRow = (kat: string, stdOffset: number, strOffset: number, isAddedCost: boolean) => {
    const zebraArgb = _rowCIdx % 2 === 0 ? 'FFFFFFFF' : 'FFF8FAFC';
    _rowCIdx++;
    const r = wsPodsumowanie.addRow({ kategoria: kat });
    r.height = 22;
    r.eachCell((c: ExcelCell) => {
      c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: zebraArgb } };
    });
    r.getCell(1).font = { bold: true, size: 10, color: { argb: 'FF1E293B' } };
    r.getCell(1).alignment = { vertical: 'middle' };
    const stdCell = r.getCell(2);
    if (stdOffset > 0) {
      stdCell.value  = { formula: vl(stdOffset) };
      stdCell.numFmt = styles.currencyPlain;
    } else {
      stdCell.value = '-';
    }
    stdCell.fill      = { type: 'pattern', pattern: 'solid', fgColor: { argb: zebraArgb } };
    stdCell.alignment = { horizontal: 'right', vertical: 'middle' };
    const strCell = r.getCell(3);
    strCell.value  = { formula: vl(strOffset) };
    strCell.numFmt = styles.currencyPlain;
    strCell.fill   = { type: 'pattern', pattern: 'solid', fgColor: { argb: zebraArgb } };
    strCell.alignment = { horizontal: 'right', vertical: 'middle' };
    const diffCell = r.getCell(4);
    diffCell.value = stdOffset > 0
      ? { formula: `=IFERROR(VLOOKUP(${dropRef},${hlookupRange},${strOffset},FALSE)-VLOOKUP(${dropRef},${hlookupRange},${stdOffset},FALSE),0)` }
      : { formula: vl(strOffset) };
    diffCell.numFmt = styles.currencyPlain;
    diffCell.fill   = { type: 'pattern', pattern: 'solid', fgColor: { argb: zebraArgb } };
    diffCell.font   = { bold: true, color: { argb: isAddedCost ? 'FFEF4444' : 'FF22C55E' } };
    diffCell.alignment = { horizontal: 'right', vertical: 'middle' };
    return r;
  };

  // ── Section C rows ────────────────────────────────────────────────────────
  // F=1(ID), G=2(std_brutto), H=3(str_brutto), I=4(std_zus_prac), J=5(str_zus_prac),
  // K=6(std_zus_pracown), L=7(str_zus_pracown), M=8(std_netto), N=9(str_netto),
  // O=10(std_koszt_bb), P=11(str_koszt_bb), Q=12(prowizja_prop), R=13(raise_prop),
  // S=14(admin_prop), T=15(std_koszt_total), U=16(str_koszt_total)
  addVlRow('Wynagrodzenie brutto na umowie',                        2,  3,  false);
  addVlRow('Suma składek ZUS pracodawcy',                           4,  5,  false);
  addVlRow('Suma składek ZUS (społeczna i zdrowotna) pracowników',  6,  7,  false);
  addVlRow('Całkowity koszt pracodawcy (BRUTTO BRUTTO)',            10, 11, false);
  addVlRow('Wynagrodzenie netto pracowników',                       8,  9,  false);
  addVlRow('Prowizja STRATTON',                                     0,  12, true);
  if (includeRaises && raiseAmount > 0) {
    addVlRow('Bonus dla pracownika (+4% świadczeń rzeczowych EBS)', 0, 13, true);
  }
  if (adminAmount > 0) {
    addVlRow('Bonus działu Księgowo-Kadrowego (2% świadczenia netto EBS)', 0, 14, true);
  }

  // ── Total C row ───────────────────────────────────────────────────────────
  const totalCRow = wsPodsumowanie.addRow({
    kategoria: 'Całkowity koszt pracodawcy z uwzględnieniem prowizji STRATTON',
  });
  totalCRow.height = 30;
  totalCRow.eachCell((c: ExcelCell) => {
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E3A8A' } };
    c.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    c.alignment = { vertical: 'middle' };
  });
  const tcStd = totalCRow.getCell(2);
  tcStd.value  = { formula: vl(15) };
  tcStd.numFmt = styles.currencyPlain;
  tcStd.font   = { bold: true, color: { argb: 'FFFFFFFF' } };
  tcStd.fill   = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E3A8A' } };
  tcStd.alignment = { horizontal: 'right', vertical: 'middle' };
  const tcStr = totalCRow.getCell(3);
  tcStr.value  = { formula: vl(16) };
  tcStr.numFmt = styles.currencyPlain;
  tcStr.font   = { bold: true, color: { argb: 'FFFFFFFF' } };
  tcStr.fill   = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E3A8A' } };
  tcStr.alignment = { horizontal: 'right', vertical: 'middle' };
  const tcDiff = totalCRow.getCell(4);
  tcDiff.value  = { formula: `=IFERROR(VLOOKUP(${dropRef},${hlookupRange},16,FALSE)-VLOOKUP(${dropRef},${hlookupRange},15,FALSE),0)` };
  tcDiff.numFmt = styles.currencyPlain;
  tcDiff.font   = { bold: true, color: { argb: 'FF22C55E' } };
  tcDiff.fill   = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E3A8A' } };
  tcDiff.alignment = { horizontal: 'right', vertical: 'middle' };

  // ── Spacer ────────────────────────────────────────────────────────────────
  wsPodsumowanie.addRow({});

  // ── Helper data header ────────────────────────────────────────────────────
  const helperHdrRow5 = wsPodsumowanie.addRow({});
  const helperHdrLabels5 = [
    'PRACOWNIK', 'std_brutto', 'str_brutto', 'std_zus_prac', 'str_zus_prac',
    'std_zus_pracown', 'str_zus_pracown', 'std_netto', 'str_netto',
    'std_koszt_bb', 'str_koszt_bb', 'prowizja_prop', 'raise_prop', 'admin_prop',
    'std_koszt_total', 'str_koszt_total',
  ];
  helperHdrLabels5.forEach((lbl, i) => {
    const c = helperHdrRow5.getCell(6 + i);
    c.value = lbl;
    c.font  = { size: 7, italic: true, color: { argb: 'FFCCCCCC' } };
  });

  // ── Helper data rows ──────────────────────────────────────────────────────
  wyniki.szczegoly.forEach((w, idx) => {
    const isStudent = w.pracownik.trybSkladek === 'STUDENT_UZ';
    const s = w.standard;
    const p = w.podzial;
    const strBruttoW     = isStudent ? s.brutto : p.pit.lacznyPrzychod;
    const strZusPracW    = isStudent ? s.zusPracodawca.suma : p.zasadnicza.zusPracodawca.suma;
    const strZusPracownW = isStudent
      ? s.zusPracownik.suma + s.zdrowotna
      : p.zasadnicza.zusPracownik.suma + p.zasadnicza.zdrowotna;
    const strNettoW         = isStudent ? s.netto : p.doWyplaty;
    const swiadczenieNettoW = isStudent ? 0 : p.swiadczenie.netto;
    const ratio             = totalSwiadczenieNettoSum > 0
      ? swiadczenieNettoW / totalSwiadczenieNettoSum
      : 0;
    const prowizjaPropW     = ratio * feeAmount;
    const raisePropW        = ratio * raiseAmount;
    const adminPropW        = ratio * adminAmount;
    const stdKosztBBW       = s.brutto + s.zusPracodawca.suma;
    const strKosztBBW       = strBruttoW + strZusPracW;
    const stdKosztTotalW    = s.kosztPracodawcy;
    const strKosztTotalW    = (isStudent ? s.kosztPracodawcy : p.kosztPracodawcy)
      + prowizjaPropW + raisePropW + adminPropW;

    const workerName = `${w.pracownik.imie} ${w.pracownik.nazwisko}`.trim() || `Pracownik ${idx + 1}`;
    const hRow = wsPodsumowanie.getRow(helperDataStart + idx);
    const helperValues = [
      workerName,                              // F: PRACOWNIK (name)
      s.brutto,                                // G: std_brutto
      strBruttoW,                              // H: str_brutto
      s.zusPracodawca.suma,                    // I: std_zus_prac
      strZusPracW,                             // J: str_zus_prac
      s.zusPracownik.suma + s.zdrowotna,       // K: std_zus_pracown
      strZusPracownW,                          // L: str_zus_pracown
      s.netto,                                 // M: std_netto
      strNettoW,                               // N: str_netto
      stdKosztBBW,                             // O: std_koszt_bb
      strKosztBBW,                             // P: str_koszt_bb
      prowizjaPropW,                           // Q: prowizja_prop
      raisePropW,                              // R: raise_prop
      adminPropW,                              // S: admin_prop
      stdKosztTotalW,                          // T: std_koszt_total
      strKosztTotalW,                          // U: str_koszt_total
    ];
    helperValues.forEach((val, i) => {
      const c = hRow.getCell(6 + i);
      c.value = val;
      c.font  = { size: 8, color: { argb: 'FFBBBBBB' } };
      if (i > 0) {
        c.numFmt = styles.currencyPlain;
      }
    });
  });


  // ── Ukryj kolumny pomocnicze F–U ─────────────────────────────────────────
  for (let col = 6; col <= 21; col++) {
    wsPodsumowanie.getColumn(col).hidden = true;
  }

  // ── Ochrona arkusza hasłem ────────────────────────────────────────────────
  await (wsPodsumowanie as any).protect('SP28', {
    selectLockedCells:   true,
    selectUnlockedCells: true,
    formatCells:         false,
    formatColumns:       false,
    formatRows:          false,
    insertColumns:       false,
    insertRows:          false,
    deleteColumns:       false,
    deleteRows:          false,
    sort:                false,
    autoFilter:          false,
  });

  // ============================================================================
  // FREEZE, DRUK I NAGŁÓWKI/STOPKI
  // ============================================================================
  for (const ws of [wsPracownicy, wsStandard, wsPodzial, wsCompare, wsPodsumowanie] as any[]) {
    const ySplit = (ws === wsStandard || ws === wsPodzial) ? 2 : 1;
    ws.views = [{ state: 'frozen', xSplit: 1, ySplit }];
    ws.pageSetup.paperSize = 9;
    ws.pageSetup.orientation = 'landscape';
    ws.pageSetup.fitToPage = true;
    ws.pageSetup.fitToWidth = 1;
    ws.pageSetup.fitToHeight = 0;
    ws.headerFooter = {
      oddHeader: '&L&"Calibri,Bold"&9Eliton Prime™ — Pełna Historia Kalkulacji&R&9&D',
      oddFooter: '&L&9&F&R&9Strona &P z &N',
    };
  }

  // ============================================================================
  // DOPASOWANIE SZEROKOŚCI KOLUMN I ZWIJANIA TEKSTU
  // ============================================================================
  workbook.worksheets.forEach((worksheet: ExcelWorksheet) => {
    const isPodsumowanie = worksheet.name === '5. Podsumowanie';
    worksheet.columns.forEach((column: ExcelColumn) => {
      const colNum = (column as any).number as number;
      // Kolumna A arkusza 5 — szerokość i zawijanie zarządzane ręcznie
      const skipWrap  = isPodsumowanie && colNum === 1;
      const skipWidth = isPodsumowanie && (colNum === 1 || colNum === 2);
      let maxLength = 0;
      column.eachCell({ includeEmpty: true }, (cell: ExcelCell) => {
        const columnLength = cell.value
          ? cell.value
              .toString()
              .split('\n')
              .reduce((max: number, line: string) => Math.max(max, line.length), 0)
          : 10;
        if (columnLength > maxLength) {
          maxLength = columnLength;
        }

        if (!skipWrap) {
          if (cell.alignment) {
            cell.alignment = { ...cell.alignment, wrapText: true, vertical: 'middle' };
          } else {
            cell.alignment = { wrapText: true, vertical: 'middle', horizontal: 'center' };
          }
        }
      });
      if (!skipWidth) {
        column.width = Math.min(Math.max(maxLength + 2, 12), 30);
      }
    });
  });

  // ============================================================================
  // ZAPIS PLIKU
  // ============================================================================
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = window.URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `Pelna_Historia_Kalkulacji_${firma.nazwa || 'Firma'}.xlsx`;
  anchor.click();
  window.URL.revokeObjectURL(url);
};
