import { useEffect, useState, type ChangeEvent } from "react";
import { createPortal } from "react-dom";
import { Image as ImageIcon, Link2, Upload, X } from "lucide-react";

interface PostInsertImageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInsert: (payload: { src: string; alt: string; caption: string }) => void;
}

export function PostInsertImageModal({
  isOpen,
  onClose,
  onInsert,
}: PostInsertImageModalProps) {
  const [mode, setMode] = useState<"upload" | "url">("upload");
  const [url, setUrl] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const [caption, setCaption] = useState("");

  useEffect(() => {
    if (isOpen) {
      setMode("upload");
      setUrl("");
      setPreview(null);
      setCaption("");
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === "string" ? reader.result : null;
      setPreview(result);
    };
    reader.readAsDataURL(file);
  };

  const finalSrc = mode === "upload" ? preview : url.trim();

  const handleConfirm = () => {
    if (!finalSrc) return;
    onInsert({
      src: finalSrc,
      alt: caption.trim() || "Imagem do artigo",
      caption: caption.trim(),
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
        className="bg-white rounded-2xl border border-[#e2e8f0] shadow-xl max-w-md w-full overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-[#e2e8f0] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#44abff]/15 text-[#0f1e36] flex items-center justify-center">
              <ImageIcon size={16} className="text-[#44abff]" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0f1e36]">Inserir Imagem</h3>
              <p className="text-[11px] text-[#64748b]">Envie uma foto ou cole o endereço da imagem</p>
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
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100">
            <button
              type="button"
              onClick={() => setMode("upload")}
              className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                mode === "upload" ? "bg-white text-[#0f1e36] shadow-xs" : "text-slate-500"
              }`}
            >
              <Upload size={13} /> Do computador
            </button>
            <button
              type="button"
              onClick={() => setMode("url")}
              className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                mode === "url" ? "bg-white text-[#0f1e36] shadow-xs" : "text-slate-500"
              }`}
            >
              <Link2 size={13} /> Link (URL)
            </button>
          </div>

          {mode === "upload" ? (
            <label className="block border-2 border-dashed border-slate-200 hover:border-[#44abff] rounded-xl p-5 text-center cursor-pointer transition-colors bg-slate-50/60">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              {preview ? (
                <img
                  src={preview}
                  alt="Pré-visualização"
                  className="max-h-40 mx-auto rounded-lg object-contain"
                />
              ) : (
                <div className="space-y-1.5">
                  <Upload size={22} className="mx-auto text-[#44abff]" />
                  <p className="text-xs font-bold text-[#0f1e36]">Clique para selecionar uma imagem</p>
                  <p className="text-[11px] text-[#64748b]">PNG, JPG ou WebP</p>
                </div>
              )}
            </label>
          ) : (
            <div className="space-y-2">
              <label className="text-xs font-bold text-[#0f1e36]">Endereço da Imagem (URL) *</label>
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://.../foto.jpg"
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-[#e2e8f0] focus:outline-none focus:ring-2 focus:ring-[#44abff]/30 focus:border-[#44abff] text-[#0f1e36]"
              />
              {url.trim() && (
                <img
                  src={url.trim()}
                  alt="Pré-visualização"
                  className="max-h-36 mx-auto rounded-lg object-contain border border-slate-200 mt-2"
                />
              )}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#0f1e36]">Legenda (opcional)</label>
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Ex: Alunos durante a atividade de robótica"
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-[#e2e8f0] focus:outline-none focus:ring-2 focus:ring-[#44abff]/30 focus:border-[#44abff] text-[#0f1e36]"
            />
          </div>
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
            disabled={!finalSrc}
            onClick={handleConfirm}
            className="px-4 py-2 rounded-xl bg-[#0f1e36] hover:bg-[#1a3154] text-white text-xs font-bold cursor-pointer disabled:opacity-40"
          >
            Inserir Imagem
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
