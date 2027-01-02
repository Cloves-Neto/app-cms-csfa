import { BookOpen, Check, GraduationCap, KeyRound } from "lucide-react";
import {
  TEACHING_SEGMENT_OPTIONS,
  type AcademicGradeOption,
} from "../types/profile.types";

interface ProfileAcademicAndSecurityProps {
  showAcademic: boolean;
  gradesCatalog: AcademicGradeOption[];
  teachingSegments: string[];
  assignments: Array<{ gradeId: string; subjectId: string }>;
  onToggleSegment: (segmentKey: string) => void;
  onToggleAssignment: (gradeId: string, subjectId: string) => void;
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
  onCurrentPasswordChange: (v: string) => void;
  onNewPasswordChange: (v: string) => void;
  onConfirmPasswordChange: (v: string) => void;
}

export function ProfileAcademicAndSecurity(props: ProfileAcademicAndSecurityProps) {
  return (
    <div className="space-y-5">
      {props.showAcademic && (
        <div className="bg-white rounded-3xl border border-gray-200/80 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <GraduationCap size={19} className="text-[#44abff]" />
            <div>
              <h3 className="text-sm font-black text-[#0f1e36]">Atuação Docente — Segmentos & Disciplinas</h3>
              <p className="text-xs text-gray-500">
                Selecione os segmentos atendidos e quais matérias/séries você leciona.
              </p>
            </div>
          </div>

          <div>
            <p className="text-[11px] font-bold text-gray-500 uppercase mb-2">Segmentos Atendidos</p>
            <div className="flex flex-wrap gap-2">
              {TEACHING_SEGMENT_OPTIONS.map((seg) => {
                const active = props.teachingSegments.includes(seg.key);
                return (
                  <button
                    key={seg.key}
                    type="button"
                    onClick={() => props.onToggleSegment(seg.key)}
                    className={`px-3.5 py-2 rounded-2xl text-xs font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
                      active
                        ? "bg-[#0f1e36] text-white border-[#0f1e36]"
                        : "bg-slate-50 text-gray-600 border-gray-200 hover:bg-gray-100"
                    }`}
                  >
                    {active && <Check size={13} className="text-[#44abff]" />}
                    <span>{seg.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-[11px] font-bold text-gray-500 uppercase mb-2 flex items-center gap-1.5">
              <BookOpen size={13} /> Matérias Lecionadas por Série/Ano ({props.assignments.length} selecionadas)
            </p>
            {props.gradesCatalog.length === 0 ? (
              <p className="text-xs text-gray-400 italic">
                Nenhuma série/disciplina cadastrada na Matriz Curricular ainda.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-72 overflow-y-auto pr-1">
                {props.gradesCatalog.map((grade) => (
                  <div key={grade.id} className="p-3 rounded-2xl border border-gray-200/80 bg-slate-50/70 space-y-2">
                    <p className="text-xs font-black text-[#0f1e36]">
                      {grade.name}{" "}
                      {grade.segment && <span className="text-[10px] font-semibold text-gray-400">• {grade.segment}</span>}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {grade.subjects.map((subj) => {
                        const checked = props.assignments.some(
                          (a) => a.gradeId === grade.id && a.subjectId === subj.id
                        );
                        return (
                          <button
                            key={subj.id}
                            type="button"
                            onClick={() => props.onToggleAssignment(grade.id, subj.id)}
                            className={`px-2.5 py-1 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                              checked
                                ? "bg-[#44abff] text-[#0f1e36] shadow-xs"
                                : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-100"
                            }`}
                          >
                            {subj.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <div className="bg-white rounded-3xl border border-gray-200/80 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <KeyRound size={18} className="text-[#44abff]" />
          <div>
            <h3 className="text-sm font-black text-[#0f1e36]">Segurança & Alteração de Senha</h3>
            <p className="text-xs text-gray-500">Deixe em branco caso não deseje alterar sua senha atual.</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="password"
            value={props.currentPassword}
            onChange={(e) => props.onCurrentPasswordChange(e.target.value)}
            placeholder="Senha atual"
            className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-gray-200 text-xs text-[#0f1e36]"
          />
          <input
            type="password"
            value={props.newPassword}
            onChange={(e) => props.onNewPasswordChange(e.target.value)}
            placeholder="Nova senha (mín. 6 caracteres)"
            className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-gray-200 text-xs text-[#0f1e36]"
          />
          <input
            type="password"
            value={props.confirmPassword}
            onChange={(e) => props.onConfirmPasswordChange(e.target.value)}
            placeholder="Confirmar nova senha"
            className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-gray-200 text-xs text-[#0f1e36]"
          />
        </div>
      </div>
    </div>
  );
}
