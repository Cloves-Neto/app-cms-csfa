import { Outlet } from "react-router-dom";

/**
 * Layout de Autenticação Split-Screen (Design System CSFA CMS).
 * Painel Esquerdo: Identidade institucional marinho (#0f1e36) com acentos ciano (#44abff).
 * Painel Direito: Canvas slate-50 com card branco padronizado (rounded-3xl).
 */
export function AuthLayout() {
  return (
    <div className="min-h-screen w-full flex bg-white text-[#0f1e36]">
      {/* Painel Esquerdo: Institucional CSFA (Desktop) */}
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

        {/* Topo: Identidade textual CSFA (sem logo) */}
        <div className="relative z-10">
          <span className="font-black text-lg tracking-tight block leading-none text-white">
            CSFA
          </span>
          <span className="text-xs font-semibold text-[#44abff] tracking-wide block mt-1">
            Colégio São Francisco de Assis
          </span>
        </div>

        {/* Centro: Mensagem Institucional */}
        <div className="relative z-10 max-w-md space-y-4">
          <h1 className="text-3xl xl:text-4xl font-black tracking-tight leading-tight text-white">
            Painel Administrativo CSFA
          </h1>
          <p className="text-sm xl:text-base text-slate-300 leading-relaxed">
            Gestão editorial, agenda escolar, atendimento e comunicação integrada do Colégio São
            Francisco de Assis em um ambiente seguro e unificado.
          </p>
        </div>

        {/* Rodapé institucional */}
        <div className="relative z-10 text-xs text-slate-400">
          © {new Date().getFullYear()} Colégio São Francisco de Assis
        </div>
      </div>

      {/* Painel Direito: Formulário direto sobre fundo branco (sem card) */}
      <div className="flex-1 flex flex-col justify-center items-center px-6 sm:px-10 py-10 bg-white">
        <div className="w-full max-w-sm">
          {/* Logo completo centralizado no topo do formulário */}
          <div className="mb-7 flex flex-col items-center text-center">
            <img
              src="/logo-blue.svg"
              alt="Colégio São Francisco de Assis"
              className="h-24 w-auto object-contain mb-6"
            />
            <h2 className="text-2xl font-black tracking-tight text-[#0f1e36]">Entrar no CMS</h2>
            <p className="text-sm text-slate-500 mt-1.5">
              Use suas credenciais institucionais para acessar o painel.
            </p>
          </div>

          <Outlet />

          <div className="mt-8 pt-5 border-t border-slate-100 text-center">
            <p className="text-xs font-medium text-slate-500">
              Problemas no acesso? Contate o suporte de TI.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
