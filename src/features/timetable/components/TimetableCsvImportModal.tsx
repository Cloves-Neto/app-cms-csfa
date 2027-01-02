import { useState, type ChangeEvent } from "react";
import { Download, FileSpreadsheet, Upload, X } from "lucide-react";

const SAMPLE_CSV = [
  "serie;turma;turno;disciplina;professor;dia;inicio;fim;sala;semana_inicio;semana_fim",
  "9º Ano;A;MANHA;Matemática;professor@colsaofrancisco.com.br;Seg;07:10;08:00;Sala 12;;",
  "9º Ano;A;MANHA;Robótica;professor@colsaofrancisco.com.br;Qua;08:00;08:50;Lab Robótica;;",
].join("\n");

export function TimetableCsvImportModal({
  isOpen,
  onClose,
  onImport,
}: {
  isOpen: boolean;
  onClose: () => void;
  onImport: (csvText: string) => Promise<{
    imported: number;
    skipped: number;
    errors: Array<{ line: number; reason: string }>;
  }>;
}) {
  const [csvText, setCsvText] = useState("");
  const [fileName, setFileName] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    imported: number;
    skipped: number;
    errors: Array<{ line: number; reason: string }>;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleDownloadTemplate = () => {
    const blob = new Blob(["\uFEFF" + SAMPLE_CSV], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "modelo-grade-horaria-csfa.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setResult(null);
    setError(null);
    const text = await file.text();
    setCsvText(text);
  };

  const handleSubmit = async () => {
    if (!csvText.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await onImport(csvText);
      setResult(res);
    } catch (err: any) {
      setError(err?.message || "Erro ao importar CSV.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0f1e36]/55 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 border border-gray-200 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-black text-[#0f1e36] flex items-center gap-2">
              <FileSpreadsheet size={17} className="text-[#44abff]" />
              Importar Grade via CSV
            </h3>
            <p className="text-[11px] text-gray-500 mt-0.5">
              Colunas: serie, turma (letra), turno, disciplina, professor (e-mail ou nome), dia, inicio, fim, sala.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-gray-400 hover:bg-gray-100 cursor-pointer"
          >
            <X size={17} />
          </button>
        </div>

        <button
          type="button"
          onClick={handleDownloadTemplate}
          className="w-full py-2 px-3 rounded-xl border border-gray-200 hover:bg-slate-50 text-xs font-bold text-[#0f1e36] flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Download size={14} className="text-[#44abff]" />
          Baixar Modelo CSV de Exemplo
        </button>

        <label className="block p-5 rounded-2xl border-2 border-dashed border-gray-200 hover:border-[#44abff] bg-slate-50/70 text-center cursor-pointer transition-colors">
          <Upload size={20} className="mx-auto text-[#44abff] mb-1.5" />
          <span className="text-xs font-bold text-[#0f1e36] block">
            {fileName || "Clique para selecionar o arquivo .CSV"}
          </span>
          <span className="text-[11px] text-gray-400">Aceita separador ponto-e-vírgula (;) ou vírgula (,)</span>
          <input type="file" accept=".csv,text/csv" onChange={handleFileChange} className="hidden" />
        </label>

        {error && (
          <p className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
            {error}
          </p>
        )}

        {result && (
          <div className="p-3 rounded-2xl bg-slate-50 border border-gray-200 space-y-2 text-xs">
            <p className="font-bold text-[#0f1e36]">
              Importadas: <span className="text-emerald-600">{result.imported}</span> • Ignoradas:{" "}
              <span className="text-rose-600">{result.skipped}</span>
            </p>
            {result.errors.length > 0 && (
              <ul className="max-h-32 overflow-y-auto space-y-1 text-[11px] text-rose-700">
                {result.errors.map((e, i) => (
                  <li key={i}>
                    <strong>Linha {e.line}:</strong> {e.reason}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <button
          type="button"
          disabled={!csvText.trim() || loading}
          onClick={handleSubmit}
          className="w-full py-2.5 rounded-xl bg-[#0f1e36] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          <Upload size={14} className="text-[#44abff]" />
          {loading ? "Importando aulas..." : "Importar Grade"}
        </button>
      </div>
    </div>
  );
}
