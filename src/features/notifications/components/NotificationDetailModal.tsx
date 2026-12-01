import type { AppNotification } from "../services/notification.service";
import { getNotificationTypeIcon } from "./NotificationHeader";

interface NotificationDetailModalProps {
  notification: AppNotification | null;
  onClose: () => void;
}

export function NotificationDetailModal({ notification, onClose }: NotificationDetailModalProps) {
  if (!notification) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#0f1e36]/40 backdrop-blur-xs" onClick={onClose} />
      <div className="relative bg-white rounded-3xl shadow-2xl border border-gray-100 w-full max-w-lg max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-6 border-b border-gray-50 bg-gray-50/50 rounded-t-3xl shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white border border-gray-100 shadow-xs flex items-center justify-center shrink-0">
              {getNotificationTypeIcon(notification.type)}
            </div>
            <div>
              <h3 className="font-black text-[#0f1e36]">{notification.title}</h3>
              <p className="text-xs text-gray-400 font-medium">
                Enviado em {new Date(notification.createdAt).toLocaleString("pt-BR")}
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 overflow-y-auto min-h-0 text-[#0f1e36] text-sm leading-relaxed whitespace-pre-wrap">
          {notification.message}

          {notification.attachmentUrl && (
            <div className="mt-6 pt-4 border-t border-gray-100">
              <h4 className="text-xs font-bold text-[#0f1e36] mb-2 flex items-center gap-2">
                📎 Anexo ({notification.attachmentType || "Arquivo"})
              </h4>
              {notification.attachmentType === "IMAGE" ? (
                <img src={notification.attachmentUrl} alt="Anexo" className="max-w-full rounded-2xl border border-gray-200 shadow-sm" />
              ) : (
                <a
                  href={notification.attachmentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-gray-50 hover:bg-gray-100 text-[#0f1e36] text-xs font-bold rounded-xl transition-colors border border-gray-200"
                >
                  Abrir Anexo
                </a>
              )}
            </div>
          )}

          {notification.actionUrl && (
            <div className="mt-6">
              <a
                href={notification.actionUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center w-full px-6 py-3 bg-[#0f1e36] text-white font-bold text-sm rounded-2xl hover:bg-[#0f1e36]/90 transition-colors shadow-md"
              >
                Acessar Link Adicional
              </a>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-gray-50 flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-gray-100 text-[#0f1e36] font-bold text-xs rounded-xl hover:bg-gray-200 transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
