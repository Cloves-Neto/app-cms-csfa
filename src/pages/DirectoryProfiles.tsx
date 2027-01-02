import { useEffect, useMemo, useState } from "react";
import { Mail, Phone, Search, User, Users } from "lucide-react";
import { CardsSkeleton, EmptyState } from "@/components/common";
import {
  profileService,
  UserProfileSummaryModal,
  type DirectoryProfileItem,
} from "@/features/profile";

export default function DirectoryProfilesPage() {
  const [items, setItems] = useState<DirectoryProfileItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  useEffect(() => {
    setIsLoading(true);
    profileService
      .getDirectory()
      .then((res) => setItems(res))
      .finally(() => setIsLoading(false));
  }, []);

  const roles = useMemo(() => {
    const set = new Set(items.map((i) => i.customRoleName || i.role));
    return Array.from(set).sort();
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const roleLabel = item.customRoleName || item.role;
      if (roleFilter && roleLabel !== roleFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        (item.phone || "").toLowerCase().includes(q) ||
        (item.jobTitle || "").toLowerCase().includes(q) ||
        roleLabel.toLowerCase().includes(q)
      );
    });
  }, [items, search, roleFilter]);

  return (
    <div className="space-y-5 sm:space-y-6 pb-12 overflow-y-auto pr-1">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-[#0f1e36] flex items-center gap-2">
            <Users size={22} className="text-[#44abff]" />
            <span>Perfis & Ramais da Equipe</span>
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Consulte ramais, telefones, e-mails, cargos e o resumo de atuação de cada colaborador.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar nome, ramal, e-mail..."
              className="pl-8 pr-3 py-2 rounded-xl bg-white border border-gray-200 text-xs font-semibold text-[#0f1e36] w-56 sm:w-64"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white border border-gray-200 text-xs font-bold text-[#0f1e36]"
          >
            <option value="">Todos os Perfis</option>
            {roles.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
      </div>

      {isLoading ? (
        <CardsSkeleton count={6} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="Nenhum colaborador encontrado"
          description="Tente ajustar o termo de busca ou o filtro de perfil."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((item) => {
            const initials =
              item.name
                .split(" ")
                .slice(0, 2)
                .map((p) => p[0])
                .join("")
                .toUpperCase() || "U";
            return (
              <div
                key={item.id}
                className="bg-white rounded-3xl border border-gray-200/80 p-5 shadow-xs hover:border-[#44abff]/60 transition-all flex flex-col gap-3.5"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#0f1e36] text-[#44abff] flex items-center justify-center text-sm font-black overflow-hidden shrink-0">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                    ) : (
                      initials
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-black text-[#0f1e36] truncate">{item.name}</h3>
                    <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                      <span className="px-2 py-0.5 rounded-full bg-[#0f1e36] text-white text-[10px] font-bold">
                        {item.customRoleName || item.role}
                      </span>
                      {item.jobTitle && (
                        <span className="text-[11px] text-gray-500 truncate">{item.jobTitle}</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs text-gray-600">
                  <p className="flex items-center gap-2 truncate">
                    <Phone size={13} className="text-[#44abff] shrink-0" />
                    <span className="font-semibold text-[#0f1e36] truncate">
                      {item.phone || "Ramal / telefone não informado"}
                    </span>
                  </p>
                  <p className="flex items-center gap-2 truncate">
                    <Mail size={13} className="text-[#44abff] shrink-0" />
                    <span className="truncate">{item.email}</span>
                  </p>
                </div>

                <div className="pt-2 border-t border-gray-100 flex items-center justify-between gap-2 mt-auto">
                  <span className="text-[11px] text-gray-400 font-semibold">
                    {item.postsCount} posts • {item.examsCount} provas
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedUserId(item.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-[#0f1e36] hover:text-white text-xs font-bold text-[#0f1e36] cursor-pointer transition-colors"
                  >
                    <User size={13} />
                    <span>Ver perfil</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <UserProfileSummaryModal
        userId={selectedUserId}
        onClose={() => setSelectedUserId(null)}
      />
    </div>
  );
}
