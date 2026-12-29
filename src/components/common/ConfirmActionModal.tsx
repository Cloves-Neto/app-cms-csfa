import { useState, useEffect } from "react";
import { AlertTriangle, Loader2, Lock, X } from "lucide-react";
import { Button } from "./Button";

export interface ConfirmActionModalProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  variant?: "danger" | "primary";
  /**
   * Se informado, ativa confirmação em 2 etapas exigindo digitação exata (ex: "EXCLUIR").
   * Caso omitido, usa checkbox de confirmação explícita em 2 etapas.
   */
  confirmKeyword?: string;
  /** Lock pessimista: trava botões e fechamento enquanto a requisição está em andamento */
  isLocked?: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void> | void;
}

export function ConfirmActionModal({
  isOpen,
  title,
  description,
  confirmLabel = "Confirmar",
  variant = "danger",
  confirmKeyword,
  isLocked = false,
  onClose,
  onConfirm,
}: ConfirmActionModalProps) {
  const [typedValue, setTypedValue] = useState("");
  const [isChecked, setIsChecked] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setTypedValue("");
      setIsChecked(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const isStepTwoValid = confirmKeyword
    ? typedValue.trim().toUpperCase() === confirmKeyword.toUpperCase()
    : isChecked;

  const handleConfirm = async () => {
    if (!isStepTwoValid || isLocked) return;
    await onConfirm();
  };

  return (
    <div
      className="fixed inset-0 z-[120] bg-[#0f1e36]/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={() => !isLocked && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-md bg-white rounded-xl border border-[#e2e8f0] shadow-2xl p-6 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                variant === "danger"
                  ? "bg-rose-50 text-rose-600 border border-rose-200"
                  : "bg-[#44abff]/15 text-[#00629e] border border-[#44abff]/30"
              }`}
            >
              {isLocked ? <Lock size={18} /> : <AlertTriangle size={18} />}
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#0f1e36]">{title}</h2>
              <p className="text-xs text-[#64748b] mt-0.5">Confirmação em duas etapas</p>
            </div>
          </div>

          <button
            type="button"
            disabled={isLocked}
            onClick={onClose}
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#64748b] hover:text-[#0f1e36] hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
            aria-label="Fechar modal"
          >
            <X size={16} />
          </button>
        </div>

        <p className="text-xs text-[#475569] leading-relaxed">{description}</p>

        {/* Etapa 2: Validação explícita */}
        {confirmKeyword ? (
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#0f1e36]">
              Digite <span className="font-mono text-rose-600">{confirmKeyword}</span> para liberar:
            </label>
            <input
              type="text"
              value={typedValue}
              disabled={isLocked}
              onChange={(e) => setTypedValue(e.target.value)}
              placeholder={confirmKeyword}
              className="w-full px-3 py-2.5 text-xs rounded-lg border border-[#e2e8f0] focus:outline-none focus:ring-2 focus:ring-[#44abff]/30 focus:border-[#44abff] text-[#0f1e36]"
            />
          </div>
        ) : (
          <label className="flex items-start gap-2.5 p-3 rounded-lg bg-slate-50 border border-[#e2e8f0] cursor-pointer">
            <input
              type="checkbox"
              checked={isChecked}
              disabled={isLocked}
              onChange={(e) => setIsChecked(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded text-[#0f1e36] focus:ring-[#44abff]"
            />
            <span className="text-xs font-medium text-[#0f1e36] leading-snug">
              Entendo que esta ação altera dados do portal e desejo prosseguir.
            </span>
          </label>
        )}

        <div className="pt-2 flex items-center justify-end gap-2.5">
          <Button variant="secondary" size="sm" disabled={isLocked} onClick={onClose}>
            Cancelar
          </Button>
          <Button
            variant={variant}
            size="sm"
            disabled={!isStepTwoValid || isLocked}
            onClick={handleConfirm}
            icon={isLocked ? <Loader2 size={14} className="animate-spin" /> : undefined}
          >
            {isLocked ? "Processando..." : confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
