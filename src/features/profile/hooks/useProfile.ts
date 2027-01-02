import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/features/auth";
import { profileService, type ProfileService } from "../services/profile.service";
import type { AcademicGradeOption, MyProfileData } from "../types/profile.types";

export function useProfile(service: ProfileService = profileService) {
  const { user, refreshUserSession } = useAuth();
  const isAdmin = String(user?.role || "").toUpperCase() === "ADMIN";

  const [profile, setProfile] = useState<MyProfileData | null>(null);
  const [gradesCatalog, setGradesCatalog] = useState<AcademicGradeOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Form states
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [teachingSegments, setTeachingSegments] = useState<string[]>([]);
  const [autoInClassStatus, setAutoInClassStatus] = useState<boolean>(true);
  const [assignments, setAssignments] = useState<Array<{ gradeId: string; subjectId: string }>>([]);

  // Password states
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const loadAll = useCallback(async () => {
    setIsLoading(true);
    try {
      const [me, grades] = await Promise.all([
        service.getMyProfile(),
        service.getCurriculumGrades(),
      ]);
      setProfile(me);
      setGradesCatalog(grades);
      setFirstName(me.firstName || me.name.split(" ")[0] || "");
      setLastName(me.lastName || me.name.split(" ").slice(1).join(" ") || "");
      setEmail(me.email);
      setJobTitle(me.jobTitle || "");
      setPhone(me.phone || "");
      setBio(me.bio || "");
      setImageUrl(me.imageUrl || null);
      setTeachingSegments(me.teachingSegments || []);
      setAutoInClassStatus(me.autoInClassStatus ?? true);
      setAssignments(
        (me.teacherAssignments || []).map((a) => ({
          gradeId: a.gradeId,
          subjectId: a.subjectId,
        }))
      );
    } catch (err: any) {
      setFeedback({ type: "error", text: err?.message || "Erro ao carregar perfil." });
    } finally {
      setIsLoading(false);
    }
  }, [service]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleAvatarUpload = useCallback(
    async (file: File) => {
      setIsUploadingAvatar(true);
      setFeedback(null);
      try {
        const url = await service.uploadAvatar(file);
        setImageUrl(url);
        setFeedback({ type: "success", text: "Foto carregada! Clique em 'Salvar Perfil' para confirmar." });
      } catch (err: any) {
        setFeedback({ type: "error", text: err?.message || "Erro ao enviar foto de perfil." });
      } finally {
        setIsUploadingAvatar(false);
      }
    },
    [service]
  );

  const toggleSegment = useCallback((segKey: string) => {
    setTeachingSegments((prev) =>
      prev.includes(segKey) ? prev.filter((s) => s !== segKey) : [...prev, segKey]
    );
  }, []);

  const toggleAssignment = useCallback((gradeId: string, subjectId: string) => {
    setAssignments((prev) => {
      const exists = prev.some((a) => a.gradeId === gradeId && a.subjectId === subjectId);
      if (exists) {
        return prev.filter((a) => !(a.gradeId === gradeId && a.subjectId === subjectId));
      }
      return [...prev, { gradeId, subjectId }];
    });
  }, []);

  const handleCancelChanges = useCallback(() => {
    if (!profile) return;
    setFirstName(profile.firstName || profile.name.split(" ")[0] || "");
    setLastName(profile.lastName || profile.name.split(" ").slice(1).join(" ") || "");
    setEmail(profile.email);
    setJobTitle(profile.jobTitle || "");
    setPhone(profile.phone || "");
    setBio(profile.bio || "");
    setImageUrl(profile.imageUrl || null);
    setTeachingSegments(profile.teachingSegments || []);
    setAutoInClassStatus(profile.autoInClassStatus ?? true);
    setAssignments(
      (profile.teacherAssignments || []).map((a) => ({
        gradeId: a.gradeId,
        subjectId: a.subjectId,
      }))
    );
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setFeedback(null);
  }, [profile]);

  const handleSaveProfile = useCallback(async () => {
    if (!firstName.trim()) {
      setFeedback({ type: "error", text: "Informe seu nome." });
      return;
    }

    if (newPassword) {
      if (!currentPassword) {
        setFeedback({ type: "error", text: "Informe sua senha atual para alterar a senha." });
        return;
      }
      if (newPassword.length < 6) {
        setFeedback({ type: "error", text: "A nova senha deve ter pelo menos 6 caracteres." });
        return;
      }
      if (newPassword !== confirmPassword) {
        setFeedback({ type: "error", text: "A confirmação da nova senha não confere." });
        return;
      }
    }

    setIsSaving(true);
    setFeedback(null);
    try {
      const updated = await service.updateMyProfile({
        firstName: firstName.trim(),
        lastName: lastName.trim() || null,
        ...(isAdmin ? { email: email.trim() } : {}),
        jobTitle: jobTitle.trim() || null,
        phone: phone.trim() || null,
        bio: bio.trim() || null,
        imageUrl,
        teachingSegments,
        autoInClassStatus,
        teacherAssignments: assignments,
      });

      if (newPassword) {
        await service.changePassword(currentPassword, newPassword);
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }

      setProfile(updated);
      await refreshUserSession().catch(() => {});
      setFeedback({ type: "success", text: "Perfil salvo e sincronizado com sucesso!" });
    } catch (err: any) {
      setFeedback({ type: "error", text: err?.message || "Erro ao salvar alterações do perfil." });
    } finally {
      setIsSaving(false);
    }
  }, [
    firstName,
    lastName,
    email,
    isAdmin,
    jobTitle,
    phone,
    bio,
    imageUrl,
    teachingSegments,
    autoInClassStatus,
    assignments,
    newPassword,
    currentPassword,
    confirmPassword,
    service,
    refreshUserSession,
  ]);

  return {
    profile,
    isAdmin,
    isTeacherOrCoord:
      profile?.role === "PROFESSOR" ||
      profile?.role === "COORDENACAO" ||
      profile?.role === "ADMIN",
    gradesCatalog,
    isLoading,
    isSaving,
    isUploadingAvatar,
    feedback,
    firstName,
    setFirstName,
    lastName,
    setLastName,
    email,
    setEmail,
    jobTitle,
    setJobTitle,
    phone,
    setPhone,
    bio,
    setBio,
    imageUrl,
    setImageUrl,
    teachingSegments,
    toggleSegment,
    autoInClassStatus,
    setAutoInClassStatus,
    assignments,
    toggleAssignment,
    currentPassword,
    setCurrentPassword,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    handleAvatarUpload,
    handleCancelChanges,
    handleSaveProfile,
  };
}
