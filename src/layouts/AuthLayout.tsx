import { Outlet } from "react-router-dom";
import { GraduationCap } from "lucide-react";

/**
 * Layout de Autenticação Split-Screen (Design System CSFA CMS).
 * Painel Esquerdo: Identidade institucional marinho (#0f1e36) limpa.
 * Painel Direito: Fundo branco limpo com formulário direto (sem card).
 */
export function AuthLayout() {
  return (
    <div className="min-h-screen w-full flex bg-white text-[#0f1e36]">
      {/* Painel Esquerdo: Institucional CSFA */}
      <div className="hidden lg:flex lg:w-[45%] relative overflow-hidden bg-[#0f1e36] text-white flex-col justify-between p-12 xl:p-16">
        {/* Acentos geométricos sutis em ciano */}
        <div
          className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#44abff]/15 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-32 -right-20 w-[420px] h-[420px] rounded-full bg-[#44abff]/10 blur-3xl"
          aria-hidden="true"
        />

        {/* Topo: Logo CSFA */}
        <div className="relative z-10 flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-lg bg-white/10 border border-[#44abff]/30 flex items-center justify-center shadow-lg shadow-black/15 shrink-0">
            <img
              src="/logo-white.svg"
              alt="Logo CSFA"
              className="w-8 h-8 object-contain"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
            <GraduationCap
              size={24}
              className="text-[#44abff] hidden [img[style*='display: none']~&]:block"
            />
          </div>
          <div>
            <span className="font-black text-lg tracking-tight block leading-none">CSFA</span>
            <span className="text-xs font-semibold text-[#44abff] tracking-wide block mt-1">
              Colégio São Francisco de Assis
            </span>
          </div>
        </div>

        {/* Centro: Mensagem Institucional */}
        <div className="relative z-10 max-w-md space-y-4">
          <h1 className="text-3xl xl:text-4xl font-black tracking-tight leading-tight">
            Painel Administrativo CSFA
          </h1>
          <p className="text-sm xl:text-base text-slate-300 leading-relaxed">
            Gestão editorial, agenda escolar, atendimento e comunicação integrada do Colégio São
            Francisco de Assis em um ambiente seguro e unificado.
          </p>
        </div>

        {/* Espaçador inferior para equilíbrio vertical */}
        <div className="relative z-10 text-xs text-slate-400">
          © {new Date().getFullYear()} Colégio São Francisco de Assis
        </div>
      </div>

      {/* Painel Direito: Formulário direto sobre fundo branco */}
      <div className="flex-1 flex flex-col justify-center items-center px-6 sm:px-10 py-10 bg-white">
        {/* Marca compacta em telas menores (< lg) */}
        <div className="flex lg:hidden items-center gap-3 mb-8">
          <div className="w-11 h-11 rounded-lg bg-[#0f1e36] border border-[#44abff]/30 flex items-center justify-center shadow-md">
            <img src="/logo-white.svg" alt="Logo CSFA" className="w-7 h-7 object-contain" />
          </div>
          <div>
            <span className="font-black text-base text-[#0f1e36] block leading-none">CSFA CMS</span>
            <span className="text-xs font-semibold text-[#64748b]">
              Colégio São Francisco de Assis
            </span>
          </div>
        </div>

        <div className="w-full max-w-sm">
          <div className="mb-7">
            <h2 className="text-2xl font-black tracking-tight text-[#0f1e36]">Entrar no CMS</h2>
            <p className="text-sm text-[#64748b] mt-1.5">
              Use suas credenciais institucionais para acessar o painel.
            </p>
          </div>

          <Outlet />

          <div className="mt-8 pt-5 border-t border-slate-100 text-center">
            <p className="text-xs text-[#64748b]">
              Problemas no acesso? Contate o suporte de TI:{" "}
              <a
                href="mailto:suporte@csfa.com.br"
                className="font-semibold text-[#0f1e36] hover:text-[#2993ed] transition-colors"
              >
                suporte@csfa.com.br
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
