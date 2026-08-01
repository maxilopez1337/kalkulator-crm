import { Firma } from '../../../entities/company/model';

const fmt = (n: number) =>
  n.toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' zł';

export const generateCoverV13 = (firma: Firma, totals: any, date: string): string => `
<div class="page">

  <!-- COVER HEADER ─────────────────────────────────────────────── -->
  <header class="page-cover-header">
    <div class="cover-stripe"></div>

    <!-- Logotype row -->
    <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:20px;">
      <div>
        <div style="font-size:18px; font-weight:900; letter-spacing:0.2em; text-transform:uppercase; color:white;">
          STRATTON <span style="color:#c5a059;">PRIME</span>
        </div>
        <div style="font-size:9px; letter-spacing:0.3em; color:rgba(255,255,255,0.45); text-transform:uppercase; margin-top:4px;">
          ARCHITEKCI WARTOŚCI BIZNESOWEJ
        </div>
      </div>
      <div style="text-align:right; font-size:9px; letter-spacing:0.15em; text-transform:uppercase; line-height:2; color:rgba(255,255,255,0.55);">
        <div>DATA: ${date}</div>
        <div>OFERTA WAŻNA DO: ${totals.offerDeadline || date}</div>
        <div>PRZYGOTOWAŁA: <span style="color:#c5a059;">Agnieszka Cięciara</span></div>
      </div>
    </div>

    <!-- Hero headline -->
    <span class="pre-tag">Oferta końcowa · analiza listy płac</span>
    <h1 class="serif" style="font-size:40px; line-height:1.0; letter-spacing:-0.025em; color:white; margin-bottom:10px;">
      Eliton Benefits System™
    </h1>
    <p style="font-size:13px; font-weight:300; color:rgba(255,255,255,0.7); max-width:480px; line-height:1.5;">
      Przeanalizowaliśmy Twoją listę płac i wyliczamy dokładnie, ile zostaje w firmie po wdrożeniu systemu.
    </p>
    <div style="margin-top:12px; font-size:9px; font-weight:700; letter-spacing:0.25em; text-transform:uppercase; color:rgba(255,255,255,0.45);">
      PRZYGOTOWANO DLA: <span style="color:white; font-size:13px; letter-spacing:0.1em; font-weight:600;">${firma.nazwa}</span>
    </div>
  </header>

  <!-- MAIN SECTION ─────────────────────────────────────────────── -->
  <section class="page-section">

    <!-- Hero KPI strip ─────────────────────────────────────── -->
    <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:0; margin-bottom:16px; border:1px solid #e5e7eb; border-radius:4px; overflow:hidden;">
      <div style="padding:16px 18px; text-align:center; background:white; border-right:1px solid #e5e7eb;">
        <div style="font-size:9px; font-weight:700; letter-spacing:0.22em; text-transform:uppercase; color:#6b7280; margin-bottom:10px;">Oszczędność firmy · rocznie</div>
        <div style="font-family:'Playfair Display',serif; font-size:28px; font-weight:700; color:#c5a059; line-height:1; font-variant-numeric:tabular-nums;">${fmt(totals.savingsPlus * 12)}</div>
      </div>
      <div style="padding:16px 18px; text-align:center; background:#05162e; border-right:1px solid #0e2a4e;">
        <div style="font-size:9px; font-weight:700; letter-spacing:0.22em; text-transform:uppercase; color:rgba(255,255,255,0.45); margin-bottom:10px;">Podwyżka netto / prac.</div>
        <div style="font-family:'Playfair Display',serif; font-size:28px; font-weight:700; color:white; line-height:1; font-variant-numeric:tabular-nums;">+${fmt(totals.sumaRaise / totals.count)}</div>
      </div>
      <div style="padding:16px 18px; text-align:center; background:white;">
        <div style="font-size:9px; font-weight:700; letter-spacing:0.22em; text-transform:uppercase; color:#6b7280; margin-bottom:10px;">ZUS zaoszczędzony · msc</div>
        <div style="font-family:'Playfair Display',serif; font-size:28px; font-weight:700; color:#c5a059; line-height:1; font-variant-numeric:tabular-nums;">${fmt(totals.zusSaved)}</div>
      </div>
    </div>

    <!-- Table intro -->
    <div style="margin-bottom:10px;">
      <span class="pre-tag" style="margin-bottom:4px;">Wynik analizy · ${totals.count} pracownik(ów)</span>
      <h2 class="serif" style="font-size:28px; line-height:1.1; color:#05162e;">Twoje liczby. Twoja decyzja.</h2>
    </div>

    <table style="margin-bottom:14px;">
      <thead>
        <tr>
          <th style="text-align:left;">Parametr</th>
          <th style="text-align:center;">Obecny model</th>
          <th style="text-align:center; color:#c5a059;">Wariant Eliton</th>
          <th style="text-align:center;">Oszczędność</th>
        </tr>
      </thead>
      <tbody>
        <tr class="table-row-total">
          <td>Całkowity koszt pracodawcy</td>
          <td style="text-align:center; color:#6b7280;">${fmt(totals.currentCost / totals.count)}</td>
          <td style="text-align:center; font-weight:600;">${fmt(totals.elitonPlusCost / totals.count)}</td>
          <td style="text-align:center; color:#c5a059; font-weight:700;">&minus;${fmt((totals.currentCost - totals.elitonPlusCost) / totals.count)}</td>
        </tr>
        <tr>
          <td>ZUS Pracodawcy</td>
          <td style="text-align:center;">${fmt(totals.sumaZusPracodawcy / totals.count)}</td>
          <td style="text-align:center; font-weight:600;">${fmt(totals.sumaZusPracodawcyEliton / totals.count)}</td>
          <td style="text-align:center; color:#c5a059; font-weight:600;">&minus;${fmt(totals.zusSaved / totals.count)}</td>
        </tr>
        <tr>
          <td>Wynagrodzenie brutto</td>
          <td style="text-align:center;">${fmt(totals.sumaBrutto / totals.count)}</td>
          <td style="text-align:center; font-weight:600;">${fmt(totals.sumaZasadnicza / totals.count)}</td>
          <td style="text-align:center; color:#9ca3af;">—</td>
        </tr>
        <tr>
          <td>Voucher EBS (wolny od ZUS i PIT)</td>
          <td style="text-align:center; color:#9ca3af;">—</td>
          <td style="text-align:center; font-weight:600; color:#c5a059;">${fmt(totals.totalBenefit / totals.count)}</td>
          <td style="text-align:center; color:#9ca3af;">—</td>
        </tr>
        <tr class="table-row-total">
          <td>Wypłata netto dla pracownika</td>
          <td style="text-align:center;">${fmt(totals.sumaNetto / totals.count)}</td>
          <td style="text-align:center;">${fmt(totals.sumaNettoElitonPlus / totals.count)}</td>
          <td style="text-align:center; color:#16a34a; font-weight:700;">+${fmt((totals.sumaNettoElitonPlus - totals.sumaNetto) / totals.count)}</td>
        </tr>
      </tbody>
    </table>

    <!-- KPI strip -->
    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-label">Miesięcznie / pracownik</div>
        <div class="kpi-value">${fmt((totals.currentCost - totals.elitonPlusCost) / totals.count)}</div>
      </div>
      <div class="kpi-card dark">
        <div class="kpi-label">Rocznie / pracownik</div>
        <div class="kpi-value" style="color:#c5a059;">${fmt((totals.currentCost - totals.elitonPlusCost) / totals.count * 12)}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Redukcja kosztów</div>
        <div class="kpi-value">${(((totals.currentCost - totals.elitonPlusCost) / totals.currentCost) * 100).toFixed(2)}%</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Wyższa netto</div>
        <div class="kpi-value" style="color:#16a34a;">+${fmt((totals.sumaNettoElitonPlus - totals.sumaNetto) / totals.count)}</div>
      </div>
    </div>

    <!-- Pull-quote -->
    <div class="pull-quote">
      Każdy miesiąc zwłoki to
      <span style="color:#c5a059; font-style:normal; font-weight:700;">
        ${fmt((totals.currentCost - totals.elitonPlusCost) / totals.count)}
      </span>
      na pracowniku, które oddajesz do ZUS bezpowrotnie.
    </div>

  </section>

  <footer class="page-footer">
    <span>Stratton Prime · Architekci Wartości Biznesowej</span>
    <span>01</span>
  </footer>
</div>
`;
