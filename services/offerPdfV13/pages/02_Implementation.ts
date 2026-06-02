import { Firma } from '../../../entities/company/model';

export const generatePage02V13 = (_firma: Firma, totals: any, _date: string): string => `
<div class="page">

  <!-- PAGE HEADER ──────────────────────────────────────────────── -->
  <header class="page-header">
    <span class="pre-tag" style="color:#c5a059;">Platforma &amp; harmonogram</span>
    <h2 class="serif" style="font-size:32px; line-height:1.1; color:white; letter-spacing:-0.025em;">
      Vouchery Eliton Benefits &amp; Wdrożenie
    </h2>
  </header>

  <section class="page-section">
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:36px;">

      <!-- Partners / platform ─────────────────────────────── -->
      <div>
        <span class="pre-tag">Platforma kafeteryjna</span>
        <p style="font-size:14px; color:#4b5563; margin-bottom:20px; line-height:1.625; font-weight:300;">
          Pracownicy otrzymują dostęp do platformy kafeteryjnej, gdzie wymieniają punkty na usługi
          u największych dostawców w Polsce. System działa 24/7.
        </p>

        <div class="partner-grid">
          <div class="partner-badge">Allianz</div>
          <div class="partner-badge">Ergo Hestia</div>
          <div class="partner-badge">LuxMed</div>
          <div class="partner-badge">PZU</div>
          <div class="partner-badge">Signal Iduna</div>
          <div class="partner-badge">TU Zdrowie</div>
          <div class="partner-badge">Orange</div>
          <div class="partner-badge">Warta</div>
        </div>

        <p style="font-size:9px; color:#9ca3af; font-style:italic; letter-spacing:0.05em;">
          …oraz ponad 50 innych partnerów strategicznych.
        </p>

        <div class="alert-note" style="margin-top:28px;">
          <strong>Zasada Transparentności:</strong> W przypadku niewykorzystania punktów, środki
          są w całości zwracane firmie. Nic nie przepada.
        </div>
      </div>

      <!-- Timeline ────────────────────────────────────────── -->
      <div>
        <span class="pre-tag">Harmonogram wdrożenia</span>

        <div class="step-item">
          <span class="step-label">Etap 1</span>
          <span>Przygotowanie dokumentacji</span>
        </div>
        <div class="step-item active">
          <span class="step-label">Etap 2</span>
          <span>Podpisanie umowy &amp; aneksy</span>
        </div>
        <div class="step-item">
          <span class="step-label">Etap 3</span>
          <span>Szkolenie i aktywacja platformy</span>
        </div>
        <div class="step-item final">
          <span class="step-label" style="color:#c5a059;">Efekt</span>
          <span>Pierwsze oszczędności w cyklu płac</span>
        </div>

        <!-- Next Steps box -->
        <div style="margin-top:24px; padding:20px; background:#f8f9fa; border-left:3px solid #05162e;">
          <div style="font-size:9px; font-weight:700; letter-spacing:0.2em; text-transform:uppercase; color:#6b7280; margin-bottom:8px;">Proponowany termin rozmowy</div>
          <div style="font-size:18px; font-weight:700; color:#05162e; font-family:'Playfair Display',serif;">${totals.callDate}</div>
          <div style="font-size:11px; color:#6b7280; margin-top:4px; font-weight:300;">Spotkanie weryfikacyjne · omówienie warunków wdrożenia</div>
        </div>
      </div>
    </div>

    <!-- CTA section ──────────────────────────────────────── -->
    <hr class="section-divider">

    <div class="cta-wrapper">
      <span class="pre-tag" style="text-align:center; display:block;">Oferta ważna do: ${totals.offerDeadline}</span>
      <h2 class="serif" style="font-size:32px; line-height:1.0; letter-spacing:-0.025em; color:#05162e; margin-bottom:12px;">
        Dokumenty są gotowe.
      </h2>
      <p style="font-size:13px; font-weight:300; color:#6b7280; max-width:480px; margin:0 auto 20px; line-height:1.625;">
        Każdy miesiąc bez <strong>Eliton Benefits System™</strong> to realna strata
        <strong style="color:#05162e;">${totals.currentCost && totals.elitonPlusCost ? (totals.currentCost - totals.elitonPlusCost).toLocaleString('pl-PL', {minimumFractionDigits:2, maximumFractionDigits:2}) + ' zł' : ''}</strong> Twojej firmy.
        Pozostaje tylko podpis.
      </p>
      <button class="cta-btn">AKCEPTUJĘ OFERTĘ &nbsp;→</button>
    </div>
  </section>

  <!-- CONTACT FOOTER ───────────────────────────────────────────── -->
  <footer class="page-contact-footer">
    <div style="display:flex; justify-content:space-between; align-items:flex-end; gap:40px;">
      <div>
        <div style="font-size:9px; font-weight:700; letter-spacing:0.3em; text-transform:uppercase; color:#c5a059; margin-bottom:12px;">
          Opiekun Projektu
        </div>
        <div class="contact-name">Agnieszka Cięciara</div>
        <div class="contact-title">Dyrektor ds. Wdrożeń i Relacji Biznesowych</div>
      </div>
      <div class="contact-info">
        <div class="gold">STRATTON PRIME</div>
        <div>TEL: +48 605 511 111</div>
        <div>EMAIL: agnieszka@stratton-prime.pl</div>
        <div style="color:#c5a059;">WWW.STRATTON-PRIME.PL</div>
      </div>
    </div>
  </footer>
</div>
`;
