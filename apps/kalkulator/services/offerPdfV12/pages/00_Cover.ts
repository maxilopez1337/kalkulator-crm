import { Firma } from '../../../entities/company/model';

export const generateCoverV12 = (firma: Firma, totals: any, date: string): string => `
<div class="page">
    <header class="page-header">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 40px;">
            <div>
                <h1 style="font-size: 20px; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase;">
                    STRATTON <span style="color: #c5a059;">PRIME</span>
                </h1>
                <p style="font-size: 10px; letter-spacing: 0.03em; opacity: 0.7;">ARCHITEKCI WARTOŚCI BIZNESOWEJ</p>
            </div>
            <div style="text-align: right; font-size: 10px; opacity: 0.8; font-family: 'Courier New', monospace; text-transform: uppercase; letter-spacing: 0.02em; line-height: 1.8;">
                <p>DATA: ${date}</p>
                <p>OFERTA WAŻNA DO: ${totals.offerDeadline || date}</p>
                <p>PRZYGOTOWAŁA: Agnieszka Cięciara</p>
            </div>
        </div>
        
        <div style="margin-top: 32px;">
            <h2 class="serif" style="font-size: 48px; margin-bottom: 8px;">Eliton Benefits System™</h2>
            <p style="color: #c5a059; font-size: 12px; letter-spacing: 0.05em; text-transform: uppercase; font-weight: 600;">OFERTA KOŃCOWA PRZYGOTOWANA PO ANALIZIE LISTY PŁAC</p>
        </div>
    </header>

    <section class="page-section" style="text-align: center;">
        <h3 class="serif" style="font-size: 32px; margin-bottom: 24px;">Twoje liczby. Twoja decyzja.</h3>
        <p style="color: #4b5563; max-width: 600px; margin: 0 auto 40px; line-height: 1.6; font-size: 14px;">
            Przeanalizowaliśmy Twoją listę płac. Poniżej znajdziesz dokładne wyliczenia — ile kosztuje Cię obecny model, a ile zostaje w firmie po wdrożeniu <strong>Eliton Benefits System™</strong>. Nie ma tu miejsca na szacunki. Liczby są Twoje.
        </p>

        <div style="text-align: left; margin-bottom: 16px;">
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
                <span style="font-size: 18px;">📊</span>
                <h4 style="font-weight: 700; font-size: 16px;">Wynik analizy Twojej listy płac</h4>
            </div>
            <p style="font-size: 10px; color: #999; font-style: italic; text-transform: uppercase; letter-spacing: 0.02em;">(Kalkulacja dla ${totals.count} pracownik(ów) · średnie wynagrodzenie brutto: 6 850 zł)</p>
        </div>

        <div style="overflow-x: auto; margin-bottom: 40px;">
            <table>
                <thead>
                    <tr>
                        <th style="text-align: left;">Parametr</th>
                        <th>Obecny model</th>
                        <th style="color: #c5a059;">Wariant Eliton</th>
                        <th>Różnica (Oszczędność)</th>
                    </tr>
                </thead>
                <tbody>
                    <tr class="table-row-bold">
                        <td>Całkowity koszt pracodawcy</td>
                        <td style="text-align: center; color: #999;">8 253,00 zł</td>
                        <td style="text-align: center; font-size: 16px;">7 736,00 zł</td>
                        <td style="text-align: center; color: #c5a059; font-size: 16px;">-517,00 zł</td>
                    </tr>
                    <tr>
                        <td>ZUS Pracodawcy</td>
                        <td style="text-align: center;">1 403,00 zł</td>
                        <td style="text-align: center; font-weight: 700;">984,00 zł</td>
                        <td style="text-align: center; color: #c5a059; font-weight: 700;">-419,00 zł</td>
                    </tr>
                    <tr>
                        <td>Wynagrodzenie brutto</td>
                        <td style="text-align: center;">6 850,00 zł</td>
                        <td style="text-align: center; font-weight: 700;">4 806,00 zł</td>
                        <td style="text-align: center; color: #999;">—</td>
                    </tr>
                    <tr>
                        <td>Voucher EBS (wolny od ZUS i PIT)</td>
                        <td style="text-align: center; color: #999;">—</td>
                        <td style="text-align: center; font-weight: 700;">1 394,00 zł</td>
                        <td style="text-align: center; color: #999;">—</td>
                    </tr>
                    <tr class="table-row-bold" style="border-bottom: 2px solid #0a192f;">
                        <td>Wypłata netto dla pracownika</td>
                        <td style="text-align: center;">5 000,00 zł</td>
                        <td style="text-align: center;">5 056,00 zł</td>
                        <td style="text-align: center; color: #16a34a; font-weight: 700;">+56,00 zł</td>
                    </tr>
                </tbody>
            </table>
        </div>

        <div class="kpi-grid">
            <div class="kpi-card kpi-card.gold-top">
                <div class="kpi-label">Miesięcznie / pracownik</div>
                <div class="kpi-value">517,00 zł</div>
            </div>
            <div class="kpi-card dark kpi-card.gold-top">
                <div class="kpi-label">Rocznie / pracownik</div>
                <div class="kpi-value" style="color: #c5a059;">6 204,00 zł</div>
            </div>
            <div class="kpi-card kpi-card.gold-top">
                <div class="kpi-label">Redukcja kosztów</div>
                <div class="kpi-value">6,26%</div>
            </div>
            <div class="kpi-card kpi-card.gold-top">
                <div class="kpi-label">Wyższa netto</div>
                <div class="kpi-value" style="color: #16a34a;">+56,00 zł</div>
            </div>
        </div>

        <div style="background-color: #fffbeb; border: 1px solid #fcd34d; padding: 32px; border-radius: 4px; font-size: 18px; font-style: italic; font-family: 'Playfair Display', serif; color: #0a192f;">
            Każdy miesiąc zwłoki to <span style="color: #c5a059; font-weight: 900;">517,00 zł</span> na pracowniku, które oddajesz do ZUS bezpowrotnie.
        </div>
    </section>

    <footer class="page-footer">
        <span>Stratton Prime | Architekci Wartości Biznesowej</span>
        <span>Strona 01</span>
    </footer>
</div>
`;
