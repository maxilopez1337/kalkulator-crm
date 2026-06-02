/* eslint-disable */
/**
 * V8 · Strona 6/8 — DECYZJA · Oferta Końcowa
 *
 * Metodologia Negacza — Faza 6: Warianty cenowe i opcje współpracy
 * + Faza 7: Dalsze kroki i harmonogram (Next Steps)
 *
 * Struktura strony:
 *  1. Pomost narracyjny — kontekst po diagnozie
 *  2. Tabela 3 wariantów (Standard / Prime★ / Elite) — per Negacz: 2-3 opcje = decyzja "którą", nie "czy"
 *  3. Koszt zwłoki — urgency bez sztucznej presji
 *  4. Dalsze kroki (3 akcje) + blok kontaktowy z deadlinem
 */

import { Firma } from '../../../entities/company/model';
import { generateHeaderV5, generateFooterV5 } from '../../offerPdfV5/components';

 
export const generatePage06V8 = (firma: Firma, totals: any, date: string, _sector: string): string => {
  const fmt = (v: number) =>
    new Intl.NumberFormat('pl-PL', { style: 'currency', currency: 'PLN', maximumFractionDigits: 0 }).format(v);
  const fmtK = (v: number) =>
    new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 0 }).format(Math.round(v));

  const opiekunNazwa    = firma.opiekunNazwa   || 'Michał Zawadzki';
  const opiekunEmail    = firma.opiekunEmail   || 'm.zawadzki@stratton-prime.pl';
  const opiekunTelefon  = firma.opiekunTelefon || '+48 730 268 668';

  const sPrime: number     = totals.savingsPrime     ?? 0;
  const sStandard: number = totals.savingsStandard ?? Math.round(sPrime * 0.80);
  // Elite: Prime + dedykowany AM + opinia prawna — szacunek bez własnego pola w totals
  const sElite: number    = Math.round(sPrime * 1.03);

  return `
<div class="page">

  ${generateHeaderV5('Wybierz Wariant i Zacznij Oszczędzać', 5, 6, 8, date)}

  <!-- ── MOST NARRACYJNY (Negacz: "oferta = podsumowanie diagnozy + koncepcja + cena") ── -->
  <div style="padding:18px 48px 14px;flex-shrink:0">
    <p style="font-size:12.5px;color:var(--sp-text);line-height:1.8;
              border-left:3px solid var(--sp-gold);padding-left:14px;margin:0">
      Na podstawie analizy listy płac <strong>${firma.nazwa}</strong>
      przygotowaliśmy trzy warianty współpracy. Każdy rozwiązuje ten sam problem —
      różni się zakresem ochrony i szybkością wdrożenia.
      Zamiast pytać <em>„czy warto?"</em> — wybierz, <em>co pasuje Ci najbardziej</em>.
    </p>
  </div>

  <!-- ══════════════════════════════════════════════════════════
       TABELA 3 WARIANTÓW — Negacz: 2–3 opcje przenoszą decyzję
       z "czy kupić" na "którą wybrać"
  ══════════════════════════════════════════════════════════ -->
  <div style="padding:0 48px;flex:1;display:flex;flex-direction:column;gap:10px;overflow:hidden">

    <div style="display:grid;grid-template-columns:1fr 1.12fr 1fr;gap:8px">

      <!-- ── STANDARD ── -->
      <div style="border:1.5px solid var(--border);border-radius:3px;display:flex;flex-direction:column;overflow:hidden">
        <div style="background:var(--sp-gray);padding:14px 18px 12px">
          <div style="font-size:7.5px;font-weight:800;letter-spacing:.28em;text-transform:uppercase;
                      color:var(--sp-text-muted);margin-bottom:5px">Wariant</div>
          <div style="font-size:18px;font-weight:700;color:var(--sp-navy);letter-spacing:-.01em">
            Eliton Prime™
          </div>
          <div style="font-size:8.5px;color:var(--sp-text-muted);margin-top:3px">Solid Protection</div>
        </div>
        <div style="padding:12px 18px;flex:1;display:flex;flex-direction:column;gap:8px">
          <div style="text-align:center;padding:8px 0;border-bottom:1px solid var(--border)">
            <div style="font-size:8px;color:var(--sp-text-muted);text-transform:uppercase;
                        letter-spacing:.08em;margin-bottom:2px">Oszczędności / mies.</div>
            <div style="font-family:var(--font-serif);font-size:26px;font-weight:700;
                        color:var(--sp-navy);line-height:1">${fmtK(sStandard)}</div>
            <div style="font-size:8.5px;color:var(--sp-text-muted)">zł netto</div>
          </div>
          <div style="font-size:9.5px;color:var(--sp-text);line-height:1.7;flex:1">
            <div>✓ Opłata serwisowa EBS: 28–31%</div>
            <div>✓ Wdrożenie: do 30 dni</div>
            <div>✓ Dokumentacja ZUS w pakiecie</div>
            <div>✓ Szkolenie kadr (1 dzień)</div>
            <div>✓ Pełna asekuracja prawna</div>
            <div style="color:var(--sp-text-muted)">— Polisa D&amp;O Leadenhall</div>
            <div style="color:var(--sp-text-muted)">— Bonus 2% dla kadr</div>
            <div style="color:var(--sp-text-muted)">— +4% świadczeń gratis</div>
          </div>
          <div style="font-size:8.5px;color:var(--sp-text-muted);
                      border-top:1px solid var(--border);padding-top:8px">
            Dostępny bezterminowo
          </div>
        </div>
      </div>

      <!-- ── Prime ★ REKOMENDOWANY ── -->
      <div style="border:2px solid var(--sp-gold);border-radius:3px;display:flex;
                  flex-direction:column;overflow:hidden;
                  box-shadow:0 6px 28px rgba(198,161,91,.20)">
        <div style="background:var(--sp-navy);padding:14px 18px 12px;position:relative">
          <div style="position:absolute;top:-1px;right:14px;
                      background:var(--sp-gold);color:var(--sp-navy);
                      font-size:7px;font-weight:900;letter-spacing:.18em;
                      padding:3px 10px;text-transform:uppercase;border-radius:0 0 3px 3px">
            ★ REKOMENDOWANY
          </div>
          <div style="font-size:7.5px;font-weight:800;letter-spacing:.28em;text-transform:uppercase;
                      color:rgba(255,255,255,.38);margin-bottom:5px;margin-top:6px">Wariant</div>
          <div style="font-size:18px;font-weight:700;color:var(--sp-gold-light);letter-spacing:-.01em">
            Eliton Prime™
          </div>
          <div style="font-size:8.5px;color:rgba(255,255,255,.38);margin-top:3px">Full Armour</div>
        </div>
        <div style="padding:12px 18px;flex:1;display:flex;flex-direction:column;gap:8px;background:#FFFDF6">
          <div style="text-align:center;padding:8px 0;border-bottom:1px solid rgba(198,161,91,.22)">
            <div style="font-size:8px;color:var(--sp-text-muted);text-transform:uppercase;
                        letter-spacing:.08em;margin-bottom:2px">Oszczędności / mies.</div>
            <div style="font-family:var(--font-serif);font-size:30px;font-weight:700;
                        color:var(--sp-navy);line-height:1">${fmtK(sPrime)}</div>
            <div style="font-size:8.5px;color:var(--sp-gold);font-weight:600">zł · najlepsza stawka</div>
          </div>
          <div style="font-size:9.5px;color:var(--sp-text);line-height:1.7;flex:1">
            <div style="font-weight:700">✓ Opłata serwisowa EBS: ${totals.prowizjaProc ?? '—'}%</div>
            <div style="font-weight:700">✓ Wdrożenie priorytetowe: 14 dni</div>
            <div>✓ Dokumentacja ZUS w pakiecie</div>
            <div>✓ Szkolenie kadr (1 dzień)</div>
            <div>✓ Pełna asekuracja prawna</div>
            <div style="font-weight:700">✓ Polisa D&amp;O Leadenhall (do 30 mln zł)</div>
            <div style="font-weight:700">✓ Bonus 2% dla kadr — finansuje Stratton Prime</div>
            <div style="font-weight:700">✓ +4% świadczeń gratis dla pracowników</div>
          </div>
          <div style="font-size:8.5px;color:#DC2626;font-weight:700;
                      border-top:1px solid rgba(198,161,91,.22);padding-top:8px">
            ⏱ Dostępny przez 14 dni · do ${totals.offerDeadline ?? '—'}
          </div>
        </div>
      </div>

      <!-- ── ELITE ── -->
      <div style="border:1.5px solid #2d2d4a;border-radius:3px;display:flex;
                  flex-direction:column;overflow:hidden">
        <div style="background:#1a1a2e;padding:14px 18px 12px">
          <div style="font-size:7.5px;font-weight:800;letter-spacing:.28em;text-transform:uppercase;
                      color:rgba(255,255,255,.30);margin-bottom:5px">Wariant</div>
          <div style="font-size:18px;font-weight:700;color:rgba(255,255,255,.88);letter-spacing:-.01em">
            Eliton Prime™ ELITE
          </div>
          <div style="font-size:8.5px;color:rgba(255,255,255,.30);margin-top:3px">Corporate Shield</div>
        </div>
        <div style="padding:12px 18px;flex:1;display:flex;flex-direction:column;gap:8px">
          <div style="text-align:center;padding:8px 0;border-bottom:1px solid var(--border)">
            <div style="font-size:8px;color:var(--sp-text-muted);text-transform:uppercase;
                        letter-spacing:.08em;margin-bottom:2px">Oszczędności / mies.</div>
            <div style="font-family:var(--font-serif);font-size:26px;font-weight:700;
                        color:var(--sp-navy);line-height:1">${fmtK(sElite)}</div>
            <div style="font-size:8.5px;color:var(--sp-text-muted)">zł est.</div>
          </div>
          <div style="font-size:9.5px;color:var(--sp-text);line-height:1.7;flex:1">
            <div>✓ Wszystko z Wariantu Prime</div>
            <div>✓ Dedykowany Account Manager</div>
            <div>✓ Kwartalny raport oszczędności</div>
            <div>✓ Priorytet przy kontrolach ZUS/PIP</div>
            <div>✓ Opinia Kancelarii Żuk Pośpiech</div>
            <div>✓ Zarząd chroniony kompleksowo</div>
            <div>✓ SLA: odpowiedź w 4h robocze</div>
          </div>
          <div style="font-size:8.5px;color:var(--sp-text-muted);
                      border-top:1px solid var(--border);padding-top:8px">
            Wycena indywidualna · biuro@stratton-prime.pl
          </div>
        </div>
      </div>

    </div>

    <!-- ══════════════════════════════════════════════════════════
         KOSZT ZWŁOKI — Negacz: "ile kosztuje Cię każdy miesiąc bez decyzji"
    ══════════════════════════════════════════════════════════ -->
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:1px;background:var(--border)">
      <div style="background:#fff8f8;padding:9px 14px;text-align:center">
        <div style="font-size:7.5px;color:var(--sp-text-muted);text-transform:uppercase;
                    letter-spacing:.1em;margin-bottom:3px">1 miesiąc zwłoki</div>
        <div style="font-size:17px;font-weight:700;color:#DC2626;
                    font-family:var(--font-serif)">−${fmtK(sPrime)} zł</div>
      </div>
      <div style="background:#fff3f3;padding:9px 14px;text-align:center">
        <div style="font-size:7.5px;color:var(--sp-text-muted);text-transform:uppercase;
                    letter-spacing:.1em;margin-bottom:3px">3 miesiące zwłoki</div>
        <div style="font-size:17px;font-weight:700;color:#DC2626;
                    font-family:var(--font-serif)">−${fmtK(sPrime * 3)} zł</div>
      </div>
      <div style="background:#ffeeee;padding:9px 14px;text-align:center">
        <div style="font-size:7.5px;color:var(--sp-text-muted);text-transform:uppercase;
                    letter-spacing:.1em;margin-bottom:3px">6 miesięcy zwłoki</div>
        <div style="font-size:17px;font-weight:700;color:#DC2626;
                    font-family:var(--font-serif)">−${fmtK(sPrime * 6)} zł</div>
      </div>
      <div style="background:#fee2e2;padding:9px 14px;text-align:center;border-left:2px solid #DC2626">
        <div style="font-size:7.5px;color:var(--sp-text-muted);text-transform:uppercase;
                    letter-spacing:.1em;margin-bottom:3px">12 miesięcy zwłoki</div>
        <div style="font-size:19px;font-weight:700;color:#DC2626;
                    font-family:var(--font-serif)">−${fmtK(sPrime * 12)} zł</div>
      </div>
    </div>

    <!-- ══════════════════════════════════════════════════════════
         DALSZE KROKI + KONTAKT (Negacz Faza 7: harmonogram i next steps)
    ══════════════════════════════════════════════════════════ -->
    <div style="display:grid;grid-template-columns:1fr auto;gap:12px;align-items:stretch">

      <!-- 3 kroki -->
      <div style="background:var(--sp-navy);padding:16px 22px;
                  display:flex;flex-direction:column;justify-content:center;gap:9px">
        <div style="font-size:7.5px;font-weight:800;letter-spacing:.24em;text-transform:uppercase;
                    color:var(--sp-gold);margin-bottom:2px">
          Trzy kroki do pierwszych oszczędności
        </div>
        <div style="display:flex;align-items:center;gap:12px">
          <div style="width:28px;height:28px;border-radius:50%;background:var(--sp-gold);
                      color:var(--sp-navy);font-size:11px;font-weight:900;
                      display:flex;align-items:center;justify-content:center;flex-shrink:0">1</div>
          <div style="font-size:11px;color:rgba(255,255,255,.78)">
            Wyślij e-mail z potwierdzeniem wybranego wariantu
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:12px">
          <div style="width:28px;height:28px;border-radius:50%;
                      background:rgba(198,161,91,.22);
                      color:var(--sp-gold-light);font-size:11px;font-weight:900;
                      display:flex;align-items:center;justify-content:center;flex-shrink:0">2</div>
          <div style="font-size:11px;color:rgba(255,255,255,.78)">
            Podpisz umowę elektronicznie przez Autenti <span style="color:rgba(255,255,255,.42)">(~5 min)</span>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:12px">
          <div style="width:28px;height:28px;border-radius:50%;
                      background:rgba(16,185,129,.18);
                      color:var(--success);font-size:11px;font-weight:900;
                      display:flex;align-items:center;justify-content:center;flex-shrink:0">3</div>
          <div style="font-size:11px;color:rgba(255,255,255,.78)">
            Wdrożenie —
            <strong style="color:var(--success)">
              pierwsze oszczędności ${fmt(sPrime)} / mies. w 14 dni
            </strong>
          </div>
        </div>
      </div>

      <!-- Kontakt + deadline -->
      <div style="border:1.5px solid var(--sp-gold);padding:14px 20px;
                  display:flex;flex-direction:column;justify-content:space-between;
                  min-width:196px">
        <div>
          <div style="font-size:7.5px;font-weight:800;letter-spacing:.22em;text-transform:uppercase;
                      color:var(--sp-gold);margin-bottom:8px">Twój opiekun</div>
          <div style="font-size:13px;font-weight:700;color:var(--sp-navy);margin-bottom:2px">
            ${opiekunNazwa}
          </div>
          <div style="font-size:9.5px;color:var(--sp-text-muted);margin-bottom:2px">
            ${opiekunEmail}
          </div>
          <div style="font-size:10.5px;font-weight:600;color:var(--sp-navy)">
            ${opiekunTelefon}
          </div>
        </div>
        <div style="border-top:1px solid var(--border);padding-top:10px;margin-top:10px">
          <div style="font-size:7.5px;font-weight:800;letter-spacing:.15em;
                      text-transform:uppercase;color:#DC2626;margin-bottom:3px">
            oferta Prime ważna do
          </div>
          <div style="font-size:22px;font-weight:700;color:#DC2626;
                      font-family:var(--font-serif);letter-spacing:.01em;line-height:1.1">
            ${totals.offerDeadline ?? '—'}
          </div>
          <div style="font-size:8px;color:var(--sp-text-muted);margin-top:2px">
            14 dni od daty kalkulacji
          </div>
        </div>
      </div>

    </div>

  </div>

  ${generateFooterV5()}
</div>
`;
};
