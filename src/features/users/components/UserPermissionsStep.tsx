import type { ModuleKey, ModulePermission, PermissionLevel } from "../types/user.types";

export const CONFIGURABLE_MODULES: { key: ModuleKey; name: string; description: string; category: string }[] = [
  { key: "timetable", name: "Grade Horária & Quadro Docente", description: "Distribuição de aulas, turmas, salas e anotações (+3 meses)", category: "Acadêmico" },
  { key: "questions", name: "Banco de Questões", description: "Criação e consulta de questões por série e disciplina", category: "Acadêmico" },
  { key: "exams", name: "Provas & Avaliações", description: "Elaboração, revisão e impressão de provas A4", category: "Acadêmico" },
  { key: "curriculum", name: "Matriz Curricular", description: "Séries, disciplinas, tópicos e subtópicos", category: "Acadêmico" },
  { key: "chat", name: "Chat Interno & Status Online", description: "Mensagens instantâneas, grupos por setor e status MSN", category: "Comunicação" },
  { key: "notifications", name: "Central de Notificações", description: "Disparo de alertas e avisos internos em tempo real", category: "Comunicação" },
  { key: "agenda", name: "Agenda Escolar & Eventos", description: "Gerenciamento do calendário e programação escolar", category: "Operação" },
  { key: "materials", name: "Materiais Escolares", description: "Listas de materiais por série e segmento", category: "Operação" },
  { key: "submissions", name: "Atendimento & Leads", description: "Triagem de mensagens, currículos e matrículas", category: "Operação" },
  { key: "posts", name: "Postagens & Notícias", description: "Criação e revisão editorial de artigos do portal", category: "Portal" },
  { key: "banners", name: "Banners do Portal", description: "Carrossel e imagens rotativas da home", category: "Portal" },
  { key: "tags", name: "Tags & Categorias", description: "Organização e rotulagem do conteúdo", category: "Portal" },
  { key: "users", name: "Gestão de Usuários & TI", description: "Controle de acessos, senhas e permissões", category: "Administração" },
  { key: "roles", name: "Perfis & Roles Customizadas", description: "Criação de cargos dinâmicos e matrizes RBAC", category: "Administração" },
  { key: "logs", name: "Logs de Auditoria", description: "Consulta à trilha de ações do sistema", category: "Administração" },
];

interface UserPermissionsStepProps {
  permissions: ModulePermission[];
  onChange: (moduleKey: ModuleKey, level: PermissionLevel) => void;
}

export function UserPermissionsStep({ permissions, onChange }: UserPermissionsStepProps) {
  return (
    <div className="space-y-3 animate-in fade-in duration-200">
      <p className="text-xs text-gray-500">
        Configure o nível de privilégio explícito deste usuário em cada módulo (prevalece sobre o perfil base):
      </p>
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <div className="divide-y divide-gray-100">
          {CONFIGURABLE_MODULES.map((mod) => {
            const currentLevel =
              permissions.find((p) => p.moduleKey === mod.key)?.level || "none";

            return (
              <div
                key={mod.key}
                className="p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 hover:bg-gray-50/50"
              >
                <div>
                  <p className="text-xs font-bold text-[#0f1e36]">{mod.name}</p>
                  <p className="text-[11px] text-gray-500">{mod.description}</p>
                </div>

                <div className="flex items-center gap-1 shrink-0 self-end sm:self-center">
                  {(["none", "view", "editor", "full"] as PermissionLevel[]).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => onChange(mod.key, lvl)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase transition-all ${
                        currentLevel === lvl
                          ? lvl === "full"
                            ? "bg-purple-600 text-white"
                            : lvl === "editor"
                            ? "bg-blue-600 text-white"
                            : lvl === "view"
                            ? "bg-emerald-600 text-white"
                            : "bg-gray-600 text-white"
                          : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                      }`}
                    >
                      {lvl === "none" ? "Nenhum" : lvl === "view" ? "Leitura" : lvl === "editor" ? "Editor" : "Total"}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
