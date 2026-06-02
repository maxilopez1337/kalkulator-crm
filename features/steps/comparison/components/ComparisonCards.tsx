import React from 'react';
import { Check, Settings } from '../../../../shared/icons/Icons';
import { formatPLN } from '../../../../shared/utils/formatters';
import { animations } from '../../../../shared/config/theme';

interface ComparisonCardsProps {
    activeCard: 'STANDARD' | 'PRIME';
    customStandardRate: number;
    customPrimeRate: number;
    profitStandardCalc: number;
    profitPrimeCalc: number;
    raiseAmountDisplay: number;
    isCustomStandard: boolean;
    isCustomPrime: boolean;
    isLegalizacja: boolean;
    onSelectStandard: () => void;
    onSelectPrime: () => void;
    onChangeStandardRate: (val: number) => void;
    onChangePrimeRate: (val: number) => void;
    onToggleLegalizacja: () => void;
}

export const ComparisonCards: React.FC<ComparisonCardsProps> = ({
    activeCard,
    customPrimeRate,
    profitPrimeCalc,
    isCustomPrime,
    isLegalizacja,
    onSelectPrime,
    onChangePrimeRate,
    onToggleLegalizacja,
}) => {
    return (
        <div className="grid grid-cols-1 gap-6 items-stretch">

            {/* PRIME CARD — horizontal split layout */}
            <div
                onClick={onSelectPrime}
                className={`relative rounded-md border cursor-pointer transition-all ${animations.standard} overflow-hidden
                    ${activeCard === 'PRIME'
                        ? 'bg-gradient-to-b from-white to-[#FFF9E5] border-amber-400 ring-4 ring-amber-400/20 shadow-2xl'
                        : 'bg-white border-[#edebe9] hover:border-amber-200 shadow-[0_1.6px_3.6px_0_rgba(0,0,0,0.13),0_0.3px_0.9px_0_rgba(0,0,0,0.11)] opacity-80 hover:opacity-100'
                    }`}
            >
                {/* Górny pasek akcentu */}
                <div className={`h-1 w-full ${activeCard === 'PRIME' ? 'bg-gradient-to-r from-amber-400 to-orange-400' : 'bg-[#edebe9]'}`} />

                {/* Decorative glow */}
                {activeCard === 'PRIME' && (
                    <div className="absolute -top-20 -right-20 w-64 h-64 bg-amber-200/20 blur-[60px] rounded-full pointer-events-none" />
                )}

                <div className="flex flex-col md:flex-row relative z-10">

                    {/* ── LEWA: tytuł + korzyści ── */}
                    <div className="flex-1 p-6 flex flex-col gap-5">
                        <div>
                            <div className="text-[10px] font-bold uppercase tracking-widest text-amber-400 mb-1">Model optymalny</div>
                            <h3 className="text-2xl font-extrabold text-[#201f1e]">Eliton Prime™</h3>
                        </div>

                        <div>
                            <p className="text-[11px] font-bold text-[#a19f9d] uppercase tracking-wide mb-3">Korzyści dla firmy</p>
                            <ul className="space-y-2.5 text-sm text-[#323130]">
                                <li className="flex gap-2.5 items-start">
                                    <div className="mt-0.5 p-0.5 rounded-full bg-amber-100 text-amber-600 shrink-0"><Check className="w-3 h-3" /></div>
                                    <span>Opłata serwisowa EBS: <strong>{customPrimeRate}%</strong></span>
                                </li>
                                <li className="flex gap-2.5 items-start">
                                    <div className="mt-0.5 p-0.5 rounded-full bg-amber-100 text-amber-600 shrink-0"><Check className="w-3 h-3" /></div>
                                    <span>Stabilność zespołu i niższa rotacja</span>
                                </li>
                                {!isLegalizacja && (
                                    <li className="flex gap-2.5 items-start">
                                        <div className="mt-0.5 p-0.5 rounded-full bg-amber-100 text-amber-600 shrink-0"><Check className="w-3 h-3" /></div>
                                        <span>Bonus operacyjny dla działu Księgowo-Kadrowego (2%)</span>
                                    </li>
                                )}
                            </ul>
                        </div>
                    </div>

                    {/* ── PRAWA: stawka + zysk ── */}
                    <div
                        className="md:w-64 p-6 flex flex-col items-center justify-center gap-4 md:border-l border-t md:border-t-0 border-amber-100/60"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Input stawki */}
                        <div className="flex flex-col items-center">
                            <div className="relative">
                                <input
                                    type="number" min="0" max="100" step="0.1"
                                    value={customPrimeRate}
                                    onChange={(e) => onChangePrimeRate(Number(e.target.value))}
                                    className="text-5xl font-black text-amber-500 text-center w-32 bg-transparent outline-none border-b-2 border-transparent hover:border-amber-300 focus:border-amber-500 transition-all"
                                />
                                <span className="absolute top-2 -right-4 text-base font-bold text-amber-300 pointer-events-none">%</span>
                            </div>
                            {isLegalizacja ? (
                                <div className="flex items-center gap-1 text-[10px] font-bold text-red-700 bg-red-100/80 px-2 py-1 rounded mt-1.5 shadow-sm">
                                    Legalizacja gotówki
                                </div>
                            ) : isCustomPrime ? (
                                <div className="flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-100/80 px-2 py-1 rounded mt-1.5 shadow-sm">
                                    <Settings className="w-3 h-3" /> Oferta Indywidualna
                                </div>
                            ) : (
                                <div className="text-[10px] font-medium text-amber-400 mt-1 opacity-60">Standardowa stawka</div>
                            )}
                        </div>

                        {/* Checkbox legalizacja */}
                        <div
                            className="flex items-center gap-1.5 cursor-pointer select-none"
                            onClick={(e) => { e.stopPropagation(); onToggleLegalizacja(); }}
                        >
                            <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center transition-colors ${
                                isLegalizacja ? 'bg-red-500 border-red-500' : 'border-amber-300 bg-white'
                            }`}>
                                {isLegalizacja && <Check className="w-2.5 h-2.5 text-white" />}
                            </div>
                            <span className="text-[10px] text-amber-600 font-medium">Legalizacja gotówki (15%)</span>
                        </div>

                        {/* Separator */}
                        <div className="w-full h-px bg-amber-100/70" />

                        {/* Zysk netto */}
                        <div className="text-center">
                            <div className="text-[11px] text-[#a19f9d] mb-1 font-bold uppercase tracking-wide">Miesięczny zysk netto</div>
                            <div className={`text-3xl font-extrabold tracking-tight ${activeCard === 'PRIME' ? 'text-[#201f1e]' : 'text-[#605e5c]'}`}>
                                {formatPLN(profitPrimeCalc)}
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};
