import { ChevronLeft, ChevronRight, Pin, X } from "lucide-react";
import type { TagItem } from "../types/tag.types";

interface PinnedTagsBarProps {
  pinnedTags: TagItem[];
  maxPinnedTags: number;
  error?: string | null;
  onMove: (id: string | number, direction: "left" | "right") => void;
  onUnpin: (tag: TagItem) => void;
}

export function PinnedTagsBar({
  pinnedTags,
  maxPinnedTags,
  error,
  onMove,
  onUnpin,
}: PinnedTagsBarProps) {
  return (
    <div className="bg-white rounded-xl border border-[#e2e8f0] p-4 shadow-xs space-y-3 shrink-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[#44abff]/15 text-[#0f1e36] flex items-center justify-center shrink-0">
            <Pin size={15} className="text-[#44abff]" />
          </div>
          <div>
            <h2 className="text-xs sm:text-sm font-bold text-[#0f1e36]">
              Filtro Fixo da Página de Notícias (Site)
            </h2>
            <p className="text-[11px] text-[#64748b]">
              Organize até {maxPinnedTags} tags fixas exibidas além de &quot;Todas&quot; na barra de notícias do portal.
            </p>
          </div>
        </div>

        <span
          className={`px-2.5 py-1 rounded-full text-[11px] font-bold border self-start sm:self-auto ${
            pinnedTags.length >= maxPinnedTags
              ? "bg-amber-50 text-amber-700 border-amber-200"
              : "bg-sky-50 text-[#0f1e36] border-[#44abff]/30"
          }`}
        >
          {pinnedTags.length} / {maxPinnedTags} fixas
        </span>
      </div>

      {error && (
        <p className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0f1e36] text-white text-xs font-bold">
          Todas
          <span className="text-[10px] font-semibold text-[#44abff]">(Fixo)</span>
        </span>

        {pinnedTags.map((tag, index) => (
          <div
            key={tag.id}
            className="inline-flex items-center gap-1 pl-3 pr-1.5 py-1 rounded-xl bg-slate-50 border border-[#e2e8f0] text-xs font-bold text-[#0f1e36]"
          >
            <span className="text-[10px] text-[#64748b] mr-0.5">{index + 1}.</span>
            <span>{tag.name}</span>

            <div className="flex items-center ml-1 border-l border-slate-200 pl-1">
              <button
                type="button"
                disabled={index === 0}
                onClick={() => onMove(tag.id, "left")}
                className="p-0.5 rounded hover:bg-slate-200/80 text-slate-500 disabled:opacity-30 cursor-pointer"
                title="Mover para esquerda"
              >
                <ChevronLeft size={13} />
              </button>
              <button
                type="button"
                disabled={index === pinnedTags.length - 1}
                onClick={() => onMove(tag.id, "right")}
                className="p-0.5 rounded hover:bg-slate-200/80 text-slate-500 disabled:opacity-30 cursor-pointer"
                title="Mover para direita"
              >
                <ChevronRight size={13} />
              </button>
              <button
                type="button"
                onClick={() => onUnpin(tag)}
                className="p-0.5 rounded hover:bg-rose-100 text-slate-400 hover:text-rose-600 cursor-pointer"
                title="Remover do filtro fixo"
              >
                <X size={13} />
              </button>
            </div>
          </div>
        ))}

        {pinnedTags.length === 0 && (
          <span className="text-xs text-[#64748b] italic">
            Nenhuma tag fixada. Clique no ícone de alfinete na tabela abaixo para fixar.
          </span>
        )}
      </div>
    </div>
  );
}
