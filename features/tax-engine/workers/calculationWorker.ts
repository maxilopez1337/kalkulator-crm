/// <reference lib="webworker" />

import { obliczWariantStandard, obliczWariantPodzial } from '../index';
import { Config } from '../../../entities/company/model';
import { Pracownik } from '../../../entities/employee/model';
import { WynikPracownika } from '../../../entities/calculation/model';

interface WorkerInput {
  pracownicy: Pracownik[];
  stawkaWypadkowa: number;
  config: Config;
}

self.onmessage = (e: MessageEvent<WorkerInput>) => {
  const { pracownicy, stawkaWypadkowa, config } = e.data;

  const result: WynikPracownika[] = pracownicy.map((p) => {
    const standard = obliczWariantStandard(p, stawkaWypadkowa, config);
    const podzial = obliczWariantPodzial(p, stawkaWypadkowa, p.nettoZasadnicza, config);
    return {
      pracownik: p,
      standard,
      podzial,
      oszczednosc: standard.kosztPracodawcy - podzial.kosztPracodawcy,
    };
  });

  self.postMessage(result);
};
