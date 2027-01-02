import type { ChangeEvent } from "react";
import { Image as ImageIcon, Monitor, Smartphone, Trash2, UploadCloud } from "lucide-react";

interface BannerImageFieldProps {
  variant: "desktop" | "mobile";
  label: string;
  recommendation: string;
  value: string;
  required?: boolean;
  isUploading: boolean;
  helperNotice?: string;
  onChange: (value: string) => void;
  onUploadFile: (file: File) => void;
}

export function BannerImageField({
  variant,
  label,
  recommendation,
  value,
  required = false,
  isUploading,
  helperNotice,
  onChange,
  onUploadFile,
}: BannerImageFieldProps) {
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onUploadFile(file);
    e.target.value = "";
  };

  const VariantIcon = variant === "mobile" ? Smartphone : Monitor;

  return (
    <div className="rounded-xl border border-gray-200/80 bg-slate-50/60 p-3.5 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <VariantIcon size={14} className="text-[#0f1e36]" />
          <label className="text-xs font-bold text-[#0f1e36] uppercase tracking-wider">
            {label}
          </label>
          <span className="text-[11px] font-medium text-[#64748b]">({recommendation})</span>
        </div>

        <div className="flex items-center gap-2">
          {!required && value && (
            <button
              type="button"
              onClick={() => onChange("")}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 hover:text-rose-700 cursor-pointer"
              title="Remover imagem mobile"
            >
              <Trash2 size={12} />
              <span>Limpar</span>
            </button>
          )}
          <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#44abff] hover:text-[#0f1e36] cursor-pointer transition-colors">
            <UploadCloud size={14} />
            <span>{isUploading ? "Enviando..." : "Upload"}</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              disabled={isUploading}
              className="hidden"
            />
          </label>
        </div>
      </div>

      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#64748b]">
          <ImageIcon size={15} />
        </div>
        <input
          type="url"
          required={required}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-white pl-9 pr-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/40 text-sm text-[#0f1e36]"
          placeholder={required ? "https://... (obrigatório)" : "https://... (opcional para smartphone)"}
        />
      </div>

      {helperNotice && (
        <p className="text-[11px] font-medium text-amber-700 bg-amber-50 border border-amber-200/80 rounded-lg px-2.5 py-1.5">
          {helperNotice}
        </p>
      )}

      {value && (
        <div
          className={
            variant === "mobile"
              ? "mx-auto w-36 aspect-9/14 rounded-xl overflow-hidden border border-gray-200 bg-white shadow-xs"
              : "aspect-16/7 rounded-xl overflow-hidden border border-gray-200 bg-white shadow-xs"
          }
        >
          <img
            src={value}
            alt={`Preview ${label}`}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.currentTarget.src =
                "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80";
            }}
          />
        </div>
      )}
    </div>
  );
}
