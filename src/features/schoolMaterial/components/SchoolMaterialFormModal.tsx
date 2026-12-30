import type { ChangeEvent, FormEvent } from "react";
import { Check, UploadCloud, X } from "lucide-react";
import {
  MATERIAL_SEGMENTS,
  getGradesBySegment,
  getUploadPathPreview,
} from "../data/materialCatalog";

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

  const availableGrades = getGradesBySegment(props.segment);
  const canUpload = Boolean(props.segment && props.grade) && !props.isUploading;

  return (
    <div className="fixed inset-0 bg-[#0f1e36]/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl max-w-lg w-full border border-[#e2e8f0] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200 text-left">
        <div className="p-6 border-b border-[#e2e8f0] flex items-center justify-between bg-gray-50/50">
          <div>
            <h2 className="text-base font-black text-[#0f1e36]">Nova Lista de Material</h2>
            <p className="text-xs text-gray-500">
              O site vincula automaticamente o documento pelo ano letivo, segmento e série.
            </p>
          </div>
          <button
            type="button"
            onClick={props.onClose}
            className="p-2 rounded-full text-[#64748b] hover:text-gray-600 hover:bg-gray-100"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={props.onSubmit} className="p-6 overflow-y-auto space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
              Título da Lista <span className="font-normal normal-case text-gray-400">(uso interno do CMS)</span>
            </label>
            <input
              type="text"
              required
              value={props.title}
              onChange={(e) => props.onTitleChange(e.target.value)}
              className="w-full bg-gray-50 px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/40 text-sm text-[#0f1e36]"
              placeholder="Ex: Lista de Materiais 2027 - Maternal I"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Ano Letivo</label>
              <input
                type="number"
                required
                min={2020}
                max={2100}
                value={props.academicYear}
                onChange={(e) => props.onAcademicYearChange(Number(e.target.value))}
                className="w-full bg-gray-50 px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/40 text-sm text-[#0f1e36]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Segmento</label>
              <select
                required
                value={props.segment}
                onChange={(e) => props.onSegmentChange(e.target.value)}
                className="w-full bg-gray-50 px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/40 text-xs text-[#0f1e36] font-semibold"
              >
                {MATERIAL_SEGMENTS.map((seg) => (
                  <option key={seg.value} value={seg.value}>
                    {seg.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Série / Turma</label>
            <select
              required
              value={props.grade}
              onChange={(e) => props.onGradeChange(e.target.value)}
              disabled={availableGrades.length === 0}
              className="w-full bg-gray-50 px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/40 text-sm text-[#0f1e36] font-medium disabled:opacity-60"
            >
              <option value="" disabled>
                Selecione a série...
              </option>
              {availableGrades.map((gradeOption) => (
                <option key={gradeOption.value} value={gradeOption.value}>
                  {gradeOption.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">Arquivo PDF / URL</label>
              <label
                className={`inline-flex items-center gap-1.5 text-xs font-bold transition-colors ${
                  canUpload
                    ? "text-[#44abff] hover:text-[#0f1e36] cursor-pointer"
                    : "text-gray-400 cursor-not-allowed"
                }`}
                title={!props.grade ? "Selecione a série antes de enviar o arquivo" : undefined}
              >
                <UploadCloud size={14} />
                <span>
                  {props.isUploading
                    ? "Enviando..."
                    : !props.grade
                      ? "Selecione a série p/ upload"
                      : "Upload de Arquivo"}
                </span>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,application/pdf"
                  onChange={props.onFileUpload}
                  disabled={!canUpload}
                  className="hidden"
                />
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
            <p className="mt-1 text-[11px] text-gray-400">
              Destino do upload: <span className="font-mono text-gray-500">{getUploadPathPreview(props.segment, props.grade)}</span>
            </p>
          </div>

          <div className="pt-4 border-t border-[#e2e8f0] flex items-center justify-end gap-2">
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
