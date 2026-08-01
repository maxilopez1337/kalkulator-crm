import React, {
  createContext,
  useContext,
  useState,
  useMemo,
  useEffect,
  useRef,
  ReactNode,
} from 'react';
import { GlobalneWyniki, WynikPracownika } from '../entities/calculation/model';
import { useCompany } from './CompanyContext';
import { useEmployees } from './EmployeeContext';
import { obliczWariantStandard, obliczWariantPodzial } from '../features/tax-engine';

const WORKER_THRESHOLD = 50;

// Nowy interfejs dla stanu widoku porównania
export interface ComparisonState {
  activeCard: 'STANDARD' | 'PRIME';
  customStandardRate: number;
  customPrimeRate: number;
}

interface CalculationContextType {
  wyniki: GlobalneWyniki | null;
  isCalculating: boolean;
  prowizjaProc: number;
  setProwizjaProc: React.Dispatch<React.SetStateAction<number>>;

  // Nowe pola do trwałego stanu widoku
  comparisonState: ComparisonState;
  setComparisonState: React.Dispatch<React.SetStateAction<ComparisonState>>;
}

const CalculationContext = createContext<CalculationContextType | undefined>(undefined);

// Aggreguje per-pracownik wyniki w GlobalneWyniki (oddzielona, reużywalna)
function buildWyniki(
  szczegoly: WynikPracownika[],
  prowizjaProc: number,
  count: number
): GlobalneWyniki {
  const sumaKosztStandard = szczegoly.reduce((acc, w) => acc + w.standard.kosztPracodawcy, 0);
  const sumaKosztPodzial = szczegoly.reduce((acc, w) => acc + w.podzial.kosztPracodawcy, 0);
  const sumaBruttoSwiadczen = szczegoly.reduce((acc, w) => acc + w.podzial.swiadczenie.brutto, 0);
  const oszczednoscBrutto = sumaKosztStandard - sumaKosztPodzial;
  const prowizja = sumaBruttoSwiadczen * (prowizjaProc / 100);
  const oszczednoscNetto = oszczednoscBrutto - prowizja;

  return {
    szczegoly,
    podsumowanie: {
      sumaKosztStandard,
      sumaKosztPodzial,
      sumaBruttoSwiadczen,
      oszczednoscBrutto,
      prowizja,
      oszczednoscNetto,
      oszczednoscRoczna: oszczednoscNetto * 12,
      sredniaOszczednoscNaEtat: count > 0 ? oszczednoscNetto / count : 0,
    },
  };
}

export const CalculationProvider = ({ children }: { children?: ReactNode }) => {
  const { firma, config } = useCompany();
  const { pracownicy } = useEmployees();

  // ZMIANA: Domyślna prowizja globalna pochodzi z config (zgodnie z domyślną kartą PRIME)
  // To zapobiega nadpisaniu wartości inputa Prime wartością Standard przy synchronizacji.
  const [prowizjaProc, setProwizjaProc] = useState(config.prowizja.plus);

  // Inicjalizacja stanu UI z wartości config
  const [comparisonState, setComparisonState] = useState<ComparisonState>({
    activeCard: 'PRIME',
    customStandardRate: config.prowizja.standard,
    customPrimeRate: config.prowizja.plus,
  });

  // Synchronizacja stawek prowizji gdy config.prowizja zmienia się (np. przez ConfigModal)
  useEffect(() => {
    setComparisonState((prev) => {
      const newState = {
        ...prev,
        customStandardRate: config.prowizja.standard,
        customPrimeRate: config.prowizja.plus,
      };
      setProwizjaProc(
        prev.activeCard === 'PRIME' ? config.prowizja.plus : config.prowizja.standard
      );
      return newState;
    });
  }, [config.prowizja.standard, config.prowizja.plus]);

  // Główna logika obliczeniowa — synchroniczna (zawsze dostępna natychmiast)
  const syncWyniki = useMemo<GlobalneWyniki | null>(() => {
    if (pracownicy.length === 0) return null;

    const szczegoly = pracownicy.map((p) => {
      const standard = obliczWariantStandard(p, firma.stawkaWypadkowa, config);
      const podzial = obliczWariantPodzial(p, firma.stawkaWypadkowa, p.nettoZasadnicza, config);
      return {
        pracownik: p,
        standard,
        podzial,
        oszczednosc: standard.kosztPracodawcy - podzial.kosztPracodawcy,
      };
    });

    return buildWyniki(szczegoly, prowizjaProc, pracownicy.length);
  }, [pracownicy, firma, config, prowizjaProc]);

  // Asynchroniczna ścieżka (Web Worker) dla dużych zespołów (≥ WORKER_THRESHOLD)
  const [asyncWyniki, setAsyncWyniki] = useState<GlobalneWyniki | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const workerRef = useRef<Worker | null>(null);

  useEffect(() => {
    if (pracownicy.length < WORKER_THRESHOLD) {
      setAsyncWyniki(null);
      setIsCalculating(false);
      return;
    }

    setIsCalculating(true);

    // Terminate any in-flight worker before spawning a new one
    workerRef.current?.terminate();

    const worker = new Worker(
      new URL('../features/tax-engine/workers/calculationWorker', import.meta.url),
      { type: 'module' }
    );
    workerRef.current = worker;

    worker.onmessage = (e: MessageEvent<WynikPracownika[]>) => {
      const szczegoly = e.data;
      setAsyncWyniki(buildWyniki(szczegoly, prowizjaProc, szczegoly.length));
      setIsCalculating(false);
    };

    worker.postMessage({ pracownicy, stawkaWypadkowa: firma.stawkaWypadkowa, config });

    return () => {
      worker.terminate();
      workerRef.current = null;
    };
  }, [pracownicy, firma, config, prowizjaProc]);

  // Wybierz wynik: async (worker) gdy dostępny, sync jako natychmiastowy fallback
  const wyniki = pracownicy.length >= WORKER_THRESHOLD && asyncWyniki ? asyncWyniki : syncWyniki;

  return (
    <CalculationContext.Provider
      value={{
        wyniki,
        isCalculating,
        prowizjaProc,
        setProwizjaProc,
        comparisonState,
        setComparisonState,
      }}
    >
      {children}
    </CalculationContext.Provider>
  );
};

export const useCalculation = () => {
  const context = useContext(CalculationContext);
  if (!context) throw new Error('useCalculation must be used within CalculationProvider');
  return context;
};
