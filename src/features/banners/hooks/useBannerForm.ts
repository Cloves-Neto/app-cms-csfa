import { useState, useEffect, type FormEvent } from "react";
import type { Banner, BannerTemplate, CreateBannerInput } from "../types/banner.types";
import { bannerService } from "../services/banner.service";

function toDateInputValue(raw?: string): string {
  if (!raw) return new Date().toISOString().split("T")[0];
  const trimmed = raw.trim();
  const brMatch = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(trimmed);
  if (brMatch) return `${brMatch[3]}-${brMatch[2]}-${brMatch[1]}`;
  if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) return trimmed.slice(0, 10);
  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime())
    ? new Date().toISOString().split("T")[0]
    : parsed.toISOString().split("T")[0];
}

interface UseBannerFormArgs {
  isOpen: boolean;
  editingBanner?: Banner | null;
  onSave: (data: CreateBannerInput) => Promise<void>;
  onSaveAsTemplate?: (data: {
    title: string;
    imageUrl: string;
    mobileImageUrl?: string | null;
    targetUrl: string;
  }) => Promise<void>;
}

export function useBannerForm({ isOpen, editingBanner, onSave, onSaveAsTemplate }: UseBannerFormArgs) {
  const [title, setTitle] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [mobileImageUrl, setMobileImageUrl] = useState("");
  const [targetUrl, setTargetUrl] = useState("");
  const [publishDate, setPublishDate] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadingTarget, setUploadingTarget] = useState<"desktop" | "mobile" | null>(null);
  const [templates, setTemplates] = useState<BannerTemplate[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState("");

  useEffect(() => {
    if (isOpen) {
      bannerService.getTemplates().then(setTemplates).catch(() => setTemplates([]));
    }
    setTitle(editingBanner?.title ?? "");
    setImageUrl(editingBanner?.imageUrl ?? "");
    setMobileImageUrl(editingBanner?.mobileImageUrl ?? "");
    setTargetUrl(editingBanner?.targetUrl ?? "");
    setPublishDate(toDateInputValue(editingBanner?.publishDate));
    setIsActive(editingBanner?.isActive ?? true);
    setSelectedTemplateId("");
  }, [editingBanner, isOpen]);

  const uploadImage = async (file: File, target: "desktop" | "mobile") => {
    try {
      setUploadingTarget(target);
      const uploadedUrl = await bannerService.uploadBannerImage(file);
      if (!uploadedUrl) return;
      if (target === "desktop") setImageUrl(uploadedUrl);
      else setMobileImageUrl(uploadedUrl);
    } catch {
      alert("Erro ao enviar imagem do banner.");
    } finally {
      setUploadingTarget(null);
    }
  };

  const handleTemplateSelect = (templateId: string) => {
    setSelectedTemplateId(templateId);
    const tpl = templates.find((t) => String(t.id) === String(templateId));
    if (!tpl) return;
    setTitle(tpl.name || tpl.title || "");
    setImageUrl(tpl.imageUrl || "");
    setMobileImageUrl(tpl.mobileImageUrl || "");
    setTargetUrl(tpl.targetUrl || tpl.link || "");
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onSave({
        title,
        imageUrl,
        mobileImageUrl: mobileImageUrl.trim() || null,
        targetUrl,
        publishDate,
        isActive,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveTemplateClick = async () => {
    if (!onSaveAsTemplate) return;
    setIsSubmitting(true);
    try {
      await onSaveAsTemplate({
        title,
        imageUrl,
        mobileImageUrl: mobileImageUrl.trim() || null,
        targetUrl,
      });
      alert("Template salvo com sucesso!");
    } catch {
      alert("Erro ao salvar template.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    title,
    setTitle,
    imageUrl,
    setImageUrl,
    mobileImageUrl,
    setMobileImageUrl,
    targetUrl,
    setTargetUrl,
    publishDate,
    setPublishDate,
    isActive,
    setIsActive,
    isSubmitting,
    uploadingTarget,
    templates,
    selectedTemplateId,
    uploadImage,
    handleTemplateSelect,
    handleSubmit,
    handleSaveTemplateClick,
  };
}
