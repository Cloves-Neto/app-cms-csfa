import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ExternalLink, Link2, X } from "lucide-react";

interface PostInsertLinkModalProps {
  isOpen: boolean;
  initialText?: string;
  onClose: () => void;
  onInsert: (payload: { url: string; text: string; openInNewTab: boolean }) => void;
}

export function PostInsertLinkModal({
  isOpen,
  initialText = "",
  onClose,
  onInsert,
}: PostInsertLinkModalProps) {
  const [text, setText] = useState(initialText);
  const [url, setUrl] = useState("https://");
  const [openInNewTab, setOpenInNewTab] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setText(initialText);
      setUrl("https://");
      setOpenInNewTab(true);
      setError("");
    }
  }, [isOpen, initialText]);

  if (!isOpen) return null;

  const handleConfirm = () => {
    const cleanUrl = url.trim();
    if (!cleanUrl || cleanUrl === "https://" || cleanUrl === "http://") {
      setError("Informe um endereço (URL) válido.");
      return;
    }
    const normalizedUrl = /^https?:\/\//i.test(cleanUrl) ? cleanUrl : `https://${cleanUrl}`;
    onInsert({
      url: normalizedUrl,
      text: text.trim() || normalizedUrl,
      openInNewTab,
    });
    onClose();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] bg-[#0f1e36]/50 backdrop-blur-[1px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            handleConfirm();
          }
        }}
        className="bg-white rounded-2xl border border-[#e2e8f0] shadow-xl max-w-md w-full overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-[#e2e8f0] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#44abff]/15 text-[#0f1e36] flex items-center justify-center">
              <Link2 size={16} className="text-[#44abff]" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0f1e36]">Inserir Link</h3>
              <p className="text-[11px] text-[#64748b]">Adicione um endereço clicável no texto</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {error && (
            <p className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
              {error}
            </p>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#0f1e36]">Texto exibido</label>
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Ex: Clique aqui para saber mais"
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-[#e2e8f0] focus:outline-none focus:ring-2 focus:ring-[#44abff]/30 focus:border-[#44abff] text-[#0f1e36]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#0f1e36]">Endereço (URL) *</label>
            <input
              type="url"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (error) setError("");
              }}
              placeholder="https://exemplo.com.br"
              autoFocus
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-[#e2e8f0] focus:outline-none focus:ring-2 focus:ring-[#44abff]/30 focus:border-[#44abff] text-[#0f1e36]"
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-[#64748b] font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={openInNewTab}
              onChange={(e) => setOpenInNewTab(e.target.checked)}
              className="rounded text-[#0f1e36] focus:ring-[#44abff]"
            />
            <ExternalLink size={13} className="text-[#44abff]" />
            Abrir link em uma nova aba
          </label>
        </div>

        <div className="px-5 py-3.5 border-t border-[#e2e8f0] bg-slate-50 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-[#e2e8f0] bg-white text-xs font-semibold text-gray-600 hover:bg-gray-50 cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="px-4 py-2 rounded-xl bg-[#0f1e36] hover:bg-[#1a3154] text-white text-xs font-bold cursor-pointer"
          >
            Inserir Link
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
