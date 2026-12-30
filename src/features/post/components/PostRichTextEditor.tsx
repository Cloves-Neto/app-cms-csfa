import { useEffect, useRef, useState } from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Heading2,
  Heading3,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  Pilcrow,
  Quote,
  Redo2,
  RemoveFormatting,
  Underline,
  Undo2,
} from "lucide-react";
import { PostInsertLinkModal } from "./PostInsertLinkModal";
import { PostInsertImageModal } from "./PostInsertImageModal";

interface PostRichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
}

export function PostRichTextEditor({ value, onChange }: PostRichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const isInternalChange = useRef(false);

  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [selectedLinkText, setSelectedLinkText] = useState("");
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (isInternalChange.current) {
      isInternalChange.current = false;
      return;
    }
    if (el.innerHTML !== value) {
      el.innerHTML = value || "";
    }
  }, [value]);

  const emitChange = () => {
    const el = editorRef.current;
    if (!el) return;
    isInternalChange.current = true;
    onChange(el.innerHTML);
  };

  const saveSelection = () => {
    const el = editorRef.current;
    const sel = window.getSelection();
    if (el && sel && sel.rangeCount > 0) {
      const range = sel.getRangeAt(0);
      if (el.contains(range.commonAncestorContainer)) {
        savedRangeRef.current = range.cloneRange();
        return;
      }
    }
    savedRangeRef.current = null;
  };

  const insertHtmlAtCursor = (html: string) => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();

    const sel = window.getSelection();
    if (sel) {
      sel.removeAllRanges();
      if (savedRangeRef.current && el.contains(savedRangeRef.current.commonAncestorContainer)) {
        sel.addRange(savedRangeRef.current);
      } else {
        const endRange = document.createRange();
        endRange.selectNodeContents(el);
        endRange.collapse(false);
        sel.addRange(endRange);
      }
    }

    const before = el.innerHTML;
    const inserted = document.execCommand("insertHTML", false, html);
    if (!inserted || el.innerHTML === before) {
      el.innerHTML = `${el.innerHTML}${html}`;
    }
    emitChange();
  };

  const execCmd = (command: string, commandValue?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, commandValue);
    emitChange();
  };

  const openLinkModal = () => {
    saveSelection();
    const sel = window.getSelection();
    setSelectedLinkText(sel ? sel.toString() : "");
    setIsLinkModalOpen(true);
  };

  const openImageModal = () => {
    saveSelection();
    setIsImageModalOpen(true);
  };

  const handleInsertLink = ({
    url,
    text,
    openInNewTab,
  }: {
    url: string;
    text: string;
    openInNewTab: boolean;
  }) => {
    const targetAttr = openInNewTab ? ' target="_blank" rel="noopener noreferrer"' : "";
    const html = `<a href="${url}"${targetAttr} style="color:#2993ed;text-decoration:underline;font-weight:600;">${text}</a>&nbsp;`;
    insertHtmlAtCursor(html);
  };

  const handleInsertImage = ({
    src,
    alt,
    caption,
  }: {
    src: string;
    alt: string;
    caption: string;
  }) => {
    const captionHtml = caption
      ? `<figcaption style="font-size:12px;color:#64748b;text-align:center;margin-top:6px;">${caption}</figcaption>`
      : "";
    const html = `<figure style="margin:16px 0;"><img src="${src}" alt="${alt}" style="max-width:100%;border-radius:12px;display:block;margin:0 auto;" />${captionHtml}</figure><p><br></p>`;
    insertHtmlAtCursor(html);
  };

  const toolbarGroups = [
    [
      { label: "Negrito", icon: Bold, onClick: () => execCmd("bold") },
      { label: "Itálico", icon: Italic, onClick: () => execCmd("italic") },
      { label: "Sublinhado", icon: Underline, onClick: () => execCmd("underline") },
      { label: "Limpar formatação", icon: RemoveFormatting, onClick: () => execCmd("removeFormat") },
    ],
    [
      { label: "Título", icon: Heading2, onClick: () => execCmd("formatBlock", "<h2>") },
      { label: "Subtítulo", icon: Heading3, onClick: () => execCmd("formatBlock", "<h3>") },
      { label: "Parágrafo", icon: Pilcrow, onClick: () => execCmd("formatBlock", "<p>") },
      { label: "Citação", icon: Quote, onClick: () => execCmd("formatBlock", "<blockquote>") },
    ],
    [
      { label: "Lista", icon: List, onClick: () => execCmd("insertUnorderedList") },
      { label: "Lista Numerada", icon: ListOrdered, onClick: () => execCmd("insertOrderedList") },
      { label: "Alinhar à esquerda", icon: AlignLeft, onClick: () => execCmd("justifyLeft") },
      { label: "Centralizar", icon: AlignCenter, onClick: () => execCmd("justifyCenter") },
      { label: "Alinhar à direita", icon: AlignRight, onClick: () => execCmd("justifyRight") },
    ],
    [
      { label: "Inserir Link", icon: Link2, onClick: openLinkModal, showLabel: true },
      { label: "Inserir Imagem", icon: ImageIcon, onClick: openImageModal, showLabel: true },
    ],
    [
      { label: "Desfazer", icon: Undo2, onClick: () => execCmd("undo") },
      { label: "Refazer", icon: Redo2, onClick: () => execCmd("redo") },
    ],
  ];

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-bold text-[#0f1e36]">
          Conteúdo Completo do Artigo *
        </label>
        <span className="text-[11px] text-[#64748b] font-medium">
          Editor visual — selecione o texto e clique nos botões para formatar
        </span>
      </div>

      <div className="rounded-xl border border-[#e2e8f0] overflow-hidden bg-white focus-within:ring-2 focus-within:ring-[#44abff]/30 focus-within:border-[#44abff] transition-all">
        {/* Barra de Ferramentas estilo Word */}
        <div className="flex flex-wrap items-center gap-1 p-2 bg-slate-50/90 border-b border-[#e2e8f0]">
          {toolbarGroups.map((group, gIdx) => (
            <div
              key={gIdx}
              className={`flex items-center gap-0.5 ${
                gIdx > 0 ? "pl-1.5 ml-1 border-l border-slate-200" : ""
              }`}
            >
              {group.map((action) => {
                const IconComp = action.icon;
                return (
                  <button
                    key={action.label}
                    type="button"
                    title={action.label}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={action.onClick}
                    className="px-2 py-1.5 rounded-lg text-[#0f1e36] hover:bg-white hover:text-[#2993ed] hover:shadow-2xs text-[11px] font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <IconComp size={14} />
                    {"showLabel" in action && action.showLabel && (
                      <span className="hidden sm:inline">{action.label}</span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {/* Área Editável WYSIWYG */}
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={emitChange}
          onBlur={emitChange}
          data-placeholder="Comece a escrever sua notícia aqui... Use os botões acima para formatar títulos, negrito, listas, links e imagens."
          className="min-h-[300px] max-h-[520px] overflow-y-auto p-5 text-sm text-[#0f1e36] leading-relaxed focus:outline-none prose prose-sm max-w-none [&_h2]:text-xl [&_h2]:font-black [&_h2]:text-[#0f1e36] [&_h2]:mt-4 [&_h2]:mb-2 [&_h3]:text-base [&_h3]:font-bold [&_h3]:text-[#0f1e36] [&_h3]:mt-3 [&_h3]:mb-1.5 [&_blockquote]:border-l-4 [&_blockquote]:border-[#44abff] [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-slate-600 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 empty:before:content-[attr(data-placeholder)] empty:before:text-slate-400 empty:before:pointer-events-none"
        />
      </div>

      <PostInsertLinkModal
        isOpen={isLinkModalOpen}
        initialText={selectedLinkText}
        onClose={() => setIsLinkModalOpen(false)}
        onInsert={handleInsertLink}
      />

      <PostInsertImageModal
        isOpen={isImageModalOpen}
        onClose={() => setIsImageModalOpen(false)}
        onInsert={handleInsertImage}
      />
    </div>
  );
}
