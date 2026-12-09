import { useMemo, useRef, useState } from "react";
import {
  Bold,
  BookOpen,
  Code2,
  Columns2,
  Eye,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  Pilcrow,
  Quote,
} from "lucide-react";
import { PostHtmlGuideModal } from "./PostHtmlGuideModal";

interface PostRichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
}

type EditorViewMode = "edit" | "split" | "preview";

function sanitizePreviewHtml(html: string): string {
  if (!html) return "";
  return html
    .replace(/<script\b[\s\S]*?<\/script\s*>/gi, "")
    .replace(/<iframe\b[\s\S]*?<\/iframe\s*>/gi, "")
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");
}

export function PostRichTextEditor({ value, onChange }: PostRichTextEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [viewMode, setViewMode] = useState<EditorViewMode>("split");
  const [showGuide, setShowGuide] = useState(false);

  const previewHtml = useMemo(() => sanitizePreviewHtml(value), [value]);

  const applyWrap = (before: string, after: string, fallbackText: string) => {
    const el = textareaRef.current;
    if (!el) {
      onChange(`${value}${before}${fallbackText}${after}`);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end) || fallbackText;
    const nextValue = `${value.slice(0, start)}${before}${selected}${after}${value.slice(end)}`;
    onChange(nextValue);

    requestAnimationFrame(() => {
      el.focus();
      const cursorStart = start + before.length;
      el.setSelectionRange(cursorStart, cursorStart + selected.length);
    });
  };

  const insertLink = () => {
    const url = window.prompt("Digite a URL do link (ex: https://...):", "https://");
    if (!url) return;
    applyWrap(`<a href="${url}" target="_blank" rel="noopener noreferrer">`, "</a>", "texto do link");
  };

  const toolbarActions = [
    { label: "Negrito", icon: Bold, onClick: () => applyWrap("<strong>", "</strong>", "texto em negrito") },
    { label: "Itálico", icon: Italic, onClick: () => applyWrap("<em>", "</em>", "texto em itálico") },
    { label: "Subtítulo H2", icon: Heading2, onClick: () => applyWrap("\n<h2>", "</h2>\n", "Subtítulo da seção") },
    { label: "Subtítulo H3", icon: Heading3, onClick: () => applyWrap("\n<h3>", "</h3>\n", "Tópico") },
    { label: "Parágrafo", icon: Pilcrow, onClick: () => applyWrap("\n<p>", "</p>\n", "Escreva o parágrafo aqui.") },
    { label: "Lista", icon: List, onClick: () => applyWrap("\n<ul>\n  <li>", "</li>\n  <li>Item 2</li>\n</ul>\n", "Item 1") },
    { label: "Lista Numerada", icon: ListOrdered, onClick: () => applyWrap("\n<ol>\n  <li>", "</li>\n  <li>Passo 2</li>\n</ol>\n", "Passo 1") },
    { label: "Citação", icon: Quote, onClick: () => applyWrap("\n<blockquote>\n  ", "\n</blockquote>\n", "Citação destacada") },
    { label: "Inserir Link", icon: Link2, onClick: insertLink },
  ];

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-xs font-bold text-[#0f1e36]">
          Conteúdo Completo do Artigo *
        </label>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-gray-100 p-0.5 border border-gray-200">
            <button type="button" onClick={() => setViewMode("edit")} className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 ${viewMode === "edit" ? "bg-white text-[#0f1e36] shadow-xs" : "text-gray-500"}`}>
              <Code2 size={12} /> Editar
            </button>
            <button type="button" onClick={() => setViewMode("split")} className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 ${viewMode === "split" ? "bg-white text-[#0f1e36] shadow-xs" : "text-gray-500"}`}>
              <Columns2 size={12} /> Dividido
            </button>
            <button type="button" onClick={() => setViewMode("preview")} className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 ${viewMode === "preview" ? "bg-white text-[#0f1e36] shadow-xs" : "text-gray-500"}`}>
              <Eye size={12} /> Preview
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowGuide(true)}
            className="px-2.5 py-1.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-700 hover:bg-sky-100 text-[11px] font-bold flex items-center gap-1.5 transition-colors"
          >
            <BookOpen size={13} /> Guia de Tags HTML
          </button>
        </div>
      </div>

      {viewMode !== "preview" && (
        <div className="flex flex-wrap items-center gap-1 p-2 rounded-2xl bg-gray-50 border border-gray-200">
          {toolbarActions.map((action) => {
            const IconComp = action.icon;
            return (
              <button
                key={action.label}
                type="button"
                title={action.label}
                onClick={action.onClick}
                className="px-2.5 py-1.5 rounded-xl bg-white border border-gray-200 hover:border-[#44abff] hover:text-[#2993ed] text-[#0f1e36] text-[11px] font-semibold flex items-center gap-1 transition-colors"
              >
                <IconComp size={13} />
                <span className="hidden sm:inline">{action.label}</span>
              </button>
            );
          })}
        </div>
      )}

      <div className={`grid gap-3 ${viewMode === "split" ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1"}`}>
        {viewMode !== "preview" && (
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Use os botões acima para formatar ou escreva seu texto em HTML..."
            rows={13}
            required
            className="w-full text-xs p-4 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/30 focus:border-[#44abff] leading-relaxed font-mono text-[#0f1e36] bg-white"
          />
        )}

        {viewMode !== "edit" && (
          <div className="rounded-2xl border border-gray-200 bg-white p-4 min-h-[18rem] max-h-[26rem] overflow-y-auto">
            <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-2 pb-1.5 border-b border-gray-100">
              Pré-visualização do Artigo
            </div>
            {previewHtml.trim() ? (
              <div
                className="prose max-w-none text-xs text-slate-700"
                dangerouslySetInnerHTML={{ __html: previewHtml }}
              />
            ) : (
              <p className="text-xs text-gray-400 italic py-8 text-center">
                O preview do seu artigo aparecerá aqui em tempo real.
              </p>
            )}
          </div>
        )}
      </div>

      <PostHtmlGuideModal isOpen={showGuide} onClose={() => setShowGuide(false)} />
    </div>
  );
}
