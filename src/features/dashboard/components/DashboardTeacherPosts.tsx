import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FileEdit, Plus, Clock, AlertTriangle, CheckCircle, Send } from "lucide-react";
import { postService } from "@/features/post/services/post.service";
import type { Post } from "@/features/post/types/post.types";
import { TableSkeleton, EmptyState } from "@/components/common";

export function DashboardTeacherPosts() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<
    "ALL" | "DRAFT" | "PENDING" | "RETURNED" | "PUBLISHED"
  >("ALL");

  const loadPosts = async () => {
    setIsLoading(true);
    const res = await postService.getMyPosts();
    setPosts(res);
    setIsLoading(false);
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const filteredPosts = posts.filter((p) => {
    if (activeTab === "ALL") return true;
    if (activeTab === "DRAFT") return p.status === "DRAFT";
    if (activeTab === "PENDING") return p.status === "PENDING_REVIEW";
    if (activeTab === "RETURNED") return p.status === "RETURNED";
    if (activeTab === "PUBLISHED") return p.status === "PUBLISHED" || p.published;
    return true;
  });

  const handleSubmitReview = async (post: Post) => {
    if (!confirm(`Enviar "${post.title}" para revisão da Coordenação?`)) return;
    try {
      await postService.submitReview(post.id);
      await loadPosts();
    } catch {
      alert("Erro ao enviar post para revisão.");
    }
  };

  return (
    <div className="bg-white rounded-xl border border-[#e2e8f0] shadow-[0_1px_2px_rgba(15,30,54,0.03)] flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-100 shrink-0">
        <div className="flex items-center gap-2">
          <FileEdit size={15} className="text-[#2993ed]" />
          <h3 className="font-bold text-sm text-[#0f1e36]">Minhas Postagens</h3>
        </div>

        <Link
          to="/dashboard/posts/novo"
          className="min-h-[34px] px-3 py-1.5 rounded-lg bg-[#0f1e36] text-white text-xs font-semibold hover:bg-[#1a3154] flex items-center gap-1.5 transition-colors"
        >
          <Plus size={14} className="text-[#44abff]" />
          <span>Nova Postagem</span>
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 px-4 py-2 border-b border-slate-100 overflow-x-auto text-xs font-semibold shrink-0">
        {[
          { id: "ALL", label: `Todos (${posts.length})` },
          {
            id: "RETURNED",
            label: `Devolvidos (${posts.filter((p) => p.status === "RETURNED").length})`,
            alert: posts.some((p) => p.status === "RETURNED"),
          },
          {
            id: "PENDING",
            label: `Em Revisão (${posts.filter((p) => p.status === "PENDING_REVIEW").length})`,
          },
          {
            id: "DRAFT",
            label: `Rascunhos (${posts.filter((p) => p.status === "DRAFT").length})`,
          },
          {
            id: "PUBLISHED",
            label: `Publicados (${posts.filter((p) => p.status === "PUBLISHED" || p.published).length})`,
          },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`px-2.5 py-1 rounded-md whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer tabular-nums ${
              activeTab === tab.id
                ? "bg-[#0f1e36] text-white"
                : "bg-slate-100 text-[#475569] hover:bg-slate-200"
            }`}
          >
            {tab.label}
            {tab.alert && <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
        {isLoading ? (
          <div className="p-4">
            <TableSkeleton rows={3} />
          </div>
        ) : filteredPosts.length === 0 ? (
          <EmptyState
            title="Nenhuma postagem"
            description="Nenhuma postagem encontrada nesta categoria."
          />
        ) : (
          filteredPosts.slice(0, 4).map((post) => {
            const isReturned = post.status === "RETURNED";
            const isPending = post.status === "PENDING_REVIEW";
            const isDraft = post.status === "DRAFT";
            const isPublished = post.status === "PUBLISHED" || post.published;

            return (
              <div key={post.id} className="px-4 py-3 text-left space-y-2 hover:bg-slate-50/70">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-xs sm:text-sm font-semibold text-[#0f1e36] truncate">
                        {post.title}
                      </h4>
                      {isReturned && (
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-1">
                          <AlertTriangle size={11} /> Devolvido
                        </span>
                      )}
                      {isPending && (
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#44abff]/10 text-[#00629e] border border-[#44abff]/30 flex items-center gap-1">
                          <Clock size={11} /> Em Revisão
                        </span>
                      )}
                      {isDraft && (
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-[#475569] border border-[#e2e8f0]">
                          Rascunho
                        </span>
                      )}
                      {isPublished && (
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                          <CheckCircle size={11} /> Publicado
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-[#64748b] tabular-nums block">{post.date}</span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {(isDraft || isReturned) && (
                      <>
                        <Link
                          to={`/dashboard/posts/editar/${post.id}`}
                          className="min-h-[34px] px-3 py-1.5 text-xs font-semibold text-[#0f1e36] bg-white border border-[#e2e8f0] hover:bg-slate-50 rounded-lg flex items-center transition-colors"
                        >
                          Editar
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleSubmitReview(post)}
                          className="min-h-[34px] px-3 py-1.5 text-xs font-semibold text-white bg-[#0f1e36] hover:bg-[#1a3154] rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <Send size={12} className="text-[#44abff]" />
                          <span>Enviar</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {isReturned && post.reviewNotes && (
                  <div className="p-2.5 rounded-lg bg-amber-50/80 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                    <AlertTriangle size={14} className="text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <strong className="font-semibold">Ajustes:</strong> {post.reviewNotes}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
