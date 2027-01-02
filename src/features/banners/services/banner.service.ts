import { httpClient, type HttpClient, type ApiResponse } from "@/core/http";
import type { Banner, BannerTemplate, CreateBannerInput } from "../types/banner.types";

interface RawBannerPayload {
  id: string | number;
  title: string;
  imageUrl: string;
  mobileImageUrl?: string | null;
  targetUrl?: string | null;
  link?: string | null;
  createdAt?: string;
  publishDate?: string | null;
  order?: number;
  isActive?: boolean;
  active?: boolean;
}

function unwrapPayload<T>(res: T | ApiResponse<T>): T {
  if (res && typeof res === "object" && !Array.isArray(res) && "data" in res) {
    return (res as ApiResponse<T>).data;
  }
  return res as T;
}

export class BannerService {
  private readonly client: HttpClient;

  constructor(client: HttpClient = httpClient) {
    this.client = client;
  }

  private normalizeBanner(b: RawBannerPayload): Banner {
    return {
      id: b.id,
      title: b.title,
      imageUrl: b.imageUrl,
      mobileImageUrl: b.mobileImageUrl && b.mobileImageUrl.trim().length > 0 ? b.mobileImageUrl : null,
      targetUrl: b.targetUrl || b.link || "",
      createdAt: b.createdAt ? new Date(b.createdAt).toLocaleDateString("pt-BR") : new Date().toLocaleDateString("pt-BR"),
      publishDate: b.publishDate
        ? new Date(b.publishDate).toLocaleDateString("pt-BR")
        : b.createdAt
          ? new Date(b.createdAt).toLocaleDateString("pt-BR")
          : new Date().toLocaleDateString("pt-BR"),
      order: b.order ?? 1,
      isActive: b.isActive ?? b.active ?? true,
    };
  }

  async getAll(): Promise<Banner[]> {
    try {
      const res = await this.client.get<RawBannerPayload[] | ApiResponse<RawBannerPayload[]>>("/banners");
      const list = unwrapPayload(res);
      return Array.isArray(list) ? list.map((b) => this.normalizeBanner(b)) : [];
    } catch (error) {
      console.error("Erro ao buscar banners:", error);
      return [];
    }
  }

  async create(data: CreateBannerInput): Promise<Banner> {
    let nextOrder = data.order;
    if (nextOrder === undefined) {
      const existing = await this.getAll();
      const maxOrder = existing.reduce((max, b) => Math.max(max, b.order || 0), 0);
      nextOrder = maxOrder + 1;
    }

    const res = await this.client.post<RawBannerPayload | ApiResponse<RawBannerPayload>>("/banners", {
      title: data.title,
      imageUrl: data.imageUrl,
      mobileImageUrl: data.mobileImageUrl && data.mobileImageUrl.trim().length > 0 ? data.mobileImageUrl.trim() : null,
      targetUrl: data.targetUrl,
      publishDate: data.publishDate,
      order: nextOrder,
      isActive: data.isActive,
    });
    return this.normalizeBanner(unwrapPayload(res));
  }

  async update(id: string | number, data: Partial<CreateBannerInput>): Promise<Banner> {
    const payload: Record<string, unknown> = {};
    if (data.title !== undefined) payload.title = data.title;
    if (data.imageUrl !== undefined) payload.imageUrl = data.imageUrl;
    if (data.mobileImageUrl !== undefined) {
      payload.mobileImageUrl =
        typeof data.mobileImageUrl === "string" && data.mobileImageUrl.trim().length > 0
          ? data.mobileImageUrl.trim()
          : null;
    }
    if (data.targetUrl !== undefined) payload.targetUrl = data.targetUrl;
    if (data.publishDate !== undefined) payload.publishDate = data.publishDate;
    if (data.order !== undefined) payload.order = data.order;
    if (data.isActive !== undefined) payload.isActive = data.isActive;

    const res = await this.client.put<RawBannerPayload | ApiResponse<RawBannerPayload>>(`/banners/${id}`, payload);
    return this.normalizeBanner(unwrapPayload(res));
  }

  async delete(id: string | number): Promise<void> {
    await this.client.delete(`/banners/${id}`);
  }

  async uploadBannerImage(file: File): Promise<string> {
    const formData = new FormData();
    formData.append("file", file);
    const res = await this.client.post<{ url?: string; data?: { url?: string } }>("/upload/banner", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res?.data?.url || res?.url || "";
  }

  async getTemplates(): Promise<BannerTemplate[]> {
    try {
      const res = await this.client.get<BannerTemplate[] | ApiResponse<BannerTemplate[]>>("/banners/templates");
      const list = unwrapPayload(res);
      return Array.isArray(list) ? list : [];
    } catch (error) {
      console.error("Erro ao buscar templates de banner:", error);
      return [];
    }
  }

  async deleteTemplate(id: string | number): Promise<void> {
    await this.client.delete(`/banners/templates/${id}`);
  }

  async saveTemplate(data: {
    name: string;
    imageUrl: string;
    mobileImageUrl?: string | null;
    targetUrl: string;
  }): Promise<BannerTemplate> {
    const res = await this.client.post<BannerTemplate | ApiResponse<BannerTemplate>>("/banners/templates", {
      name: data.name,
      imageUrl: data.imageUrl,
      mobileImageUrl: data.mobileImageUrl && data.mobileImageUrl.trim().length > 0 ? data.mobileImageUrl.trim() : null,
      targetUrl: data.targetUrl,
    });
    return unwrapPayload(res);
  }

  async toggleStatus(id: string | number): Promise<Banner> {
    const res = await this.client.patch<RawBannerPayload | ApiResponse<RawBannerPayload>>(`/banners/${id}/status`);
    return this.normalizeBanner(unwrapPayload(res));
  }

  async reorder(id: string | number, direction: "up" | "down"): Promise<Banner[]> {
    const all = await this.getAll();
    const index = all.findIndex((b) => String(b.id) === String(id));
    if (index === -1) return all;

    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= all.length) return all;

    const currentBanner = all[index];
    const targetBanner = all[targetIndex];

    let currentOrder = currentBanner.order;
    let targetOrder = targetBanner.order;

    if (currentOrder === targetOrder) {
      currentOrder = index + 1;
      targetOrder = targetIndex + 1;
    }

    await Promise.all([
      this.update(currentBanner.id, { order: targetOrder }),
      this.update(targetBanner.id, { order: currentOrder }),
    ]);

    return await this.getAll();
  }
}

export const bannerService = new BannerService();
