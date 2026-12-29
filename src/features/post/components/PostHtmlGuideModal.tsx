import { X } from "lucide-react";

interface PostHtmlGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const HTML_TAGS_GUIDE = [
  { tag: "<p>Texto aqui</p>", desc: "Parágrafo normal de texto." },
  { tag: "<h2>Subtítulo Principal</h2>", desc: "Seção principal dentro da matéria." },
  { tag: "<h3>Subtítulo Menor</h3>", desc: "Tópico secundário dentro de uma seção." },
  { tag: "<strong>Negrito</strong>", desc: "Destaca palavras ou frases importantes." },
  { tag: "<em>Itálico</em>", desc: "Ênfase sutil ou termos estrangeiros." },
  { tag: "<ul>\n  <li>Item 1</li>\n  <li>Item 2</li>\n</ul>", desc: "Lista com marcadores (pontos)." },
  { tag: "<ol>\n  <li>Passo 1</li>\n  <li>Passo 2</li>\n</ol>", desc: "Lista numerada em sequência." },
  { tag: "<blockquote>Frase ou depoimento</blockquote>", desc: "Bloco de citação destacado com barra lateral azul." },
  { tag: '<a href="https://..." target="_blank">Texto do link</a>', desc: "Link clicável para página externa ou interna." },
  { tag: '<img src="https://..." alt="Descrição" />', desc: "Imagem avulsa incorporada no meio do artigo." },
];

export function PostHtmlGuideModal({ isOpen, onClose }: PostHtmlGuideModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0f1e36]/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-[#e2e8f0] overflow-hidden text-left"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#e2e8f0] flex items-center justify-between bg-gray-50/70">
          <div>
            <h3 className="text-sm font-black text-[#0f1e36]">
              Guia Rápido de Tags HTML para Artigos
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Use a barra de formatação ou escreva diretamente as tags abaixo no corpo da matéria.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-[#64748b] hover:text-gray-700 hover:bg-gray-100"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-3">
          {HTML_TAGS_GUIDE.map((item) => (
            <div
              key={item.tag}
              className="p-3 rounded-lg border border-[#e2e8f0] bg-gray-50/60 flex flex-col gap-1.5"
            >
              <p className="text-xs font-semibold text-[#0f1e36]">{item.desc}</p>
              <pre className="text-[11px] font-mono bg-white border border-gray-200 rounded-xl px-3 py-2 text-sky-700 overflow-x-auto">
                {item.tag}
              </pre>
            </div>
          ))}

          <div className="p-3.5 rounded-lg bg-sky-50 border border-sky-200 text-xs text-[#0f1e36] leading-relaxed">
            <strong>Dica para Eventos:</strong> Ao marcar a opção{" "}
            <em>&ldquo;Esta postagem é a cobertura de um Evento Escolar&rdquo;</em>, você pode enviar várias fotos pela{" "}
            <strong>Biblioteca de Imagens do Evento</strong> logo abaixo — o sistema gera automaticamente a galeria com miniaturas no site.
          </div>
        </div>
      </div>
    </div>
  );
}
