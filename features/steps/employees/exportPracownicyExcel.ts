import { Pracownik } from '../../../entities/employee/model';
import { Config, Firma } from '../../../entities/company/model';
import { obliczWariantStandard } from '../../tax-engine';
import { obliczWiek } from '../../../shared/utils/dates';
import { LOGO_OFERTA_B64 } from '../../../services/offerPdfV3/pages/logoOfertaB64';

// ── Helpers ───────────────────────────────────────────────────────────────────

const fmtTypUmowy = (v: string) => (v === 'UOP' ? 'Umowa o Pracę' : 'Umowa Zlecenie');
const fmtPlec = (v: string) => (v === 'K' ? 'Kobieta' : 'Mężczyzna');
const fmtTrybSkladek = (v: string): string => {
  const map: Record<string, string> = {
    PELNE: 'Pełne',
    BEZ_CHOROBOWEJ: 'Bez chorobowej',
    STUDENT_UZ: 'Student <26',
    INNY_TYTUL: 'Inny tytuł',
    EMERYT_RENCISTA: 'Emeryt/Rencista',
  };
  return map[v] ?? v;
};
const fmtKup = (v: string): string => {
  const map: Record<string, string> = {
    STANDARD: '250 zł',
    PODWYZSZONE: '300 zł',
    PROC_20: '20%',
    PROC_50: '50%',
  };
  return map[v] ?? v;
};

// ── Styles ────────────────────────────────────────────────────────────────────

const S = {
  navy: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } },
  navyMid: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E293B' } },
  slate: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } },
  slateMid: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE2E8F0' } },
  green: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF166534' } },
  amber: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF92400E' } },
  rowOdd: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFAFAFA' } },
  rowEven: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFFFF' } },
  sumRow: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } },
} as const;

const fontNavy = { color: { argb: 'FF0F172A' } };
const CUR = '#,##0.00 "zł"';
const BORDER_THIN = {
  top: { style: 'thin' as const, color: { argb: 'FFE2E8F0' } },
  bottom: { style: 'thin' as const, color: { argb: 'FFE2E8F0' } },
  left: { style: 'thin' as const, color: { argb: 'FFE2E8F0' } },
  right: { style: 'thin' as const, color: { argb: 'FFE2E8F0' } },
};

// ── Column definitions ────────────────────────────────────────────────────────

interface ColDef {
  header: string;
  key: string;
  width: number;
  group: 'id' | 'params' | 'calc';
  numFmt?: string;
  align?: 'left' | 'center' | 'right';
}

const COLS: ColDef[] = [
  // DANE OSOBOWE
  { key: 'lp',        header: 'Lp.',            width: 5,  group: 'id',     align: 'center' },
  { key: 'imie',      header: 'Imię',            width: 14, group: 'id',     align: 'left' },
  { key: 'nazwisko',  header: 'Nazwisko',        width: 16, group: 'id',     align: 'left' },
  { key: 'wiek',      header: 'Wiek',            width: 6,  group: 'id',     align: 'center' },
  { key: 'plec',      header: 'Płeć',            width: 10, group: 'id',     align: 'left' },
  { key: 'typUmowy',  header: 'Typ umowy',       width: 16, group: 'id',     align: 'left' },
  // PARAMETRY
  { key: 'tryb',      header: 'Tryb ZUS',        width: 15, group: 'params', align: 'left' },
  { key: 'kup',       header: 'KUP',             width: 8,  group: 'params', align: 'center' },
  { key: 'pit2',      header: 'PIT-2 (mies.)',   width: 11, group: 'params', numFmt: CUR, align: 'right' },
  { key: 'ulga',      header: 'Ulga <26',        width: 9,  group: 'params', align: 'center' },
  // KALKULACJA
  { key: 'netto',     header: 'Netto',           width: 13, group: 'calc',   numFmt: CUR, align: 'right' },
  { key: 'brutto',    header: 'Brutto',          width: 13, group: 'calc',   numFmt: CUR, align: 'right' },
  { key: 'zusEm',     header: 'ZUS em. prac.',   width: 13, group: 'calc',   numFmt: CUR, align: 'right' },
  { key: 'zusRent',   header: 'ZUS rent. prac.', width: 13, group: 'calc',   numFmt: CUR, align: 'right' },
  { key: 'zusChor',   header: 'ZUS chor. prac.', width: 13, group: 'calc',   numFmt: CUR, align: 'right' },
  { key: 'zusPracSum',header: 'ZUS prac. SUMA',  width: 13, group: 'calc',   numFmt: CUR, align: 'right' },
  { key: 'zdrowotna', header: 'Zdrowotna',       width: 13, group: 'calc',   numFmt: CUR, align: 'right' },
  { key: 'pit',       header: 'Zaliczka PIT',    width: 13, group: 'calc',   numFmt: CUR, align: 'right' },
  { key: 'zusPrEm',   header: 'ZUS em. pracd.',  width: 13, group: 'calc',   numFmt: CUR, align: 'right' },
  { key: 'zusPrRent', header: 'ZUS rent. pracd.',width: 13, group: 'calc',   numFmt: CUR, align: 'right' },
  { key: 'zusPrWyp',  header: 'Wypadkowa',       width: 12, group: 'calc',   numFmt: CUR, align: 'right' },
  { key: 'zusPrFP',   header: 'FP',              width: 10, group: 'calc',   numFmt: CUR, align: 'right' },
  { key: 'zusPrFGSP', header: 'FGŚP',            width: 10, group: 'calc',   numFmt: CUR, align: 'right' },
  { key: 'zusPrSum',  header: 'ZUS pracd. SUMA', width: 14, group: 'calc',   numFmt: CUR, align: 'right' },
  { key: 'kosztPr',   header: 'Koszt pracodawcy',width: 16, group: 'calc',   numFmt: CUR, align: 'right' },
];

const GROUP_COLORS = {
  id:     { fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E3A5F' } } as const, label: 'DANE OSOBOWE' },
  params: { fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF374151' } } as const, label: 'PARAMETRY UMOWY' },
  calc:   { fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF065F46' } } as const, label: 'KALKULACJA MIESIĘCZNA' },
};

// ── Main export function ──────────────────────────────────────────────────────

export const exportPracownicyExcel = async (
  pracownicy: Pracownik[],
  config: Config,
  firma: Firma
) => {
  if (!window.ExcelJS) {
    alert('Biblioteka ExcelJS nie została załadowana. Odśwież stronę.');
    return;
  }

  const ExcelJS = window.ExcelJS;
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Kalkulator Stratton';
  workbook.created = new Date();

  // ── Logo ──────────────────────────────────────────────────────────────────
  let logoId: number | null = null;
  try {
    const base64 = LOGO_OFERTA_B64.replace(/^data:image\/\w+;base64,/, '');
    logoId = workbook.addImage({ base64, extension: 'png' });
  } catch {
    // logo not critical
  }

  // ── Oblicz wyniki dla każdego pracownika ──────────────────────────────────
  const rows = pracownicy.map((p, i) => {
    const wynik = obliczWariantStandard(p, firma.stawkaWypadkowa, config);
    return {
      lp: i + 1,
      imie: p.imie,
      nazwisko: p.nazwisko,
      wiek: obliczWiek(p.dataUrodzenia) || '—',
      plec: fmtPlec(p.plec),
      typUmowy: fmtTypUmowy(p.typUmowy),
      tryb: fmtTrybSkladek(p.trybSkladek),
      kup: fmtKup(p.kupTyp),
      pit2: parseFloat(p.pit2) || 0,
      ulga: p.ulgaMlodych ? 'Tak' : 'Nie',
      netto: wynik.netto,
      brutto: wynik.brutto,
      zusEm: wynik.zusPracownik.emerytalna,
      zusRent: wynik.zusPracownik.rentowa,
      zusChor: wynik.zusPracownik.chorobowa,
      zusPracSum: wynik.zusPracownik.suma,
      zdrowotna: wynik.zdrowotna,
      pit: wynik.pit,
      zusPrEm: wynik.zusPracodawca.emerytalna,
      zusPrRent: wynik.zusPracodawca.rentowa,
      zusPrWyp: wynik.zusPracodawca.wypadkowa,
      zusPrFP: wynik.zusPracodawca.fp,
      zusPrFGSP: wynik.zusPracodawca.fgsp,
      zusPrSum: wynik.zusPracodawca.suma,
      kosztPr: wynik.kosztPracodawcy,
    };
  });

  // ── Sumy ──────────────────────────────────────────────────────────────────
  const sum = (key: keyof (typeof rows)[0]): number =>
    rows.reduce((acc, r) => acc + (typeof r[key] === 'number' ? (r[key] as number) : 0), 0);

  // ── Arkusz ────────────────────────────────────────────────────────────────
  const ws = workbook.addWorksheet('Pracownicy', {
    views: [{ showGridLines: false, state: 'frozen', ySplit: 9, xSplit: 3 }],
    pageSetup: { orientation: 'landscape', fitToPage: true, fitToWidth: 1 },
  });
  ws.properties.tabColor = { argb: 'FF0F172A' };

  // Column widths
  COLS.forEach((col, idx) => {
    ws.getColumn(idx + 1).width = col.width;
  });

  // ── ROW 1: Logo + header ──────────────────────────────────────────────────
  ws.getRow(1).height = 60;
  ws.mergeCells(1, 1, 1, COLS.length);
  const headerCell = ws.getCell(1, 1);
  headerCell.fill = S.navy as any;
  headerCell.value = '';

  if (logoId !== null) {
    ws.addImage(logoId, { tl: { col: 0.3, row: 0.2 }, ext: { width: 140, height: 46 } });
  }

  // ── ROW 2: Title ──────────────────────────────────────────────────────────
  ws.getRow(2).height = 28;
  ws.mergeCells(2, 1, 2, COLS.length);
  const titleCell = ws.getCell(2, 1);
  titleCell.fill = S.navyMid as any;
  titleCell.value = `Raport Pracowników — ${firma.nazwa || 'Firma'}`;
  titleCell.font = { bold: true, size: 14, color: { argb: 'FFFFFFFF' } };
  titleCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 2 };

  // ── ROW 3: Subtitle ───────────────────────────────────────────────────────
  ws.getRow(3).height = 18;
  ws.mergeCells(3, 1, 3, COLS.length);
  const subCell = ws.getCell(3, 1);
  subCell.fill = S.navyMid as any;
  subCell.value = `Wygenerowano: ${new Date().toLocaleDateString('pl-PL')}   •   Liczba pracowników: ${pracownicy.length}   •   Okres: ${firma.okres || '—'}`;
  subCell.font = { size: 9, color: { argb: 'FF94A3B8' } };
  subCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 2 };

  // ── ROW 4: KPI tiles ─────────────────────────────────────────────────────
  ws.getRow(4).height = 14;
  ws.mergeCells(4, 1, 4, COLS.length);
  ws.getCell(4, 1).fill = S.navy as any;

  // ── ROW 5: KPI values ─────────────────────────────────────────────────────
  ws.getRow(5).height = 32;
  const kpiDefs = [
    { label: 'ŁĄCZNE NETTO',            value: sum('netto'),    cols: [1, 5] },
    { label: 'ŁĄCZNE BRUTTO',           value: sum('brutto'),   cols: [6, 10] },
    { label: 'ZUS PRACOWNIK (SUMA)',     value: sum('zusPracSum'), cols: [11, 15] },
    { label: 'ZUS PRACODAWCA (SUMA)',    value: sum('zusPrSum'), cols: [16, 20] },
    { label: 'ŁĄCZNY KOSZT PRACODAWCY', value: sum('kosztPr'),  cols: [21, COLS.length] },
  ];

  for (const kpi of kpiDefs) {
    ws.mergeCells(5, kpi.cols[0], 5, kpi.cols[1]);
    const c = ws.getCell(5, kpi.cols[0]);
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E293B' } } as any;
    c.value = new Intl.NumberFormat('pl-PL', { style: 'currency', currency: 'PLN' }).format(kpi.value);
    c.font = { bold: true, size: 13, color: { argb: 'FFFFFFFF' } };
    c.alignment = { vertical: 'middle', horizontal: 'center' };
  }

  // ── ROW 6: KPI labels ─────────────────────────────────────────────────────
  ws.getRow(6).height = 14;
  for (const kpi of kpiDefs) {
    ws.mergeCells(6, kpi.cols[0], 6, kpi.cols[1]);
    const c = ws.getCell(6, kpi.cols[0]);
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } } as any;
    c.value = kpi.label;
    c.font = { size: 8, color: { argb: 'FF64748B' }, bold: true };
    c.alignment = { vertical: 'middle', horizontal: 'center' };
  }

  // ── ROW 7: Spacer ─────────────────────────────────────────────────────────
  ws.getRow(7).height = 6;
  ws.mergeCells(7, 1, 7, COLS.length);
  ws.getCell(7, 1).fill = S.navy as any;

  // ── ROW 8: Group headers ──────────────────────────────────────────────────
  ws.getRow(8).height = 16;
  const groups: Array<{ key: keyof typeof GROUP_COLORS; startCol: number; endCol: number }> = [];
  let lastGroup: string | null = null;
  let groupStart = 1;
  COLS.forEach((col, idx) => {
    if (col.group !== lastGroup) {
      if (lastGroup) groups.push({ key: lastGroup as keyof typeof GROUP_COLORS, startCol: groupStart, endCol: idx });
      lastGroup = col.group;
      groupStart = idx + 1;
    }
  });
  if (lastGroup) groups.push({ key: lastGroup as keyof typeof GROUP_COLORS, startCol: groupStart, endCol: COLS.length });

  for (const g of groups) {
    ws.mergeCells(8, g.startCol, 8, g.endCol);
    const c = ws.getCell(8, g.startCol);
    c.fill = GROUP_COLORS[g.key].fill as any;
    c.value = GROUP_COLORS[g.key].label;
    c.font = { bold: true, size: 8, color: { argb: 'FFFFFFFF' } };
    c.alignment = { vertical: 'middle', horizontal: 'center' };
  }

  // ── ROW 9: Column headers ─────────────────────────────────────────────────
  ws.getRow(9).height = 28;
  COLS.forEach((col, idx) => {
    const c = ws.getCell(9, idx + 1);
    c.fill = S.slateMid as any;
    c.value = col.header;
    c.font = { bold: true, size: 9, color: { argb: 'FF1E293B' } };
    c.alignment = { vertical: 'middle', horizontal: col.align ?? 'center', wrapText: true };
    c.border = BORDER_THIN;
  });

  // ── Data rows ─────────────────────────────────────────────────────────────
  rows.forEach((row, rIdx) => {
    const wsRow = ws.getRow(10 + rIdx);
    wsRow.height = 18;
    const isOdd = rIdx % 2 === 0;

    COLS.forEach((col, cIdx) => {
      const c = wsRow.getCell(cIdx + 1);
      const value = row[col.key as keyof typeof row];
      c.value = value;
      if (col.numFmt) c.numFmt = col.numFmt;
      c.font = { size: 9, ...fontNavy };
      c.fill = (isOdd ? S.rowOdd : S.rowEven) as any;
      c.alignment = { vertical: 'middle', horizontal: col.align ?? 'left' };
      c.border = BORDER_THIN;

      // Highlight kosztPr column
      if (col.key === 'kosztPr') {
        c.font = { size: 9, bold: true, color: { argb: 'FF0F172A' } };
        c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: isOdd ? 'FFECFDF5' : 'FFD1FAE5' } } as any;
      }
      // Highlight netto column
      if (col.key === 'netto') {
        c.font = { size: 9, bold: true, color: { argb: 'FF065F46' } };
      }
    });
  });

  // ── Suma row ──────────────────────────────────────────────────────────────
  const sumRowIdx = 10 + rows.length;
  ws.getRow(sumRowIdx).height = 22;

  COLS.forEach((col, cIdx) => {
    const c = ws.getCell(sumRowIdx, cIdx + 1);
    c.fill = S.sumRow as any;
    c.border = BORDER_THIN;

    if (cIdx === 0) {
      c.value = 'SUMA';
      c.font = { bold: true, size: 10, color: { argb: 'FFFFFFFF' } };
      c.alignment = { vertical: 'middle', horizontal: 'center' };
      return;
    }
    if (col.numFmt) {
      const s = sum(col.key as keyof (typeof rows)[0]);
      if (s > 0) {
        c.value = s;
        c.numFmt = col.numFmt;
        c.font = { bold: true, size: 9, color: { argb: col.key === 'kosztPr' ? 'FF6EE7B7' : col.key === 'netto' ? 'FF6EE7B7' : 'FFFFFFFF' } };
        c.alignment = { vertical: 'middle', horizontal: 'right' };
      }
    }
  });

  // ── Autofilter ────────────────────────────────────────────────────────────
  ws.autoFilter = { from: { row: 9, column: 1 }, to: { row: 9, column: COLS.length } };

  // ── Save ──────────────────────────────────────────────────────────────────
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `pracownicy_${firma.nazwa?.replace(/[^a-zA-Z0-9]/g, '_') ?? 'raport'}_${new Date().toISOString().slice(0, 10)}.xlsx`;
  a.click();
  URL.revokeObjectURL(url);
};
