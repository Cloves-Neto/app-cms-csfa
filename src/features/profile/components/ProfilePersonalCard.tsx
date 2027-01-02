import { useRef } from "react";
import { Camera, Lock, Save, Trash2, User } from "lucide-react";
import { Button } from "@/components/common";

interface ProfilePersonalCardProps {
  firstName: string;
  lastName: string;
  email: string;
  jobTitle: string;
  phone: string;
  bio: string;
  roleLabel: string;
  imageUrl: string | null;
  isAdmin: boolean;
  autoInClassStatus: boolean;
  isUploadingAvatar: boolean;
  isSaving: boolean;
  onFirstNameChange: (v: string) => void;
  onLastNameChange: (v: string) => void;
  onEmailChange: (v: string) => void;
  onJobTitleChange: (v: string) => void;
  onPhoneChange: (v: string) => void;
  onBioChange: (v: string) => void;
  onAutoInClassChange: (v: boolean) => void;
  onAvatarSelect: (file: File) => void;
  onRemoveAvatar: () => void;
  onSave: () => void;
}

export function ProfilePersonalCard(props: ProfilePersonalCardProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const initials = `${props.firstName.charAt(0)}${props.lastName.charAt(0)}`.toUpperCase() || "U";

  return (
    <div className="bg-white rounded-3xl border border-gray-200/80 p-5 sm:p-6 shadow-xs space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-gray-100">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-16 h-16 rounded-2xl bg-[#0f1e36] text-[#44abff] flex items-center justify-center text-xl font-black overflow-hidden border-2 border-[#44abff]/30">
              {props.imageUrl ? (
                <img src={props.imageUrl} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                initials
              )}
            </div>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#44abff] text-[#0f1e36] flex items-center justify-center shadow-md hover:scale-105 transition-transform cursor-pointer"
              title="Trocar foto"
            >
              <Camera size={13} />
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) props.onAvatarSelect(f);
                e.target.value = "";
              }}
            />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black text-[#0f1e36]">
              {`${props.firstName} ${props.lastName}`.trim() || "Meu Perfil"}
            </h2>
            <p className="text-xs text-gray-500">
              {props.jobTitle || props.roleLabel} •{" "}
              {props.isUploadingAvatar ? "Enviando foto..." : "Conta Institucional CSFA"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {props.imageUrl && (
            <button
              type="button"
              onClick={props.onRemoveAvatar}
              className="p-2.5 rounded-xl border border-gray-200 text-gray-500 hover:text-rose-600 hover:border-rose-200 transition-colors cursor-pointer"
              title="Remover foto"
            >
              <Trash2 size={15} />
            </button>
          )}
          <Button onClick={props.onSave} disabled={props.isSaving} icon={<Save size={15} />}>
            {props.isSaving ? "Salvando..." : "Salvar Perfil"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-[11px] font-bold text-gray-500 uppercase mb-1">Nome</label>
          <input
            value={props.firstName}
            onChange={(e) => props.onFirstNameChange(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-gray-200 text-xs font-semibold text-[#0f1e36]"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-gray-500 uppercase mb-1">Sobrenome</label>
          <input
            value={props.lastName}
            onChange={(e) => props.onLastNameChange(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-gray-200 text-xs font-semibold text-[#0f1e36]"
          />
        </div>
        <div>
          <label className="text-[11px] font-bold text-gray-500 uppercase mb-1 flex items-center gap-1">
            <span>E-mail Institucional</span>
            {!props.isAdmin && <Lock size={11} className="text-amber-600" />}
          </label>
          <input
            type="email"
            readOnly={!props.isAdmin}
            value={props.email}
            onChange={(e) => props.onEmailChange(e.target.value)}
            className={`w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs font-semibold ${
              props.isAdmin ? "bg-slate-50 text-[#0f1e36]" : "bg-gray-100 text-gray-500 cursor-not-allowed"
            }`}
          />
          {!props.isAdmin && (
            <p className="text-[11px] text-amber-600 mt-1">Somente Administradores podem alterar e-mails.</p>
          )}
        </div>
        <div>
          <label className="block text-[11px] font-bold text-gray-500 uppercase mb-1">Cargo / Função Exibida</label>
          <input
            value={props.jobTitle}
            onChange={(e) => props.onJobTitleChange(e.target.value)}
            placeholder="Ex: Professor de Matemática • Ensino Médio"
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-gray-200 text-xs font-semibold text-[#0f1e36]"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-gray-500 uppercase mb-1">Telefone / Ramal</label>
          <input
            value={props.phone}
            onChange={(e) => props.onPhoneChange(e.target.value)}
            placeholder="(11) 99999-9999"
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-gray-200 text-xs font-semibold text-[#0f1e36]"
          />
        </div>
        <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-gray-200">
          <div className="pr-3">
            <p className="text-xs font-bold text-[#0f1e36] flex items-center gap-1.5">
              <User size={13} className="text-[#44abff]" /> Status "Em aula" automático
            </p>
            <p className="text-[11px] text-gray-500">Muda seu status no Chat para "Em aula" nos horários da sua grade.</p>
          </div>
          <input
            type="checkbox"
            checked={props.autoInClassStatus}
            onChange={(e) => props.onAutoInClassChange(e.target.checked)}
            className="w-4 h-4 accent-[#0f1e36] cursor-pointer"
          />
        </div>
      </div>

      <div>
        <label className="block text-[11px] font-bold text-gray-500 uppercase mb-1">Apresentação / Observações do Perfil</label>
        <textarea
          rows={2}
          value={props.bio}
          onChange={(e) => props.onBioChange(e.target.value)}
          placeholder="Breve descrição acadêmica, horários de atendimento ou formação..."
          className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-gray-200 text-xs text-[#0f1e36]"
        />
      </div>
    </div>
  );
}
