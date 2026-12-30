import { Link } from "react-router-dom";
import { User, Calendar, Eye, Pencil, Trash2, ClipboardCheck } from "lucide-react";
import type { Post } from "../types/post.types";
import { PostStatusBadge } from "./PostStatusBadge";

interface PostTableRowProps {
  post: Post;
  canEdit: boolean;
  canDelete: boolean;
  isCoordinator: boolean;
  onToggleStatus: (id: string | number) => void;
  onDelete: (id: string | number) => void;
}

export function PostTableRow({
  post,
  canEdit,
  canDelete,
  isCoordinator,
  onToggleStatus,
  onDelete,
}: PostTableRowProps) {
  return (
    <tr className="hover:bg-gray-50/80 transition-colors group">
      {/* Title */}
      <td className="py-3.5 sm:py-4 px-4 sm:px-5 font-bold text-[#0f1e36]">
        <div className="space-y-0.5">
          <p className="text-xs sm:text-sm group-hover:text-[#44abff] transition-colors">
            {post.title}
          </p>
        </div>
      </td>

      {/* Author & Category */}
      <td className="py-3.5 sm:py-4 px-4 sm:px-5">
        <div className="space-y-1">
          <span className="text-gray-600 font-semibold flex items-center gap-1 text-xs">
            <User size={13} className="text-[#64748b]" />
            {post.author}
          </span>
          <span className="px-2.5 py-0.5 rounded-md bg-gray-100 border border-gray-200 text-xs font-bold text-[#0f1e36] inline-block">
            {post.category}
          </span>
        </div>
      </td>

      {/* Date */}
      <td className="py-3.5 sm:py-4 px-4 sm:px-5 text-gray-500 font-medium">
        <div className="flex items-center gap-1.5 text-xs sm:text-sm">
          <Calendar size={13} className="text-[#64748b]" />
          <span>{post.date}</span>
        </div>
      </td>

      {/* Views */}
      <td className="py-3.5 sm:py-4 px-4 sm:px-5 text-center font-semibold text-[#0f1e36]">
        <div className="flex items-center justify-center gap-1 text-xs sm:text-sm">
          <Eye size={13} className="text-[#64748b]" />
          <span>{post.views}</span>
        </div>
      </td>

      {/* Status */}
      <td className="py-3.5 sm:py-4 px-4 sm:px-5 text-center">
        <PostStatusBadge post={post} onToggleStatus={onToggleStatus} />
      </td>

      {/* Actions */}
      <td className="py-3.5 sm:py-4 px-4 sm:px-5 text-right">
        <div className="flex items-center justify-end gap-1.5">
          {canEdit && (
            <Link
              to={`/dashboard/posts/editar/${post.id}`}
              className="p-2 rounded-xl text-gray-500 hover:text-[#0f1e36] hover:bg-gray-100 transition-colors"
              title="Editar Postagem"
            >
              <Pencil size={16} />
            </Link>
          )}

          {isCoordinator && (
            <Link
              to="/dashboard/revisao"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-[#0f1e36] bg-slate-100 hover:bg-[#44abff]/15 transition-colors"
              title="Revisar na Fila de Revisão"
            >
              <ClipboardCheck size={14} className="text-[#44abff]" />
              <span>Revisar</span>
            </Link>
          )}

          {canDelete && (
            <button
              onClick={() => onDelete(post.id)}
              className="p-2 rounded-xl text-[#64748b] hover:text-rose-600 hover:bg-rose-50 transition-colors"
              title="Excluir Postagem"
            >
              <Trash2 size={16} />
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}
