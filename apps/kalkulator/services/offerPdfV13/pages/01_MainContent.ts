import { Firma } from '../../../entities/company/model';

const fmt = (n: number) =>
  n.toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' zł';

export const generatePage01V13 = (firma: Firma, totals: any, _date: string): string => `
<div class="page">

  <!-- PAGE HEADER ──────────────────────────────────────────────── -->
  <header class="page-header">
    <span class="pre-tag" style="color:#c5a059;">Co zawiera wdrożenie</span>
    <h2 class="serif" style="font-size:32px; line-height:1.1; color:white; letter-spacing:-0.025em;">
      Pełny pakiet Eliton Benefits System™
    </h2>
  </header>

  <section class="page-section">
    <div style="display:grid; grid-template-columns:2fr 1fr; gap:40px;">

      <!-- Left: deliverables ─────────────────────────────────── -->
      <div>
        <div class="list-item">
          <span class="list-item-check">✓</span>
          <span class="list-item-text"><strong>Pełna dokumentacja:</strong> Regulamin wynagradzania, aneksy do umów, tabele stanowisk i siatki płac.</span>
        </div>
        <div class="list-item">
          <span class="list-item-check">✓</span>
          <span class="list-item-text"><strong>Obsługa kadrowa:</strong> Gotowe instrukcje księgowania i rozliczania składek oraz podatków.</span>
        </div>
        <div class="list-item">
          <span class="list-item-check">✓</span>
          <span class="list-item-text"><strong>Szkolenia:</strong> Przygotowanie HR i księgowości w 15 minut miesięcznie.</span>
        </div>
        <div class="list-item">
          <span class="list-item-check">✓</span>
          <span class="list-item-text"><strong>Asekuracja prawna:</strong> Przejęcie odpowiedzialności za komunikację z ZUS/KAS.</span>
        </div>
        <div class="list-item">
          <span class="list-item-check">✓</span>
          <span class="list-item-text"><strong>Polisa D&amp;O:</strong> Ochrona osobista Zarządu do kwoty 1 000 000 zł.</span>
        </div>
        <div class="list-item">
          <span class="list-item-check">✓</span>
          <span class="list-item-text"><strong>Opieka post-wdrożeniowa:</strong> Dedykowany opiekun i comiesięczny audyt.</span>
        </div>

        <!-- Commission box -->
        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:20px; padding:16px 20px; background:#f8f9fa; border-left:3px solid #c5a059;">
          <div>
            <div style="font-size:9px; font-weight:700; letter-spacing:0.2em; text-transform:uppercase; color:#6b7280; margin-bottom:4px;">
              Prowizja za zarządzanie · netto / pracownik / miesiąc
            </div>
            <div style="font-weight:600; color:#05162e; font-size:15px;">Prowizja za zarządzanie systemem</div>
          </div>
          <div style="font-family:'Playfair Display',serif; font-size:32px; font-weight:700; color:#05162e; white-space:nowrap;">
            ${fmt(totals.commissionMonthly / totals.count)}
          </div>
        </div>
      </div>

      <!-- Right: ROI box ─────────────────────────────────────── -->
      <div class="roi-box">
        <span class="pre-tag" style="margin-bottom:24px; display:block;">Analiza ROI · I rok</span>

        <div class="roi-item">
          <div style="font-size:9px; text-transform:uppercase; letter-spacing:0.2em; color:rgba(255,255,255,0.45); margin-bottom:6px;">
            Oszczędność Twojej firmy
          </div>
          <div style="font-family:'Playfair Display',serif; font-size:30px; font-weight:700; font-variant-numeric:tabular-nums;">
            ${fmt(totals.savingsPlus / totals.count * 12)}
          </div>
        </div>

        <div class="roi-divider"></div>

        <div class="roi-item">
          <div style="font-size:9px; text-transform:uppercase; letter-spacing:0.2em; color:rgba(255,255,255,0.45); margin-bottom:6px;">
            Inwestycja · prowizja roczna
          </div>
          <div style="font-family:'Playfair Display',serif; font-size:30px; font-weight:700;">
            ${fmt(totals.commissionMonthly / totals.count * 12)}
          </div>
        </div>

        <div class="roi-result">
          <div style="font-size:9px; font-weight:700; text-transform:uppercase; letter-spacing:0.2em; margin-bottom:6px;">
            Czysty zysk / 1 osobie
          </div>
          <div style="font-family:'Playfair Display',serif; font-size:36px; font-weight:700;">
            +${fmt((totals.savingsPlus - totals.commissionMonthly) / totals.count * 12)}
          </div>
        </div>

        <div style="margin-top:20px; padding:16px 20px; background:rgba(197,160,89,0.18); border-radius:2px; text-align:center;">
          <div style="font-size:9px; font-weight:700; text-transform:uppercase; letter-spacing:0.25em; color:rgba(255,255,255,0.5); margin-bottom:6px;">ROI</div>
          <div style="font-family:'Playfair Display',serif; font-size:52px; font-weight:700; color:#c5a059; line-height:1;">
            ${Math.round(totals.savingsPlus / totals.commissionMonthly * 100)}%
          </div>
          <div style="font-size:9px; color:rgba(255,255,255,0.4); margin-top:4px; letter-spacing:0.1em;">zwrot z inwestycji \u00b7 I rok</div>
        </div>
      </div>
    </div>

    <!-- Security section ──────────────────────────────────── -->
    <hr class="section-divider">

    <span class="pre-tag">Bezpieczeństwo — fundament współpracy</span>

    <div class="security-cards">
      <div class="security-card">
        <h5>Podstawa Prawna</h5>
        <p>Model oparty na art. 21 ust. 1 pkt 67 ustawy o PIT oraz §2 ust. 1 pkt 26 Rozp. MPiPS z 1998 r. Sprawdzony w setkach kontroli.</p>
      </div>
      <div class="security-card">
        <h5>Opinia Doradcy</h5>
        <p>Posiadamy pozytywną opinię niezależnej Kancelarii Doradztwa Podatkowego potwierdzającą zgodność z przepisami.</p>
      </div>
      <div class="security-card">
        <h5>Gwarancja Zarządu</h5>
        <p>Umowa przewiduje pełne wsparcie prawne i reprezentację przed organami w przypadku jakichkolwiek pytań.</p>
      </div>
    </div>
  </section>

  <footer class="page-footer">
    <span>Stratton Prime · Architekci Wartości Biznesowej</span>
    <span>02</span>
  </footer>
</div>
`;
