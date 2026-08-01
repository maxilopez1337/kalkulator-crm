/* eslint-disable */
/**
 * V11 · Strona 5/9 — WYBÓR WARIANTU (Eliton Prime vs Prime★)
 * Porównanie pakietów, rekomendacja, komisja
 */

import { Firma } from '../../../entities/company/model';
import { generateHeaderV11, generateFooterV11, fmt, fmtPct } from '../components';

 
export const generatePage04V11 = (_firma: Firma, totals: any, date: string, _sector: string): string => {
  const features: { label: string; prime: boolean; Prime: boolean; plus?: boolean; note?: string }[] = [
    { label: 'Analiza wynagrodzeń i potencjału oszczędności', prime: true, Prime: true },
    { label: 'Regulamin Wynagradzania / aneks do regulaminu', prime: true, Prime: true },
    { label: 'Pełna dokumentacja kadrowo-płacowa (ZUS, PIT)', prime: true, Prime: true },
    { label: 'Aneksy do umów o pracę dla wszystkich pracowników', prime: true, Prime: true },
    { label: 'Szkolenie kadry HR i managementu', prime: true, Prime: true },
    { label: 'Asekuracja prawna — wsparcie przy kontroli ZUS/KAS', prime: false, Prime: true },
    { label: 'Polisa D&O Leadenhall — ochrona zarządu', prime: false, Prime: true, note: 'do 30 mln PLN' },
    { label: 'Roczny przegląd modelu i aktualizacja dokumentacji', prime: false, Prime: true },
    { label: 'Dedykowany opiekun wdrożeniowy (Agnieszka Cięciara)', prime: false, Prime: true },
  ];

  const monthlyComm = totals.commissionMonthly ?? totals.commissionPlus ?? 0;
  const annualComm  = monthlyComm * 12;
  const ratePct     = totals.commRatePct ?? 0;
  const annualSavings = (totals.savingsPlus ?? 0) * 12;
  const roi = annualComm > 0 ? (annualSavings / annualComm) : 0;

  return `
<div class="page">

  ${generateHeaderV11('Wybierz Swój Wariant', '04 · DECYZJA · Wybierz i zacznij oszczędzać', 5, 9, date)}

  <div style="padding:12px var(--pad-x) 0;flex-shrink:0">
    <p style="font-size:9.5px;color:var(--sp-text-muted);line-height:1.7">
      Co dostajesz w wariancie Eliton Prime★? Dla firm z ekspozycją na ryzyko kontroli ZUS i organów podatkowych
      rekomendujemy wariant <strong style="color:var(--sp-gold)">Eliton Prime★</strong> — zapewniający pełną
      ochronę prawną i polisę D&amp;O dla zarządu.
    </p>
  </div>

  <div style="padding:12px var(--pad-x);flex:1;display:flex;flex-direction:column;gap:12px">

    <!-- Comparison table -->
    <table class="data-table" style="width:100%">
      <colgroup>
        <col style="width:50%;text-align:left;">
        <col style="width:25%;text-align:center;">
        <col style="width:25%;text-align:center;">
      </colgroup>
      <thead>
        <tr>
          <th style="text-align:left">Cecha / usługa</th>
          <th style="text-align:center;color:var(--sp-text-mid);font-family:var(--font-serif);font-size:16px;font-weight:700;">Eliton Prime</th>
          <th class="accent" style="text-align:center">
            <span style="font-family:var(--font-serif);font-size:16px;font-weight:700;">Eliton Prime★</span>
            <br><span style="font-size:7px;font-weight:400;letter-spacing:0.05em;opacity:0.9;font-family:var(--font-sans);">REKOMENDOWANY</span>
          </th>
        </tr>
      </thead>
      <tbody>
        ${features.map((f, i) => `
        <tr style="${i % 2 === 0 ? 'background:var(--sp-gray)' : 'background:var(--sp-white)'}">
          <td style="font-size:9px;padding:7px 10px;color:var(--sp-text-mid)">${f.label}${f.note ? `<br><span style="font-size:7.5px;color:var(--sp-gold)">${f.note}</span>` : ''}</td>
          <td style="text-align:center;padding:7px 10px">
            ${f.prime
              ? `<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="7" r="6" stroke="#4CAF50" stroke-width="1.5"/><path d="M4.5 7L6.5 9L9.5 5" stroke="#4CAF50" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`
              : `<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="7" r="6" stroke="#CCCDD0" stroke-width="1.5"/><path d="M5 9L9 5M5 5L9 9" stroke="#CCCDD0" stroke-width="1.5" stroke-linecap="round"/></svg>`}
          </td>
          <td style="text-align:center;padding:7px 10px;background:${f.plus ? 'rgba(212,175,55,0.07)' : 'transparent'}">
            ${f.plus
              ? `<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="7" r="6" fill="#D4AF37"/><path d="M4.5 7L6.5 9L9.5 5" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`
              : `<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="7" r="6" stroke="#CCCDD0" stroke-width="1.5"/><path d="M5 9L9 5M5 5L9 9" stroke="#CCCDD0" stroke-width="1.5" stroke-linecap="round"/></svg>`}
          </td>
        </tr>`).join('')}

        <!-- Commission row -->
        <tr style="background:var(--sp-navy)">
          <td style="font-size:9px;font-weight:600;color:rgba(255,255,255,0.8);padding:9px 10px">
            Prowizja miesięczna (${fmtPct(ratePct)} × suma brutto)
          </td>
          <td style="text-align:center;font-size:9px;color:rgba(255,255,255,0.5);padding:9px 10px">na zapytanie</td>
          <td style="text-align:center;font-size:11px;font-weight:700;color:var(--sp-gold);padding:9px 10px">
            ${fmt(monthlyComm)} / mies.
          </td>
        </tr>
      </tbody>
    </table>

    <!-- ROI + recommendation row -->
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">

      <!-- ROI card -->
      <div style="background:var(--sp-navy);padding:14px 16px;display:flex;flex-direction:column;gap:6px">
        <div style="font-size:8px;font-weight:700;letter-spacing:0.2em;text-transform:uppercase;color:rgba(255,255,255,0.5)">
          Zwrot z inwestycji (ROI roczny)
        </div>
        <div style="font-family:var(--font-serif);font-size:32px;font-weight:700;color:var(--sp-gold);line-height:1">
          ${roi.toFixed(1)}<span style="font-size:16px">×</span>
        </div>
        <div style="font-size:8px;color:rgba(255,255,255,0.55);line-height:1.5">
          ${fmt(annualSavings)} oszczędności<br>
          ÷ ${fmt(annualComm)} prowizji rocznie
        </div>
      </div>

      <!-- Recommendation box -->
      <div style="border:2px solid var(--sp-gold);padding:14px 16px;display:flex;flex-direction:column;justify-content:center;gap:8px">
        <div style="display:flex;align-items:center;gap:8px">
          <span style="font-size:18px">⭐</span>
          <div>
            <div style="font-size:9px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:var(--sp-gold)">Nasza rekomendacja</div>
            <div style="font-family:var(--font-serif);font-size:14px;font-weight:700;color:var(--sp-navy)">Eliton Prime★</div>
          </div>
        </div>
        <p style="font-size:8.5px;color:var(--sp-text-muted);line-height:1.6">
          Dla Państwa organizacji rekomendujemy wariant Prime★ z pełną obsługą prawną
          i polisą D&amp;O. Przy <strong>${totals.count ?? 0} pracownikach</strong>
          potencjalne ryzyko kontrolne i korzyść ze wsparcia prawnego znacząco przeważa
          różnicę prowizji. Agnieszka Cięciara poprowadzi wdrożenie end-to-end w 14 dni.
        </p>
      </div>
    </div>

  </div>

  ${generateFooterV11()}
</div>`;
};
