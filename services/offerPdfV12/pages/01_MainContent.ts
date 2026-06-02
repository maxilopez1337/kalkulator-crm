import { Firma } from '../../../entities/company/model';

export const generatePage01V12 = (_firma: Firma, _totals: any, _date: string): string => `
<div class="page">
    <section class="page-section">
        <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 32px;">
            <div>
                <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 32px;">
                    <span style="font-size: 20px;">🥇</span>
                    <h3 class="serif" style="font-size: 20px; font-weight: 700;">Co zawiera wdrożenie Eliton?</h3>
                </div>
                <div style="space-y: 16px;">
                    <div class="list-item">
                        <span class="list-item-check">✓</span>
                        <span class="list-item-text"><strong>Pełna dokumentacja:</strong> Regulamin wynagradzania, Aneksy do umów, tabele stanowisk i siatki płac.</span>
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
                        <span class="list-item-text"><strong>Polisa D&O:</strong> Ochrona osobista Zarządu do kwoty 1 000 000 zł.</span>
                    </div>
                    <div class="list-item">
                        <span class="list-item-check">✓</span>
                        <span class="list-item-text"><strong>Opieka post-wdrożeniowa:</strong> Dedykowany opiekun i comiesięczny audyt.</span>
                    </div>
                </div>
                
                <div style="margin-top: 48px; padding-top: 24px; border-top: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center; padding-left: 24px; padding-right: 24px; padding-top: 24px; padding-bottom: 24px; background-color: #f9fafb; border-radius: 4px; border: 1px solid #e0e7ff;">
                    <div>
                        <span style="font-weight: 700; color: #0a192f;">Prowizja za zarządzanie systemem</span>
                        <p style="font-size: 10px; color: #666; text-transform: uppercase; font-weight: 700; margin-top: 4px;">Netto / Pracownik / Miesiąc</p>
                    </div>
                    <div style="text-align: right;">
                        <span style="font-size: 28px; font-weight: 900; color: #0a192f; text-transform: uppercase;">362,00 zł</span>
                    </div>
                </div>
            </div>

            <!-- ROI -->
            <div class="roi-box">
                <h4 style="color: #c5a059; font-size: 11px; font-weight: 700; margin-bottom: 32px; text-transform: uppercase; letter-spacing: 0.05em; text-align: center;">Analiza ROI (I rok)</h4>
                <div class="roi-item">
                    <p style="font-size: 9px; text-transform: uppercase; color: #999; margin-bottom: 4px;">Oszczędność Twojej firmy</p>
                    <p style="font-size: 20px; font-weight: 900;">6 204,00 zł</p>
                </div>
                <div class="roi-divider"></div>
                <div class="roi-item">
                    <p style="font-size: 9px; text-transform: uppercase; color: #999; margin-bottom: 4px;">Inwestycja (Prowizja roczna)</p>
                    <p style="font-size: 20px; font-weight: 900;">4 344,00 zł</p>
                </div>
                <div class="roi-result">
                    <p style="font-size: 10px; font-weight: 900; text-transform: uppercase; margin-bottom: 4px;">Czysty Zysk na 1 osobie</p>
                    <p style="font-size: 28px; font-weight: 900;">+ 1 860 zł</p>
                </div>
            </div>
        </div>

        <div style="margin-top: 80px;">
            <h3 class="serif" style="font-size: 18px; margin-bottom: 40px; display: flex; align-items: center; justify-content: center; gap: 8px; border-bottom: 1px solid #e2e8f0; padding-bottom: 16px;">
                <span style="font-size: 20px;">🛡️</span> Bezpieczeństwo — fundament naszej współpracy
            </h3>
            <div class="security-cards">
                <div class="security-card">
                    <h5>Podstawa Prawna</h5>
                    <p style="color: #4b5563;">Model oparty na art. 21 ust. 1 pkt 67 ustawy o PIT oraz §2 ust. 1 pkt 26 Rozp. MPiPS z 1998 r. Sprawdzony w setkach kontroli.</p>
                </div>
                <div class="security-card">
                    <h5>Opinia Doradcy</h5>
                    <p style="color: #4b5563;">Posiadamy pozytywną opinię niezależnej Kancelarii Doradztwa Podatkowego potwierdzającą zgodność z przepisami.</p>
                </div>
                <div class="security-card">
                    <h5>Gwarancja Zarządu</h5>
                    <p style="color: #4b5563;">Umowa przewiduje pełne wsparcie prawne i reprezentację przed organami w przypadku pytań.</p>
                </div>
            </div>
        </div>
    </section>

    <footer class="page-footer">
        <span>Stratton Prime | Architekci Wartości Biznesowej</span>
        <span>Strona 02</span>
    </footer>
</div>
`;
