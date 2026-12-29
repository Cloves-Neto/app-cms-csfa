import { useMemo, type ChangeEvent } from "react";
import {
  AlertTriangle,
  CheckCircle,
  CheckCircle2,
  Circle,
  Clock,
  Globe,
  Save,
  Send,
} from "lucide-react";
import { Skeleton } from "@/components/common";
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
  const { wordCount, readingMinutes } = useMemo(() => {
    const plainText = props.content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const words = plainText ? plainText.split(" ").length : 0;
    return {
      wordCount: words,
      readingMinutes: Math.max(1, Math.ceil(words / 200)),
    };
  }, [props.content]);

  const titleLength = props.title.trim().length;
  const excerptLength = props.excerpt.trim().length;

  const titleStatus =
    titleLength === 0
      ? { label: "0 / 65", color: "text-[#64748b] bg-slate-100" }
      : titleLength >= 30 && titleLength <= 65
        ? { label: `${titleLength} / 65 — Ideal`, color: "text-emerald-700 bg-emerald-50" }
        : { label: `${titleLength} / 65`, color: "text-amber-700 bg-amber-50" };

  const excerptStatus =
    excerptLength === 0
      ? { label: "0 / 160", color: "text-[#64748b] bg-slate-100" }
      : excerptLength >= 80 && excerptLength <= 160
        ? { label: `${excerptLength} / 160 — Ideal`, color: "text-emerald-700 bg-emerald-50" }
        : { label: `${excerptLength} / 160`, color: "text-amber-700 bg-amber-50" };

  const checklist = [
    { label: "Título preenchido", ok: titleLength >= 10 },
    { label: "Imagem de capa definida", ok: Boolean(props.coverPreview) },
    { label: "Resumo / linha fina", ok: excerptLength >= 20 },
    { label: `Tags selecionadas (${props.selectedTagIds.length})`, ok: props.selectedTagIds.length > 0 },
  ];

  if (props.isLoading) {
    return (
      <div className="w-full h-full overflow-y-auto space-y-5">
        <div className="bg-white rounded-xl border border-[#e2e8f0] p-4 flex items-center justify-between">
          <Skeleton className="h-6 w-48 rounded-xl" />
          <div className="flex gap-2">
            <Skeleton className="h-9 w-32 rounded-lg" />
            <Skeleton className="h-9 w-40 rounded-lg" />
          </div>
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div className="xl:col-span-8 bg-white rounded-xl border border-[#e2e8f0] p-6 space-y-5">
            <Skeleton className="h-11 w-full rounded-lg" />
            <Skeleton className="h-20 w-full rounded-lg" />
            <Skeleton className="h-72 w-full rounded-lg" />
          </div>
          <div className="xl:col-span-4 space-y-5">
            <div className="bg-white rounded-xl border border-[#e2e8f0] p-5 space-y-3">
              <Skeleton className="h-5 w-40 rounded-xl" />
              <Skeleton className="h-4 w-full rounded-xl" />
              <Skeleton className="h-4 w-3/4 rounded-xl" />
            </div>
            <div className="bg-white rounded-xl border border-[#e2e8f0] p-5 space-y-3">
              <Skeleton className="h-36 w-full rounded-lg" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => e.preventDefault()}
      className="w-full h-full flex flex-col overflow-y-auto xl:overflow-hidden text-left gap-4 pb-6 xl:pb-0 min-h-0"
    >
      {/* STICKY ACTION BAR */}
      <div className="shrink-0 bg-white/95 backdrop-blur-md rounded-xl border border-[#e2e8f0] px-4 sm:px-5 py-3 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-xs text-[#64748b] font-medium">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-[#0f1e36] font-semibold tabular-nums">
            <Clock size={13} className="text-[#2993ed]" />
            {wordCount} palavras • {readingMinutes} min de leitura
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => props.onSubmit(false, false)}
            disabled={props.isSaving}
            className="px-4 py-2 rounded-lg border border-[#e2e8f0] bg-white text-[#0f1e36] font-bold text-xs hover:bg-slate-50 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Save size={14} /> Salvar Rascunho
          </button>
          <button
            type="button"
            onClick={() => props.onSubmit(true, false)}
            disabled={props.isSaving}
            className="min-h-[38px] px-4 py-2 rounded-lg bg-[#44abff]/15 hover:bg-[#44abff]/25 border border-[#44abff]/40 text-[#0f1e36] font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Send size={14} className="text-[#00629e]" /> Enviar para Revisão
          </button>
          {props.canDirectPublish && (
            <button
              type="button"
              onClick={() => props.onSubmit(false, true)}
              disabled={props.isSaving}
              className="px-4 py-2 rounded-lg bg-[#0f1e36] hover:bg-[#1a3154] text-white font-bold text-xs transition-all shadow-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <CheckCircle size={14} className="text-[#44abff]" /> Publicar Agora
            </button>
          )}
        </div>
      </div>

      {/* ALERTA DE DEVOLUÇÃO DA COORDENAÇÃO */}
      {props.reviewNotes && (
        <div className="shrink-0 p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-3">
          <AlertTriangle className="text-amber-600 shrink-0 mt-0.5" size={18} />
          <div className="text-xs text-amber-900">
            <strong className="block font-bold mb-1">
              Atenção: Esta matéria foi devolvida pela Coordenação para ajustes
            </strong>
            <p>{props.reviewNotes}</p>
          </div>
        </div>
      )}

      {/* WORKSPACE EDITORIAL EM 2 COLUNAS (70% / 30%) COM SCROLL INDEPENDENTE */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 flex-1 min-h-0">
        {/* COLUNA ESQUERDA: CANVAS DE ESCRITA (SCROLL PRÓPRIO) */}
        <div className="xl:col-span-8 xl:h-full xl:overflow-y-auto pr-0 xl:pr-1">
          <div className="bg-white rounded-xl border border-[#e2e8f0] p-5 sm:p-6 shadow-xs space-y-5">
          {/* Título + Contador SEO */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="post-title" className="text-xs font-bold text-[#0f1e36]">
                Título da Postagem *
              </label>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-semibold tabular-nums ${titleStatus.color}`}
              >
                {titleStatus.label}
              </span>
            </div>
            <input
              id="post-title"
              type="text"
              value={props.title}
              onChange={(e) => props.onTitleChange(e.target.value)}
              placeholder="Ex: Alunos do CSFA conquistam medalhas na Olimpíada de Robótica"
              required
              className="w-full text-base font-bold p-3.5 rounded-lg border border-[#e2e8f0] focus:outline-none focus:ring-2 focus:ring-[#44abff]/30 focus:border-[#44abff] text-[#0f1e36] placeholder-[#94a3b8]"
            />
          </div>

          {/* Resumo / Linha Fina + Contador SEO */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="post-excerpt" className="text-xs font-bold text-[#0f1e36]">
                Resumo da Notícia (Linha fina / Subtítulo)
              </label>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-semibold tabular-nums ${excerptStatus.color}`}
              >
                {excerptStatus.label}
              </span>
            </div>
            <textarea
              id="post-excerpt"
              value={props.excerpt}
              onChange={(e) => props.onExcerptChange(e.target.value)}
              placeholder="Breve resumo que aparecerá nas listagens do portal e ao compartilhar no WhatsApp..."
              rows={2}
              className="w-full text-sm p-3.5 rounded-lg border border-[#e2e8f0] focus:outline-none focus:ring-2 focus:ring-[#44abff]/30 focus:border-[#44abff] text-[#0f1e36] placeholder-[#94a3b8]"
            />
          </div>

          {/* Editor Rich Text */}
          <PostRichTextEditor value={props.content} onChange={props.onContentChange} />

          {/* Evento & Galeria */}
          <div className="pt-2 border-t border-slate-100 space-y-4">
            <label className="flex items-center gap-2.5 cursor-pointer text-xs font-bold text-[#0f1e36]">
              <input
                type="checkbox"
                checked={props.isEvent}
                onChange={(e) => props.onIsEventChange(e.target.checked)}
                className="w-4 h-4 rounded text-[#0f1e36] focus:ring-[#44abff]"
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
          </div>
          </div>
        </div>

        {/* COLUNA DIREITA: METADADOS, CHECKLIST & PREVIEW (SCROLL FIXO INDEPENDENTE) */}
        <div className="xl:col-span-4 xl:h-full xl:overflow-y-auto pr-0 xl:pr-1 space-y-5 pb-4">
          {/* Card 1: Checklist Pré-Publicação */}
          <div className="bg-white rounded-xl border border-[#e2e8f0] p-5 shadow-xs space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#64748b]">
              Checklist Pré-Publicação
            </h3>
            <ul className="space-y-2">
              {checklist.map((item) => (
                <li
                  key={item.label}
                  className="flex items-center gap-2.5 text-xs font-medium text-[#0f1e36]"
                >
                  {item.ok ? (
                    <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                  ) : (
                    <Circle size={16} className="text-slate-300 shrink-0" />
                  )}
                  <span className={item.ok ? "text-[#0f1e36]" : "text-[#64748b]"}>
                    {item.label}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Card 2: Configurações & Mídia */}
          <div className="bg-white rounded-xl border border-[#e2e8f0] p-5 shadow-xs space-y-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#64748b]">
              Configurações & Mídia
            </h3>

            {/* Slug */}
            <div className="space-y-1.5">
              <label htmlFor="post-slug" className="text-xs font-bold text-[#0f1e36]">
                URL Amigável (Slug)
              </label>
              <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-2.5 rounded-lg border border-[#e2e8f0] text-xs text-[#64748b]">
                <span className="shrink-0">/noticias/</span>
                <input
                  id="post-slug"
                  type="text"
                  value={props.slug}
                  onChange={(e) => props.onSlugChange(e.target.value)}
                  placeholder="slug-da-materia"
                  className="bg-transparent font-medium focus:outline-none flex-1 min-w-0 text-[#0f1e36]"
                />
              </div>
            </div>

            <PostCoverUploader
              coverPreview={props.coverPreview}
              isUploading={props.isUploading}
              onClearCover={props.onClearCover}
              onImageUpload={props.onImageUpload}
            />

            <PostTagSelector
              availableTags={props.availableTags}
              selectedTagIds={props.selectedTagIds}
              onToggleTag={props.onToggleTag}
            />
          </div>

          {/* Card 3: Preview de Compartilhamento */}
          <div className="bg-white rounded-xl border border-[#e2e8f0] p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#64748b]">
                Preview no Portal / WhatsApp
              </h3>
              <Globe size={14} className="text-[#64748b]" />
            </div>
            <div className="rounded-lg border border-[#e2e8f0] overflow-hidden bg-[#f4f6f9]">
              {props.coverPreview ? (
                <img
                  src={props.coverPreview}
                  alt="Preview da capa"
                  className="w-full h-32 object-cover"
                />
              ) : (
                <div className="w-full h-24 bg-slate-200/70 flex items-center justify-center text-xs text-[#64748b]">
                  Sem imagem de capa
                </div>
              )}
              <div className="p-3 space-y-1 bg-white">
                <p className="text-[11px] font-semibold text-[#2993ed] truncate">
                  csfa.com.br/noticias/{props.slug || "slug-da-materia"}
                </p>
                <p className="text-xs font-bold text-[#0f1e36] line-clamp-2">
                  {props.title || "Título da postagem aparecerá aqui"}
                </p>
                <p className="text-xs text-[#64748b] line-clamp-2">
                  {props.excerpt || "Resumo da notícia exibido nos cards e compartilhamentos."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
