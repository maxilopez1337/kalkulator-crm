/* eslint-disable @typescript-eslint/no-explicit-any */
import { Firma } from '../../../entities/company/model';
import { LOGO_OFERTA_B64 } from '../../offerPdfV3/pages/logoOfertaB64';

const fmt = (v: number) =>
  new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 0 }).format(Math.round(v));

/**
 * V5 · STRONA 00 — OKŁADKA
 * Negacz: Personalizowana strona tytułowa z kontekstem biznesowym,
 * tytułem problemowym (nie "Oferta 123"), hook liczby oszczędności.
 */
export const generateV5Cover = (firma: Firma, totals: any, date: string, _sector: string): string => {
  const savings12 = (totals?.savingsPlus || 0) * 12;
  const ref = `SP5/${new Date().getFullYear()}/${String(new Date().getMonth() + 1).padStart(2, '0')}/${(firma?.nip || '').slice(-4) || '0001'}`;
  const n = totals?.count || 0;

  return `
<div class="page" style="display:flex;flex-direction:column;overflow:hidden;background:#F8F7F4">

  <!-- lewy złoty pasek -->
  <div style="position:absolute;top:0;left:0;width:3px;height:100%;background:var(--sp-gold);opacity:.75;z-index:3"></div>

  <!-- logo tło prawa strona -->
  <img src="${LOGO_OFERTA_B64}" style="position:absolute;top:0;right:0;height:100%;width:auto;object-fit:contain;object-position:right center;z-index:1;opacity:.08;pointer-events:none" />

  <!-- top bar -->
  <div style="padding:18mm 22mm 0;display:flex;justify-content:space-between;align-items:center;flex-shrink:0;position:relative;z-index:2">
    <div style="display:flex;align-items:center;gap:8px">
      <div style="width:5px;height:5px;background:var(--sp-gold)"></div>
      <span style="font-size:7px;font-weight:800;letter-spacing:.32em;text-transform:uppercase;color:rgba(10,17,40,.55)">OWU / UMOWA WDROŻENIOWA</span>
    </div>
    <span style="font-size:7px;letter-spacing:.22em;text-transform:uppercase;color:rgba(198,161,91,.65);font-weight:600">DOKUMENT POUFNY · V5 PREMIUM</span>
  </div>

  <!-- centrum — główna treść -->
  <div style="flex:1;display:flex;flex-direction:column;justify-content:center;padding:0 22mm;position:relative;z-index:2">

    <!-- meta tagline -->
    <div style="margin-bottom:44px">
      <div style="font-size:8.5px;font-weight:700;letter-spacing:.26em;text-transform:uppercase;color:rgba(198,161,91,.8);margin-bottom:18px;display:flex;align-items:center;gap:10px">
        <div style="width:24px;height:1px;background:var(--sp-gold);opacity:.8"></div>
        Ogólne Warunki Umowy / Projekt Opłacalności
      </div>

      <!-- tytuł problemowy — Negacz style -->
      <div style="font-family:var(--font-serif);font-size:36px;font-weight:400;color:#0D1F3C;line-height:1.2;letter-spacing:-.01em;max-width:460px;margin-bottom:6px">
        Eliton Prime™: Optymalizacja <br>kosztów zatrudnienia
      </div>
      <div style="font-family:var(--font-serif);font-size:36px;font-weight:400;font-style:italic;color:var(--sp-gold);line-height:1.2;letter-spacing:-.01em;margin-bottom:24px">
        Pełna przejrzystość wdrożenia.
      </div>
      <p style="font-size:11.5px;color:rgba(10,17,40,.5);line-height:1.8;max-width:440px;margin:0">
        Na podstawie Twojej listy płac zidentyfikowaliśmy <strong style="color:rgba(10,17,40,.75)">${n} pracowników</strong> kwalifikujących się do strukturalnej redukcji obciążeń ZUS. Ten dokument to formalny projekt oszczędności oraz warunki przeprowadzenia wdrożenia (OWU).
      </p>
    </div>

    <!-- separator -->
    <div style="height:1px;background:rgba(10,17,40,.1);max-width:420px;margin-bottom:28px"></div>

    <!-- firma -->
    <div style="margin-bottom:24px">
      <div style="font-size:7px;font-weight:700;letter-spacing:.22em;text-transform:uppercase;color:rgba(198,161,91,.7);margin-bottom:10px">Przygotowano dla</div>
      <div style="font-family:var(--font-serif);font-size:26px;font-weight:700;color:#0D1F3C;line-height:1.2;max-width:500px">${firma?.nazwa || 'Nazwa Firmy'}</div>
      <div style="font-size:10px;color:rgba(10,17,40,.4);margin-top:5px;letter-spacing:.03em">NIP ${firma?.nip || '—'}</div>
    </div>

    <!-- HOOK blok — oszczędność -->
    <div style="max-width:500px;background:#0D1F3C;border-top:3px solid #C6A15B;position:relative;overflow:hidden">
      <div style="position:absolute;top:0;right:0;width:220px;height:100%;background:radial-gradient(ellipse 80% 120% at 110% 50%,rgba(198,161,91,.1),transparent);pointer-events:none"></div>
      <div style="padding:20px 26px 16px;display:flex;align-items:flex-end;gap:18px;position:relative;z-index:1">
        <div style="flex:1">
          <div style="font-size:7.5px;font-weight:700;letter-spacing:.22em;text-transform:uppercase;color:rgba(198,161,91,.95);margin-bottom:6px">Oszczędność na ZUS — Twoja firma</div>
          <div style="display:flex;align-items:baseline;gap:6px">
            <div style="font-family:var(--font-serif);font-size:46px;font-weight:700;color:#C6A15B;line-height:1;letter-spacing:-.02em">${fmt(totals?.savingsPlus || 0)}</div>
            <div style="font-size:16px;font-weight:300;color:rgba(198,161,91,.88);padding-bottom:4px">zł / mies.</div>
          </div>
          <div style="font-size:9.5px;color:rgba(255,255,255,.5);margin-top:4px">= <strong style="color:rgba(255,255,255,.75)">${fmt(savings12)} zł rocznie</strong> · wyliczone z Twojej listy płac</div>
        </div>
        <div style="flex-shrink:0;border-left:1px solid rgba(198,161,91,.15);padding-left:18px;display:flex;flex-direction:column;gap:5px;justify-content:center;align-items:center">
          <div style="text-align:center">
            <div style="font-size:7.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:rgba(255,255,255,.5);margin-bottom:2px">Teraz</div>
            <div style="font-size:14px;font-weight:600;color:rgba(255,255,255,.75)">${fmt(totals?.currentCost || 0)} zł</div>
          </div>
          <div style="color:rgba(198,161,91,.45);font-size:12px">↓</div>
          <div style="text-align:center">
            <div style="font-size:7.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:rgba(16,185,129,.7);margin-bottom:2px">Po wdrożeniu</div>
            <div style="font-size:14px;font-weight:700;color:#5DBF8A">${fmt(totals?.plusCost || 0)} zł</div>
          </div>
        </div>
      </div>
    </div>

  </div>

  <!-- dolna belka -->
  <div style="flex-shrink:0;position:relative;z-index:2;padding-bottom:18mm">
    <div style="height:1px;margin:0 22mm;background:linear-gradient(90deg,var(--sp-gold),rgba(198,161,91,.15) 30%,transparent 100%)"></div>
    <div style="padding:4mm 22mm 0;display:flex;justify-content:space-between;align-items:flex-start">
      <div style="display:flex;flex-direction:column;gap:3px">
        <div style="font-size:6px;text-transform:uppercase;letter-spacing:.2em;color:rgba(198,161,91,.55);margin-bottom:4px">Data dokumentu</div>
        <div style="font-size:11px;font-weight:300;color:rgba(10,17,40,.65);letter-spacing:.04em">${date}</div>
      </div>
      <div style="display:flex;flex-direction:column;align-items:center;gap:4px">
        <div style="display:flex;align-items:center;gap:6px">
          <div style="width:16px;height:1px;background:rgba(198,161,91,.3)"></div>
          <div style="width:4px;height:4px;background:var(--sp-gold);opacity:.65"></div>
          <div style="width:16px;height:1px;background:rgba(198,161,91,.3)"></div>
        </div>
        <div style="font-size:6.5px;font-weight:700;letter-spacing:.28em;text-transform:uppercase;color:rgba(10,17,40,.35)">STRATTON PRIME</div>
        <div style="font-size:6px;letter-spacing:.12em;color:rgba(198,161,91,.4);font-family:var(--font-mono)">${ref}</div>
      </div>
      <div style="text-align:right">
        <div style="font-size:6px;text-transform:uppercase;letter-spacing:.2em;color:rgba(198,161,91,.55);margin-bottom:4px">Ważna do</div>
        <div style="font-size:11px;font-weight:600;color:#DC2626;letter-spacing:.04em">${totals?.offerDeadline || '—'}</div>
      </div>
    </div>
  </div>

</div>`;
};
