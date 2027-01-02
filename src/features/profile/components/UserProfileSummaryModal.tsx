import { useEffect, useState } from "react";
import { BookOpen, FileCheck, FileText, Mail, Phone, Users, X } from "lucide-react";
import { profileService } from "../services/profile.service";
import type { UserProfileSummary } from "../types/profile.types";

export function UserProfileSummaryModal({
  userId,
  onClose,
}: {
  userId: string | null;
  onClose: () => void;
}) {
  const [data, setData] = useState<UserProfileSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      setData(null);
      return;
    }
    let active = true;
    setLoading(true);
    setError(null);
    profileService
      .getUserSummary(userId)
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err: any) => {
        if (active) setError(err?.message || "Não foi possível carregar o perfil.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [userId]);

  if (!userId) return null;

  const initials =
    data?.name
      ?.split(" ")
      .slice(0, 2)
      .map((p) => p[0])
      .join("")
      .toUpperCase() || "U";

  return (
    <div className="fixed inset-0 z-50 bg-[#0f1e36]/55 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 border border-gray-200 shadow-2xl max-h-[88vh] overflow-y-auto space-y-5">
        <div className="flex items-start justify-between gap-3">
          {loading ? (
            <p className="text-xs font-bold text-gray-500">Carregando perfil...</p>
          ) : error ? (
            <p className="text-xs font-bold text-rose-600">{error}</p>
          ) : data ? (
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-14 h-14 rounded-2xl bg-[#0f1e36] text-[#44abff] flex items-center justify-center text-lg font-black overflow-hidden shrink-0">
                {data.imageUrl ? (
                  <img src={data.imageUrl} alt={data.name} className="w-full h-full object-cover" />
                ) : (
                  initials
                )}
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-black text-[#0f1e36] truncate">{data.name}</h3>
                <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                  <span className="px-2 py-0.5 rounded-full bg-[#0f1e36] text-white text-[10px] font-bold">
                    {data.customRoleName || data.role}
                  </span>
                  {data.jobTitle && (
                    <span className="text-xs text-gray-500 font-semibold truncate">{data.jobTitle}</span>
                  )}
                </div>
              </div>
            </div>
          ) : null}

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-gray-400 hover:bg-gray-100 cursor-pointer shrink-0"
          >
            <X size={17} />
          </button>
        </div>

        {data && !loading && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-slate-50 border border-gray-200/80 text-xs">
                <Mail size={14} className="text-[#44abff] shrink-0" />
                <span className="font-semibold text-[#0f1e36] truncate">{data.email}</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-slate-50 border border-gray-200/80 text-xs">
                <Phone size={14} className="text-[#44abff] shrink-0" />
                <span className="font-semibold text-[#0f1e36] truncate">
                  {data.phone || "Ramal / telefone não informado"}
                </span>
              </div>
            </div>

            {data.bio && (
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-gray-200/80">
                <p className="text-[10px] font-black uppercase tracking-wider text-gray-400 mb-1">Bio</p>
                <p className="text-xs text-gray-700 leading-relaxed whitespace-pre-line">{data.bio}</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 rounded-2xl bg-sky-50/70 border border-sky-200/70 flex items-center justify-between">
                <span className="text-xs font-bold text-[#00629e] flex items-center gap-1.5">
                  <FileText size={14} /> Posts
                </span>
                <span className="text-base font-black text-[#0f1e36] tabular-nums">{data.postsCount}</span>
              </div>
              <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200/70 flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
                  <FileCheck size={14} /> Provas
                </span>
                <span className="text-base font-black text-[#0f1e36] tabular-nums">{data.examsCount}</span>
              </div>
            </div>

            {(data.subjects.length > 0 || data.classGroups.length > 0) && (
              <div className="space-y-3">
                {data.subjects.length > 0 && (
                  <div>
                    <p className="text-[11px] font-black uppercase tracking-wider text-gray-400 flex items-center gap-1.5 mb-1.5">
                      <BookOpen size={12} className="text-[#44abff]" /> Matérias
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {data.subjects.map((s, i) => (
                        <span
                          key={i}
                          className="px-2.5 py-1 rounded-xl bg-slate-100 text-[#0f1e36] text-[11px] font-bold"
                        >
                          {s.subjectName} <span className="text-gray-500 font-medium">({s.gradeName})</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {data.classGroups.length > 0 && (
                  <div>
                    <p className="text-[11px] font-black uppercase tracking-wider text-gray-400 flex items-center gap-1.5 mb-1.5">
                      <Users size={12} className="text-[#44abff]" /> Turmas
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {data.classGroups.map((cg) => (
                        <span
                          key={cg.id}
                          className="px-2.5 py-1 rounded-xl bg-white border border-gray-200 text-[#0f1e36] text-[11px] font-bold"
                        >
                          {cg.gradeName} • {cg.name} ({cg.shift})
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {data.recentPosts.length > 0 && (
              <div>
                <p className="text-[11px] font-black uppercase tracking-wider text-gray-400 mb-1.5">
                  Posts Recentes
                </p>
                <div className="space-y-1.5">
                  {data.recentPosts.map((post) => (
                    <div
                      key={post.id}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-gray-200/70 text-xs"
                    >
                      <span className="font-bold text-[#0f1e36] truncate">{post.title}</span>
                      <span className="text-[10px] font-bold text-gray-500 shrink-0">{post.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {data.recentExams.length > 0 && (
              <div>
                <p className="text-[11px] font-black uppercase tracking-wider text-gray-400 mb-1.5">
                  Provas Recentes
                </p>
                <div className="space-y-1.5">
                  {data.recentExams.map((exam) => (
                    <div
                      key={exam.id}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-gray-200/70 text-xs"
                    >
                      <span className="font-bold text-[#0f1e36] truncate">{exam.title}</span>
                      <span className="text-[10px] font-semibold text-gray-500 shrink-0">
                        {[exam.gradeName, exam.subjectName].filter(Boolean).join(" • ")}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
