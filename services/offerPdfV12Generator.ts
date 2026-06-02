/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Eliton Prime™ V12 — Generator oferty PDF
 * Elegancka, nowoczesna wersja z szarym tłem i złotymi akcentami
 * 3 strony: okładka + główna + kontakt
 */

import { ZapisanaKalkulacja } from '../entities/history/model';
import { printHtmlAsPdf } from '../shared/utils/printPdf';
import { getOfferPdfV12Styles } from './offerPdfV12/styles';
import {
  obliczWariantStandard,
  obliczWariantPodzial,
  calculateCommission,
} from '../features/tax-engine';
import {
  generateCoverV12,
  generatePage01V12,
  generatePage02V12,
} from './offerPdfV12/pages';

export const offerPdfV12Generator = {
  generateOfferPDF: (item: ZapisanaKalkulacja, _sector: string = 'MSP') => {
    const tempPracownicy = item.dane.pracownicy;
    const tempFirma      = item.dane.firma;
    const tempConfig     = item.dane.config;
    const tempProwizja   = item.dane.prowizjaProc || 26;

    const date = new Date().toLocaleDateString('pl-PL');
    const deadlineDate = new Date();
    deadlineDate.setDate(deadlineDate.getDate() + 14);
    const offerDeadline = deadlineDate.toLocaleDateString('pl-PL');

    /* ── per-employee calculations ── */
    const details = tempPracownicy.map((p: any) => {
      const currentModel    = obliczWariantStandard(p, tempFirma.stawkaWypadkowa, tempConfig);
      const nettoZasadnicza = p.nettoZasadnicza || p.nettoDocelowe * 0.8;
      const elitonBase      = obliczWariantPodzial(p, tempFirma.stawkaWypadkowa, nettoZasadnicza, tempConfig);
      const benefitNetto    = elitonBase.swiadczenie.netto;
      const adminBonus      = benefitNetto * 0.02;
      const raise           = benefitNetto * 0.04;
      return { currentModel, elitonBase, benefitNetto, adminBonus, raise };
    });

    /* ── aggregates ── */
    const sumaKosztCurrent    = details.reduce((a: number, w: any) => a + w.currentModel.kosztPracodawcy, 0);
    const sumaKosztElitonBase = details.reduce((a: number, w: any) => a + w.elitonBase.kosztPracodawcy, 0);
    const sumaNettoSwiadczen  = details.reduce((a: number, w: any) => a + w.benefitNetto, 0);
    const sumaAdminBonus      = details.reduce((a: number, w: any) => a + w.adminBonus, 0);
    const sumaRaise           = details.reduce((a: number, w: any) => a + w.raise, 0);

    const prowizja            = calculateCommission(sumaNettoSwiadczen, tempProwizja);

    const elitonPlusCost      = sumaKosztElitonBase + sumaAdminBonus + sumaRaise;
    const oszczednoscPlus     = sumaKosztCurrent - sumaKosztElitonBase - prowizja;
    const oszczednoscStandard = sumaKosztCurrent - sumaKosztElitonBase - prowizja;

    const sumaBrutto          = details.reduce((a: number, w: any) => a + w.currentModel.brutto, 0);
    const sumaZusPracodawcy   = sumaKosztCurrent - sumaBrutto;
    const sumaZasadnicza      = details.reduce((a: number, w: any) => a + w.elitonBase.zasadnicza.brutto, 0);
    const sumaSwiadczenieBrutto = details.reduce((a: number, w: any) => a + w.elitonBase.swiadczenie.brutto, 0);
    const sumaZusPracodawcyEliton = sumaKosztElitonBase - sumaZasadnicza - sumaSwiadczenieBrutto;
    const zusSaved            = sumaZusPracodawcy - sumaZusPracodawcyEliton;
    const sumaNetto           = details.reduce((a: number, w: any) => a + w.currentModel.netto, 0);
    const sumaNettoElitonPlus = sumaNetto + sumaRaise;
    const sumaNettoZasadnicze = details.reduce((a: number, w: any) => a + (w.elitonBase.zasadnicza.nettoGotowka || 0), 0);
    const sumaZusPracownika   = details.reduce((a: number, w: any) => a + w.currentModel.zusPracownik.suma + w.currentModel.zdrowotna, 0);
    const sumaZusPracownikaEliton = details.reduce((a: number, w: any) => a + w.elitonBase.zasadnicza.zusPracownik.suma + w.elitonBase.zasadnicza.zdrowotna, 0);

    const commRatePct = tempProwizja;
    const commissionMonthly = prowizja;

    const totals = {
      count: tempPracownicy.length,
      sumaZusPracodawcy,
      sumaBrutto,
      sumaZusPracodawcyEliton,
      sumaZasadnicza,
      sumaRaise,
      sumaAdminBonus,
      zusSaved,
      sumaZusPracownika,
      sumaZusPracownikaEliton,
      sumaNetto,
      sumaNettoElitonPlus,
      sumaNettoZasadnicze,
      currentCost: sumaKosztCurrent,
      elitonPlusCost,
      savingsPrime: oszczednoscPlus,
      savingsStandard: oszczednoscStandard,
      commission: prowizja,
      commissionMonthly,
      commissionPrime: prowizja,
      commRatePct,
      totalBenefit: sumaNettoSwiadczen,
      sumaSwiadczenieBrutto,
      offerDeadline,
      prowizjaProc: tempProwizja,
    };

    /* ── assemble pages ── */
    const pages = [
      generateCoverV12(tempFirma, totals, date),
      generatePage01V12(tempFirma, totals, date),
      generatePage02V12(tempFirma, totals, date),
    ];

    /* ── render full HTML document ── */
    const html = `<!DOCTYPE html>
<html lang="pl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${tempFirma?.nazwa || 'Oferta'} — Eliton Prime™ V12</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Playfair+Display:wght@700&display=swap" rel="stylesheet">
  <style>
    ${getOfferPdfV12Styles()}
  </style>
</head>
<body style="margin:0;padding:40px 0;background:#f3f4f6;">
  ${pages.join('\n')}
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html' });
    const url  = URL.createObjectURL(blob);
    const safeNazwa = (tempFirma?.nazwa || 'Eliton-Prime').replace(/[^a-z0-9\-_ ]/gi, '_').trim();
    void printHtmlAsPdf(html, url, `Oferta-V12-${safeNazwa}-Premium.pdf`).catch((error) => {
      console.error('PDF print failed for V12:', error);
    });
  },
};
