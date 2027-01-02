import { Save, X } from "lucide-react";
import { Button, CardsSkeleton } from "@/components/common";
import {
  useProfile,
  ProfilePersonalCard,
  ProfileAcademicAndSecurity,
} from "@/features/profile";

export default function ProfilePage() {
  const p = useProfile();

  if (p.isLoading) {
    return (
      <div className="space-y-5 pb-12 overflow-y-auto">
        <CardsSkeleton count={2} />
      </div>
    );
  }

  return (
    <div className="space-y-5 sm:space-y-6 pb-24 sm:pb-28 overflow-y-auto pr-1">
      {p.feedback && (
        <div
          className={`px-4 py-3 rounded-2xl text-xs font-bold border ${
            p.feedback.type === "success"
              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
              : "bg-rose-50 text-rose-700 border-rose-200"
          }`}
        >
          {p.feedback.text}
        </div>
      )}

      <ProfilePersonalCard
        firstName={p.firstName}
        lastName={p.lastName}
        email={p.email}
        jobTitle={p.jobTitle}
        phone={p.phone}
        bio={p.bio}
        roleLabel={p.profile?.customRole?.name || p.profile?.role || "Colaborador"}
        imageUrl={p.imageUrl}
        isAdmin={p.isAdmin}
        autoInClassStatus={p.autoInClassStatus}
        isUploadingAvatar={p.isUploadingAvatar}
        isSaving={p.isSaving}
        onFirstNameChange={p.setFirstName}
        onLastNameChange={p.setLastName}
        onEmailChange={p.setEmail}
        onJobTitleChange={p.setJobTitle}
        onPhoneChange={p.setPhone}
        onBioChange={p.setBio}
        onAutoInClassChange={p.setAutoInClassStatus}
        onAvatarSelect={p.handleAvatarUpload}
        onRemoveAvatar={() => p.setImageUrl(null)}
        onSave={p.handleSaveProfile}
      />

      <ProfileAcademicAndSecurity
        showAcademic={p.isTeacherOrCoord}
        gradesCatalog={p.gradesCatalog}
        teachingSegments={p.teachingSegments}
        assignments={p.assignments}
        onToggleSegment={p.toggleSegment}
        onToggleAssignment={p.toggleAssignment}
        currentPassword={p.currentPassword}
        newPassword={p.newPassword}
        confirmPassword={p.confirmPassword}
        onCurrentPasswordChange={p.setCurrentPassword}
        onNewPasswordChange={p.setNewPassword}
        onConfirmPasswordChange={p.setConfirmPassword}
      />

      <div className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-white/95 backdrop-blur-md border border-gray-200/90 shadow-xl">
        <Button
          variant="outline"
          size="sm"
          icon={<X size={14} />}
          onClick={p.handleCancelChanges}
          disabled={p.isSaving}
        >
          Cancelar
        </Button>
        <Button
          size="sm"
          icon={<Save size={14} />}
          onClick={p.handleSaveProfile}
          disabled={p.isSaving}
        >
          {p.isSaving ? "Salvando..." : "Salvar"}
        </Button>
      </div>
    </div>
  );
}
