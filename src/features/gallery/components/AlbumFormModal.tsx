import { useEffect, useState, type FormEvent } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import type {
  CmsGalleryAlbum,
  CreateCmsAlbumDTO,
  UpdateCmsAlbumDTO,
} from "../types/gallery.types";

interface AlbumFormModalProps {
  isOpen: boolean;
  editingAlbum: CmsGalleryAlbum | null;
  onClose: () => void;
  onSave: (data: CreateCmsAlbumDTO | UpdateCmsAlbumDTO, files: File[]) => Promise<void>;
}

export function AlbumFormModal({
  isOpen,
  editingAlbum,
  onClose,
  onSave,
}: AlbumFormModalProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Eventos");
  const [eventDate, setEventDate] = useState("");
  const [description, setDescription] = useState("");
  const [published, setPublished] = useState(true);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (editingAlbum) {
      setTitle(editingAlbum.title);
      setCategory(editingAlbum.category || "Eventos");
      setEventDate(editingAlbum.eventDate ? editingAlbum.eventDate.slice(0, 10) : "");
      setDescription(editingAlbum.description || "");
      setPublished(editingAlbum.published);
    } else {
      setTitle("");
      setCategory("Eventos");
      setEventDate(new Date().toISOString().slice(0, 10));
      setDescription("");
      setPublished(true);
    }
    setSelectedFiles([]);
  }, [editingAlbum, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setIsSubmitting(true);
    try {
      await onSave(
        {
          title: title.trim(),
          category: category.trim() || "Eventos",
          eventDate: eventDate || undefined,
          description: description.trim() || undefined,
          published,
        },
        selectedFiles
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0f1e36]/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-gray-100 overflow-hidden text-left"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/60">
          <h3 className="text-sm font-black text-[#0f1e36]">
            {editingAlbum ? "Editar Álbum" : "Novo Álbum de Fotos"}
          </h3>
          <button type="button" onClick={onClose} className="p-1.5 rounded-full text-gray-400 hover:bg-gray-100">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-[#0f1e36]">Nome do Evento / Álbum *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Festa Junina CSFA 2026"
              className="w-full text-xs p-3 rounded-2xl border border-gray-200 focus:outline-none focus:border-[#44abff]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#0f1e36]">Categoria</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full text-xs p-3 rounded-2xl border border-gray-200 bg-white focus:outline-none focus:border-[#44abff]"
              >
                <option value="Eventos">Eventos</option>
                <option value="Pedagógico">Pedagógico</option>
                <option value="Esportes">Esportes</option>
                <option value="Tecnologia">Tecnologia</option>
                <option value="Estrutura">Estrutura</option>
                <option value="Pastoral">Pastoral</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#0f1e36]">Data do Evento</label>
              <input
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full text-xs p-3 rounded-2xl border border-gray-200 focus:outline-none focus:border-[#44abff]"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-[#0f1e36]">Descrição curta</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Breve descrição que aparecerá na galeria do site..."
              className="w-full text-xs p-3 rounded-2xl border border-gray-200 focus:outline-none focus:border-[#44abff]"
            />
          </div>

          <label className="flex items-center justify-between p-3 rounded-2xl border border-dashed border-sky-300 bg-sky-50/60 cursor-pointer">
            <span className="flex items-center gap-2 text-xs font-bold text-[#0f1e36]">
              <ImagePlus size={16} className="text-[#44abff]" />
              {selectedFiles.length > 0
                ? `${selectedFiles.length} foto(s) selecionada(s) para envio`
                : "Selecionar várias fotos agora (opcional)"}
            </span>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => setSelectedFiles(e.target.files ? Array.from(e.target.files) : [])}
              className="hidden"
            />
          </label>

          <label className="flex items-center gap-2 text-xs font-bold text-[#0f1e36] cursor-pointer">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
              className="rounded text-[#44abff]"
            />
            Visível publicamente na Galeria do site
          </label>

          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl text-xs font-bold text-gray-500 hover:bg-gray-100">
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-xl bg-[#0f1e36] text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
            >
              {isSubmitting && <Loader2 size={14} className="animate-spin" />}
              {editingAlbum ? "Salvar Alterações" : "Criar Álbum"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
