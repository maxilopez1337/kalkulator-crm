
import React from 'react';
import { Users, Plus, Trash, FileText, Download } from '../../../../shared/icons/Icons';
import { SearchInput } from '../../../../shared/ui/SearchInput';
import { ButtonPrimary, ButtonSecondary, ButtonDanger } from '../../../../shared/ui/Button';

import { FilterTypUmowy } from '../hooks/useEmployeeFiltering';

interface EmployeeToolbarProps {
  totalCount: number;
  filteredCount: number;
  selectedIds: Set<number>;
  searchQuery: string;
  filterTypUmowy: FilterTypUmowy;
  onSearchChange: (q: string) => void;
  onFilterTypUmowyChange: (v: FilterTypUmowy) => void;
  onAdd: () => void;
  onImportClick: () => void;
  onClearAll: () => void;
  onBulkDelete: () => void;
  onClearSelection: () => void;
  onExportSelected: () => void;
}

const FILTER_CHIPS: { value: FilterTypUmowy; label: string }[] = [
  { value: 'ALL', label: 'Wszystkie' },
  { value: 'UOP', label: 'UoP' },
  { value: 'UZ', label: 'Zlecenie' },
];

export const EmployeeToolbar = ({
  totalCount,
  filteredCount,
  selectedIds,
  searchQuery,
  filterTypUmowy,
  onSearchChange,
  onFilterTypUmowyChange,
  onAdd,
  onImportClick,
  onClearAll,
  onBulkDelete,
  onClearSelection,
  onExportSelected,
}: EmployeeToolbarProps) => (
  <div className="shrink-0 bg-white border-b border-[#edebe9] shadow-[0_1px_4px_rgba(0,0,0,0.08)] px-3 md:px-5 h-[52px] flex items-center justify-between gap-2 md:gap-4">
    {/* Left: identity */}
    <div className="flex items-center gap-2 md:gap-3 min-w-0">
      <div className="w-7 h-7 rounded-sm bg-[#eff6fc] flex items-center justify-center flex-shrink-0 text-[#0078d4]">
        <Users />
      </div>
      <span className="text-[13px] md:text-[14px] font-semibold text-[#201f1e] whitespace-nowrap hidden sm:inline">Ewidencja Pracowników</span>
      <span className="text-[11px] font-medium text-white bg-[#0078d4] rounded-full px-2 py-0.5 leading-none tabular-nums">
        {totalCount}
      </span>
      {totalCount !== filteredCount && (
        <span className="text-[11px] text-[#a19f9d] whitespace-nowrap hidden md:inline">
          ({filteredCount} widocznych)
        </span>
      )}
    </div>
    {/* Right: search + filter chips + buttons */}
    <div className="flex items-center gap-1.5 md:gap-2 flex-shrink-0">
      <div className="w-36 sm:w-48 md:w-52">
        <SearchInput value={searchQuery} onChange={onSearchChange} placeholder="Szukaj..." />
      </div>
      {/* Filter chips — visible from md, hidden when selection active */}
      {selectedIds.size === 0 && (
        <div className="hidden md:flex items-center gap-1">
          {FILTER_CHIPS.map(chip => (
            <button
              key={chip.value}
              onClick={() => onFilterTypUmowyChange(chip.value)}
              className={[
                'px-2 py-0.5 rounded-full text-[11px] font-medium transition-colors whitespace-nowrap',
                filterTypUmowy === chip.value
                  ? 'bg-[#0078d4] text-white'
                  : 'bg-[#f3f2f1] text-[#605e5c] hover:bg-[#edebe9]',
              ].join(' ')}
            >
              {chip.label}
            </button>
          ))}
        </div>
      )}
      <div className="w-px h-5 bg-[#edebe9] hidden sm:block" />
      {selectedIds.size > 0 ? (
        <>
          <ButtonSecondary size="sm" icon={<Download />} onClick={onExportSelected}>
            <span className="hidden sm:inline">Eksportuj ({selectedIds.size})</span>
          </ButtonSecondary>
          <ButtonDanger size="sm" icon={<Trash />} onClick={onBulkDelete}>
            <span className="hidden sm:inline">Usuń ({selectedIds.size})</span>
            <span className="sm:hidden">({selectedIds.size})</span>
          </ButtonDanger>
          <button
            onClick={onClearSelection}
            className="text-[12px] text-[#0078d4] hover:underline px-1 hidden sm:inline"
          >
            Odznacz
          </button>
        </>
      ) : (
        <>
          <ButtonSecondary size="sm" onClick={onImportClick} icon={<FileText />}>
            <span className="hidden md:inline">Importuj</span>
          </ButtonSecondary>
          <ButtonPrimary size="sm" onClick={onAdd} icon={<Plus />}>
            <span className="hidden sm:inline">Nowy pracownik</span>
          </ButtonPrimary>
          <div className="w-px h-5 bg-[#edebe9] hidden md:block" />
          <ButtonDanger size="sm" icon={<Trash />} onClick={onClearAll} className="hidden md:flex">Wyczyść</ButtonDanger>
        </>
      )}
    </div>
  </div>
);
