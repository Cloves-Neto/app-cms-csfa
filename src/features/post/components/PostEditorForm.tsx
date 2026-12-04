import type { ChangeEvent } from "react";
import { AlertTriangle, CheckCircle, Save, Send } from "lucide-react";
import { PostCoverUploader } from "./PostCoverUploader";
import { PostTagSelector, type SelectableTag } from "./PostTagSelector";
import { PostRichTextEditor } from "./PostRichTextEditor";
import { PostEventGalleryManager } from "./PostEventGalleryManager";
import type { CmsGalleryAlbum } from "@/features/gallery";

interface PostEditorFormProps {
  title: string;
  onTitleChange: (v: string) => void;
  slug: string;
  onSlugChange: (v: string) => void;
  excerpt: string;
  onExcerptChange: (v: string) => void;
  content: string;
  onContentChange: (v: string) => void;
  coverPreview: string | null;
  onClearCover: () => void;
  onImageUpload: (e: ChangeEvent<HTMLInputElement>) => void;
  availableTags: SelectableTag[];
  selectedTagIds: string[];
  onToggleTag: (id: string) => void;
  isEvent: boolean;
  onIsEventChange: (v: boolean) => void;
  availableAlbums: CmsGalleryAlbum[];
  selectedAlbum: CmsGalleryAlbum | null;
  onSelectAlbum: (albumId: string | null) => void;
  isUploadingGallery: boolean;
  onUploadGalleryFiles: (files: FileList) => Promise<void>;
  onUpdateGalleryCaption: (photoId: string, caption: string) => Promise<void>;
  onRemoveGalleryPhoto: (photoId: string) => Promise<void>;
  reviewNotes: string | null;
  isUploading: boolean;
  isSaving: boolean;
  isLoading: boolean;
  canDirectPublish: boolean;
  onSubmit: (submitForReview: boolean, directPublish?: boolean) => void;
}

export function PostEditorForm(props: PostEditorFormProps) {
  if (props.isLoading) {
    return (
      <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-xs w-full h-full overflow-y-auto text-left">
        <div className="py-16 text-center text-xs text-gray-400">Carregando editor...</div>
      </div>
    );
  }
  return (
    <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-xs w-full h-full overflow-y-auto text-left">
      <form onSubmit={(e) => e.preventDefault()} className="max-w-5xl mx-auto space-y-5">
        {props.reviewNotes && (
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-3">
            <AlertTriangle className="text-amber-600 shrink-0 mt-0.5" size={18} />
            <div className="text-xs text-amber-900">
              <strong className="block font-bold mb-1">Atenção: Esta matéria foi devolvida pela Coordenação para ajustes</strong>
              <p>{props.reviewNotes}</p>
            </div>
          </div>
        )}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#0f1e36]">Título da Postagem *</label>
            <input
              type="text"
              value={props.title}
              onChange={(e) => props.onTitleChange(e.target.value)}
              placeholder="Ex: Alunos do CSFA conquistam medalhas na Olimpíada de Robótica"
              required
              className="w-full text-sm font-bold p-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/30 focus:border-[#44abff] text-[#0f1e36]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-500">URL Amigável (Slug)</label>
            <div className="flex items-center gap-2 bg-gray-50 p-3 rounded-2xl border border-gray-200 text-xs text-gray-500">
              <span className="truncate">/noticias/</span>
              <input
                type="text"
                value={props.slug}
                onChange={(e) => props.onSlugChange(e.target.value)}
                placeholder="slug-da-materia"
                className="bg-transparent font-medium focus:outline-none flex-1 text-[#0f1e36]"
              />
            </div>
          </div>
        </div>
        <PostCoverUploader coverPreview={props.coverPreview} isUploading={props.isUploading} onClearCover={props.onClearCover} onImageUpload={props.onImageUpload} />
        <PostTagSelector availableTags={props.availableTags} selectedTagIds={props.selectedTagIds} onToggleTag={props.onToggleTag} />
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-[#0f1e36]">Resumo da Notícia (Linha fina / Subtítulo)</label>
          <textarea
            value={props.excerpt}
            onChange={(e) => props.onExcerptChange(e.target.value)}
            placeholder="Breve resumo que aparecerá nas listagens e redes sociais..."
            rows={2}
            className="w-full text-xs p-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/30 focus:border-[#44abff] text-[#0f1e36]"
          />
        </div>
        <PostRichTextEditor value={props.content} onChange={props.onContentChange} />
        <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-[#0f1e36]">
          <input
            type="checkbox"
            checked={props.isEvent}
            onChange={(e) => props.onIsEventChange(e.target.checked)}
            className="rounded text-[#44abff] focus:ring-[#44abff]"
          />
          Esta postagem é a cobertura de um Evento Escolar (habilita biblioteca de fotos)
        </label>
        {props.isEvent && (
          <PostEventGalleryManager
            availableAlbums={props.availableAlbums}
            selectedAlbum={props.selectedAlbum}
            onSelectAlbum={props.onSelectAlbum}
            isUploading={props.isUploadingGallery}
            onUploadFiles={props.onUploadGalleryFiles}
            onUpdateCaption={props.onUpdateGalleryCaption}
            onRemovePhoto={props.onRemoveGalleryPhoto}
          />
        )}
        <div className="pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => props.onSubmit(false, false)}
            disabled={props.isSaving}
            className="px-5 py-2.5 rounded-2xl border border-gray-200 text-gray-600 font-bold text-xs hover:bg-gray-100 transition-all flex items-center gap-2"
          >
            <Save size={14} /> Salvar Rascunho
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => props.onSubmit(true, false)}
              disabled={props.isSaving}
              className="px-6 py-2.5 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs transition-all shadow-md flex items-center gap-2"
            >
              <Send size={14} /> Submeter para Revisão Pedagógica
            </button>
            {props.canDirectPublish && (
              <button
                type="button"
                onClick={() => props.onSubmit(false, true)}
                disabled={props.isSaving}
                className="px-6 py-2.5 rounded-2xl bg-[#0f1e36] hover:bg-[#0f1e36]/90 text-white font-bold text-xs transition-all shadow-md flex items-center gap-2"
              >
                <CheckCircle size={14} className="text-[#44abff]" /> Publicar Diretamente no Site
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
