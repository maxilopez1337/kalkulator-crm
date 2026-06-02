import { Firma } from '../../../entities/company/model';

export const generatePage02V12 = (_firma: Firma, _totals: any, _date: string): string => `
<div class="page">
    <section class="page-section">
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 48px;">
            <div>
                <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 24px;">
                    <span style="font-size: 20px;">✨</span>
                    <h3 class="serif" style="font-size: 18px; font-weight: 700;">Vouchery Eliton Benefits</h3>
                </div>
                <p style="font-size: 12px; color: #4b5563; margin-bottom: 24px; line-height: 1.6;">
                    Pracownicy otrzymują dostęp do platformy kafeteryjnej, gdzie wymieniają punkty na usługi u największych dostawców w Polsce. System działa 24/7.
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
                <p style="font-size: 9px; color: #999; margin-top: 16px; font-style: italic;">...oraz ponad 50 innych partnerów strategicznych.</p>
                <div style="margin-top: 32px; background-color: #eff6ff; border-left: 4px solid #0a192f; padding: 20px; font-size: 11px; line-height: 1.6; color: #0a192f;">
                    <strong>Zasada Transparentności:</strong> W przypadku niewykorzystania punktów, środki są w całości zwracane firmie. Nic nie przepada.
                </div>
            </div>

            <div>
                <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 24px;">
                    <span style="font-size: 20px;">⏳</span>
                    <h3 class="serif" style="font-size: 18px; font-weight: 700;">Harmonogram Wdrożenia</h3>
                </div>
                <div style="space-y: 12px;">
                    <div class="step-item">
                        <span class="step-label">Etap 1</span>
                        <span>Przygotowanie dokumentacji</span>
                    </div>
                    <div class="step-item active">
                        <span class="step-label">Etap 2</span>
                        <span style="font-weight: 600;">Podpisanie umowy i aneksy</span>
                    </div>
                    <div class="step-item">
                        <span class="step-label">Etap 3</span>
                        <span>Szkolenie i aktywacja platformy</span>
                    </div>
                    <div class="step-item" style="background-color: #f3f4f6; color: #0a192f; border-left: 8px solid #c5a059; padding-left: 12px; padding-right: 12px;">
                        <span class="step-label" style="font-weight: 900;">EFEKT</span>
                        <span style="font-weight: 900; font-style: italic;">Pierwsze oszczędności w cyklu płac</span>
                    </div>
                </div>
            </div>
        </div>

        <div style="margin-top: 96px; text-align: center; border-top: 1px solid #e2e8f0; padding-top: 64px;">
            <h2 class="serif" style="font-size: 36px; margin-bottom: 24px;">Czas na decyzję.</h2>
            <p style="color: #666; margin-bottom: 48px; font-size: 14px; max-width: 500px; margin-left: auto; margin-right: auto; line-height: 1.6;">
                Każdy miesiąc bez <strong>Eliton Benefits System™</strong> to realna strata finansowa Twojej firmy. Dokumenty są przygotowane. Pozostaje tylko podpis.
            </p>
            
            <div class="cta-button">
                <div class="cta-button-blur"></div>
                <button class="cta-button-inner">
                    AKCEPTUJĘ OFERTĘ <span style="margin-left: 8px;">→</span>
                </button>
            </div>
        </div>
    </section>

    <!-- CONTACT FOOTER -->
    <footer class="page-contact-footer">
        <div style="display: flex; justify-content: space-between; align-items: flex-end; gap: 40px;">
            <div>
                <p style="font-size: 9px; color: #c5a059; text-transform: uppercase; font-weight: 900; margin-bottom: 12px; letter-spacing: 0.1em;">Opiekun Projektu</p>
                <h4 class="contact-footer-name">Agnieszka Cięciara</h4>
                <p class="contact-footer-title">Dyrektor ds. Wdrożeń i Relacji Biznesowych</p>
            </div>
            <div class="contact-info">
                <p style="color: #c5a059;">STRATTON PRIME</p>
                <p>TEL: +48 605 511 111</p>
                <p>EMAIL: agnieszka@stratton-prime.pl</p>
                <p class="contact-website">WWW.STRATTON-PRIME.PL</p>
            </div>
        </div>
    </footer>
</div>
`;
