import { useEffect, useState, type FormEvent } from "react";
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

  useEffect(() => {
    if (isOpen) {
      setText(initialText);
      setUrl("https://");
      setOpenInNewTab(true);
    }
  }, [isOpen, initialText]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanUrl = url.trim();
    if (!cleanUrl || cleanUrl === "https://") return;
    onInsert({
      url: cleanUrl,
      text: text.trim() || cleanUrl,
      openInNewTab,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0f1e36]/50 backdrop-blur-[1px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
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
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://exemplo.com.br"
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
            type="submit"
            className="px-4 py-2 rounded-xl bg-[#0f1e36] hover:bg-[#1a3154] text-white text-xs font-bold cursor-pointer"
          >
            Inserir Link
          </button>
        </div>
      </form>
    </div>
  );
}
