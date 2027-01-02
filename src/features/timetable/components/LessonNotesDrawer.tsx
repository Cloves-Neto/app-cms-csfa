import { useState, type FormEvent } from "react";
import { StickyNote, Trash2, X, Plus } from "lucide-react";
import type {
  ClassScheduleSlot,
  ScheduleNoteType,
  TeacherScheduleNote,
} from "../types/timetable.types";

interface LessonNotesDrawerProps {
  activeLesson: { slot: ClassScheduleSlot; lessonDate: string } | null;
  notes: TeacherScheduleNote[];
  onClose: () => void;
  onAddNote: (data: {
    slotId: string;
    lessonDate: string;
    noteType: ScheduleNoteType;
    title?: string | null;
    content: string;
  }) => Promise<void>;
  onDeleteNote: (noteId: string) => Promise<void>;
}

const NOTE_TYPES: { key: ScheduleNoteType; label: string }[] = [
  { key: "ATIVIDADE", label: "Atividade" },
  { key: "PROVA", label: "Avaliação / Prova" },
  { key: "MATERIAL", label: "Material / Recurso" },
  { key: "LEMBRETE", label: "Lembrete" },
  { key: "OBSERVACAO", label: "Observação" },
];

export function LessonNotesDrawer({
  activeLesson,
  notes,
  onClose,
  onAddNote,
  onDeleteNote,
}: LessonNotesDrawerProps) {
  const [noteType, setNoteType] = useState<ScheduleNoteType>("ATIVIDADE");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);

  if (!activeLesson) return null;

  const { slot, lessonDate } = activeLesson;
  const lessonNotes = notes.filter(
    (n) => n.slotId === slot.id && n.lessonDate.slice(0, 10) === lessonDate
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    setSaving(true);
    try {
      await onAddNote({
        slotId: slot.id,
        lessonDate,
        noteType,
        title: title.trim() || null,
        content: content.trim(),
      });
      setTitle("");
      setContent("");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0f1e36]/50 backdrop-blur-xs flex justify-end" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white h-full shadow-2xl border-l border-gray-200 flex flex-col"
      >
        <div className="p-5 border-b border-gray-200 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-[#44abff] uppercase">
              Aula em {lessonDate.split("-").reverse().join("/")} • {slot.startTime}–{slot.endTime}
            </span>
            <h3 className="text-base font-black text-[#0f1e36]">
              {slot.subject.name} — {slot.classGroup.grade.name} ({slot.classGroup.name})
            </h3>
            <p className="text-xs text-gray-500">{slot.room || slot.classGroup.defaultRoom || "Sala padrão"}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-full text-gray-400 hover:bg-gray-100">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <form onSubmit={handleSubmit} className="p-4 rounded-2xl bg-slate-50 border border-gray-200/80 space-y-3">
            <p className="text-xs font-black text-[#0f1e36] flex items-center gap-1.5">
              <StickyNote size={14} className="text-[#44abff]" /> Nova Anotação / Lembrete da Aula
            </p>
            <div className="flex flex-wrap gap-1.5">
              {NOTE_TYPES.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setNoteType(t.key)}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-bold cursor-pointer ${
                    noteType === t.key ? "bg-[#0f1e36] text-white" : "bg-white border border-gray-200 text-gray-600"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Título opcional (ex: Trazer lista impressa)"
              className="w-full px-3 py-2 rounded-xl bg-white border border-gray-200 text-xs text-[#0f1e36]"
            />
            <textarea
              required
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Descreva a atividade, observação ou conteúdo planejado para este dia..."
              className="w-full px-3 py-2 rounded-xl bg-white border border-gray-200 text-xs text-[#0f1e36]"
            />
            <button
              type="submit"
              disabled={saving}
              className="w-full py-2.5 rounded-xl bg-[#0f1e36] text-white text-xs font-bold hover:bg-[#0f1e36]/90 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus size={14} /> {saving ? "Salvando..." : "Salvar Anotação no Quadro"}
            </button>
          </form>

          <div className="space-y-2.5">
            <p className="text-[11px] font-bold uppercase text-gray-400">
              Anotações Registradas para Este Dia ({lessonNotes.length})
            </p>
            {lessonNotes.length === 0 ? (
              <p className="text-xs text-gray-400 py-4 text-center">Nenhuma observação cadastrada para esta data.</p>
            ) : (
              lessonNotes.map((n) => (
                <div key={n.id} className="p-3.5 rounded-2xl border border-gray-200 bg-white space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded-lg bg-[#44abff]/15 text-[#0f1e36] text-[10px] font-black">
                      {n.noteType}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteNote(n.id)}
                      className="text-gray-400 hover:text-rose-600 p-1 cursor-pointer"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                  {n.title && <p className="text-xs font-bold text-[#0f1e36]">{n.title}</p>}
                  <p className="text-xs text-gray-600 whitespace-pre-wrap">{n.content}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
