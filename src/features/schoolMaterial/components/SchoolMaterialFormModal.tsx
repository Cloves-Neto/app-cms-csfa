import type { ChangeEvent, FormEvent } from "react";
import { Check, UploadCloud, X } from "lucide-react";

interface SchoolMaterialFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  onTitleChange: (v: string) => void;
  academicYear: number;
  onAcademicYearChange: (v: number) => void;
  segment: string;
  onSegmentChange: (v: string) => void;
  grade: string;
  onGradeChange: (v: string) => void;
  fileUrl: string;
  onFileUrlChange: (v: string) => void;
  isUploading: boolean;
  isSaving: boolean;
  onFileUpload: (e: ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: FormEvent) => void;
}

export function SchoolMaterialFormModal(props: SchoolMaterialFormModalProps) {
  if (!props.isOpen) return null;

  return (
    <div className="fixed inset-0 bg-[#0f1e36]/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full border border-gray-100 shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200 text-left">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <div>
            <h2 className="text-base font-black text-[#0f1e36]">Nova Lista de Material</h2>
            <p className="text-xs text-gray-500">Cadastre individualmente uma lista de material escolar.</p>
          </div>
          <button onClick={props.onClose} className="p-2 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={props.onSubmit} className="p-6 overflow-y-auto space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Título da Lista</label>
            <input
              type="text"
              required
              value={props.title}
              onChange={(e) => props.onTitleChange(e.target.value)}
              className="w-full bg-gray-50 px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/40 text-sm text-[#0f1e36]"
              placeholder="Ex: Lista de Materiais 2027 - 1º Ano"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Ano Letivo</label>
              <input
                type="number"
                required
                value={props.academicYear}
                onChange={(e) => props.onAcademicYearChange(Number(e.target.value))}
                className="w-full bg-gray-50 px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/40 text-sm text-[#0f1e36]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Segmento</label>
              <select
                value={props.segment}
                onChange={(e) => props.onSegmentChange(e.target.value)}
                className="w-full bg-gray-50 px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/40 text-xs text-[#0f1e36] font-semibold"
              >
                <option value="EDUCACAO_INFANTIL">Educação Infantil</option>
                <option value="ENSINO_FUNDAMENTAL_I">Ensino Fundamental I</option>
                <option value="ENSINO_FUNDAMENTAL_II">Ensino Fundamental II</option>
                <option value="ENSINO_MEDIO">Ensino Médio</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Série / Turma</label>
            <input
              type="text"
              required
              value={props.grade}
              onChange={(e) => props.onGradeChange(e.target.value)}
              className="w-full bg-gray-50 px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/40 text-sm text-[#0f1e36]"
              placeholder="Ex: 1º Ano Fundamental"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">Arquivo PDF / URL</label>
              <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#44abff] hover:text-[#0f1e36] cursor-pointer transition-colors">
                <UploadCloud size={14} />
                <span>{props.isUploading ? "Enviando..." : "Upload de Arquivo"}</span>
                <input type="file" accept=".pdf,.doc,.docx,application/pdf" onChange={props.onFileUpload} disabled={props.isUploading} className="hidden" />
              </label>
            </div>
            <input
              type="url"
              required
              value={props.fileUrl}
              onChange={(e) => props.onFileUrlChange(e.target.value)}
              className="w-full bg-gray-50 px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/40 text-sm text-[#0f1e36]"
              placeholder="https://... (ou faça upload acima)"
            />
          </div>

          <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-2">
            <button type="button" onClick={props.onClose} className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100">
              Cancelar
            </button>
            <button
              type="submit"
              disabled={props.isSaving || props.isUploading}
              className="px-5 py-2.5 rounded-xl bg-[#0f1e36] text-white text-xs font-bold hover:bg-[#0f1e36]/90 flex items-center gap-1.5 shadow-md shadow-[#0f1e36]/15 disabled:opacity-60"
            >
              <Check size={14} />
              {props.isSaving ? "Salvando..." : "Cadastrar Lista"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
