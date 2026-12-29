import { Tag as TagIcon } from "lucide-react";
import { useAuth } from "@/features/auth";

export interface SelectableTag {
  id: string;
  name: string;
  color?: string;
}

interface PostTagSelectorProps {
  availableTags: SelectableTag[];
  selectedTagIds: string[];
  onToggleTag: (id: string) => void;
}

export function PostTagSelector({
  availableTags,
  selectedTagIds,
  onToggleTag,
}: PostTagSelectorProps) {
  const { hasModuleAccess } = useAuth();
  const canManageTags = hasModuleAccess("tags", "view");

  return (
    <div className="space-y-2">
      <label className="text-xs font-bold text-[#0f1e36] flex items-center gap-1.5">
        <TagIcon size={13} className="text-[#44abff]" />
        Tags / Categorias da Matéria
      </label>
      {availableTags.length === 0 ? (
        <p className="text-[11px] text-[#64748b]">
          {canManageTags
            ? 'Nenhuma tag cadastrada. Crie tags em "Tags & Categorias" para classificar suas matérias.'
            : "Nenhuma tag disponível no momento. Solicite à Coordenação."}
        </p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {availableTags.map((tag) => {
            const isSelected = selectedTagIds.includes(tag.id);
            const dotColor = tag.color || "#44abff";
            return (
              <button
                key={tag.id}
                type="button"
                onClick={() => onToggleTag(tag.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                  isSelected
                    ? "bg-[#0f1e36] text-white border-[#0f1e36] shadow-xs"
                    : "bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100"
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: dotColor }}
                />
                {tag.name}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
