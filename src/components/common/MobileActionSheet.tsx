import { type ReactNode } from "react";
import { X } from "lucide-react";

export interface ActionSheetItem {
  label: string;
  icon?: ReactNode;
  onClick: () => void;
  variant?: "default" | "danger";
  disabled?: boolean;
}

export interface MobileActionSheetProps {
  isOpen: boolean;
  title: string;
  subtitle?: string;
  actions: ActionSheetItem[];
  onClose: () => void;
}

/**
 * Modal de Contexto (Bottom Sheet no mobile / Dialog compacto no desktop)
 * para agrupar ações de linha de tabela sem poluir a interface nem quebrar texto.
 */
export function MobileActionSheet({
  isOpen,
  title,
  subtitle,
  actions,
  onClose,
}: MobileActionSheetProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[115] bg-[#0f1e36]/45 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="w-full sm:max-w-sm bg-white rounded-t-xl sm:rounded-xl border border-[#e2e8f0] shadow-2xl overflow-hidden pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3.5 border-b border-slate-100 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-[#0f1e36] truncate">{title}</h3>
            {subtitle && <p className="text-xs text-[#64748b] truncate mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#64748b] hover:text-[#0f1e36] hover:bg-slate-100 cursor-pointer shrink-0"
            aria-label="Fechar ações"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-2 space-y-1">
          {actions.map((action) => (
            <button
              key={action.label}
              type="button"
              disabled={action.disabled}
              onClick={() => {
                onClose();
                action.onClick();
              }}
              className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-lg flex items-center gap-3 text-sm font-semibold transition-colors cursor-pointer disabled:opacity-40 ${
                action.variant === "danger"
                  ? "text-rose-600 hover:bg-rose-50"
                  : "text-[#0f1e36] hover:bg-slate-100"
              }`}
            >
              {action.icon && <span className="shrink-0">{action.icon}</span>}
              <span>{action.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
