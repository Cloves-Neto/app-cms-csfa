import { X, Check, Link as LinkIcon } from "lucide-react";
import type { Banner, CreateBannerInput } from "../types/banner.types";
import { useBannerForm } from "../hooks/useBannerForm";
import { BannerImageField } from "./BannerImageField";

interface BannerFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: CreateBannerInput) => Promise<void>;
  onSaveAsTemplate?: (data: { title: string; imageUrl: string; mobileImageUrl?: string | null; targetUrl: string }) => Promise<void>;
  editingBanner?: Banner | null;
}

export function BannerFormModal({ isOpen, onClose, onSave, onSaveAsTemplate, editingBanner }: BannerFormModalProps) {
  const f = useBannerForm({ isOpen, editingBanner, onSave, onSaveAsTemplate });
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-[#0f1e36]/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl max-w-xl w-full border border-[#e2e8f0] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
        <div className="p-5 border-b border-[#e2e8f0] flex items-center justify-between bg-gray-50/50">
          <div>
            <h2 className="text-base font-black text-[#0f1e36]">{editingBanner ? "Editar Banner" : "Novo Banner do Portal"}</h2>
            <p className="text-xs text-gray-500">Configure as imagens Desktop e Mobile, link e publicação.</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-full text-[#64748b] hover:text-gray-600 hover:bg-gray-100">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={f.handleSubmit} className="p-5 overflow-y-auto space-y-4">
          {f.templates.length > 0 && (
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Carregar Template Salvo</label>
              <select
                value={f.selectedTemplateId}
                onChange={(e) => f.handleTemplateSelect(e.target.value)}
                className="w-full bg-gray-50 px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/40 text-xs text-[#0f1e36] font-semibold"
              >
                <option value="">Selecionar um template...</option>
                {f.templates.map((tpl) => (
                  <option key={tpl.id} value={String(tpl.id)}>{tpl.name || tpl.title}</option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Título do Banner / Campanha</label>
            <input
              type="text"
              required
              value={f.title}
              onChange={(e) => f.setTitle(e.target.value)}
              className="w-full bg-gray-50 px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/40 text-sm text-[#0f1e36]"
              placeholder="Ex: Matrículas Abertas 2027"
            />
          </div>

          <BannerImageField
            variant="desktop"
            label="Imagem Desktop"
            recommendation="1920x720 recomendado"
            value={f.imageUrl}
            required
            isUploading={f.uploadingTarget === "desktop"}
            onChange={f.setImageUrl}
            onUploadFile={(file) => f.uploadImage(file, "desktop")}
          />

          <BannerImageField
            variant="mobile"
            label="Imagem Mobile (Smartphone)"
            recommendation="1080x1350 opcional"
            value={f.mobileImageUrl}
            isUploading={f.uploadingTarget === "mobile"}
            helperNotice={!f.mobileImageUrl.trim() ? "Opcional: sem imagem Mobile cadastrada, este banner será exibido apenas no Desktop (oculto em smartphones)." : undefined}
            onChange={f.setMobileImageUrl}
            onUploadFile={(file) => f.uploadImage(file, "mobile")}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Link de Destino</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#64748b]"><LinkIcon size={14} /></div>
                <input
                  type="url"
                  value={f.targetUrl}
                  onChange={(e) => f.setTargetUrl(e.target.value)}
                  className="w-full bg-gray-50 pl-8 pr-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/40 text-sm text-[#0f1e36]"
                  placeholder="https://csfa.com.br/destino"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Data de Publicação</label>
              <input
                type="date"
                value={f.publishDate}
                onChange={(e) => f.setPublishDate(e.target.value)}
                className="w-full bg-gray-50 px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/40 text-sm text-[#0f1e36]"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">Exibir no Carrossel da Home</span>
            <button
              type="button"
              onClick={() => f.setIsActive(!f.isActive)}
              className={`w-12 h-6.5 rounded-full p-1 transition-colors ${f.isActive ? "bg-emerald-600" : "bg-gray-300"}`}
            >
              <div className={`w-4.5 h-4.5 rounded-full bg-white transition-transform ${f.isActive ? "translate-x-5.5" : "translate-x-0"}`} />
            </button>
          </div>

          <div className="pt-4 border-t border-[#e2e8f0] flex items-center justify-between">
            {onSaveAsTemplate ? (
              <button
                type="button"
                disabled={f.isSubmitting || !f.title || !f.imageUrl}
                onClick={f.handleSaveTemplateClick}
                className="px-3.5 py-2 rounded-xl text-xs font-bold text-[#44abff] bg-[#44abff]/10 hover:bg-[#44abff]/20 disabled:opacity-60 transition-colors"
              >
                Salvar como Template
              </button>
            ) : <div />}
            <div className="flex gap-2">
              <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100">Cancelar</button>
              <button
                type="submit"
                disabled={f.isSubmitting || Boolean(f.uploadingTarget)}
                className="px-5 py-2.5 rounded-xl bg-[#0f1e36] text-white text-xs font-bold hover:bg-[#0f1e36]/90 flex items-center gap-1.5 shadow-md shadow-[#0f1e36]/15 disabled:opacity-60"
              >
                <Check size={14} />
                {f.isSubmitting ? "Salvando..." : editingBanner ? "Atualizar Banner" : "Publicar Banner"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
