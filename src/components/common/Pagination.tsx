import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./Button";

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange?: (itemsPerPage: number) => void;
  itemsPerPageOptions?: number[];
  className?: string;
}

export function Pagination({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  itemsPerPageOptions = [5, 10, 25],
  className = "",
}: PaginationProps) {
  if (totalItems === 0) return null;

  const effectiveTotalPages = Math.max(1, totalPages);
  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  // Janela inteligente para evitar excesso de botões quando há muitas páginas
  const getVisiblePages = (): number[] => {
    if (effectiveTotalPages <= 7) {
      return Array.from({ length: effectiveTotalPages }, (_, i) => i + 1);
    }
    const start = Math.max(1, currentPage - 2);
    const end = Math.min(effectiveTotalPages, start + 4);
    const adjustedStart = Math.max(1, end - 4);
    return Array.from({ length: end - adjustedStart + 1 }, (_, i) => adjustedStart + i);
  };

  const pages = getVisiblePages();

  return (
    <div
      className={`flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-[#e2e8f0] ${className}`}
    >
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-xs text-[#64748b] font-medium tabular-nums">
          Exibindo <strong className="text-[#0f1e36]">{startItem}</strong> a{" "}
          <strong className="text-[#0f1e36]">{endItem}</strong> de{" "}
          <strong className="text-[#0f1e36]">{totalItems}</strong> registros
        </span>

        {onItemsPerPageChange && (
          <div
            className="inline-flex items-center gap-1 bg-slate-50 border border-[#e2e8f0] rounded-xl p-0.5"
            role="group"
            aria-label="Itens por página"
          >
            <span className="text-xs font-medium text-[#64748b] px-2">Itens:</span>
            {itemsPerPageOptions.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => onItemsPerPageChange(option)}
                className={`px-2 py-1 rounded-lg text-xs font-bold tabular-nums transition-colors cursor-pointer ${
                  itemsPerPage === option
                    ? "bg-[#0f1e36] text-white"
                    : "text-[#64748b] hover:text-[#0f1e36] hover:bg-slate-200/60"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-1.5 flex-wrap">
        <Button
          variant="outline"
          size="sm"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          icon={<ChevronLeft size={14} />}
        >
          Anterior
        </Button>

        {pages.map((page) => (
          <button
            key={page}
            type="button"
            onClick={() => onPageChange(page)}
            aria-current={page === currentPage ? "page" : undefined}
            className={`w-8 h-8 rounded-xl text-xs font-bold tabular-nums transition-all cursor-pointer ${
              page === currentPage
                ? "bg-[#0f1e36] text-white shadow-xs"
                : "bg-slate-50 text-[#475569] hover:bg-slate-100 hover:text-[#0f1e36] border border-[#e2e8f0]"
            }`}
          >
            {page}
          </button>
        ))}

        <Button
          variant="outline"
          size="sm"
          disabled={currentPage >= effectiveTotalPages}
          onClick={() => onPageChange(currentPage + 1)}
          icon={<ChevronRight size={14} />}
          iconPosition="right"
        >
          Próximo
        </Button>
      </div>
    </div>
  );
}
