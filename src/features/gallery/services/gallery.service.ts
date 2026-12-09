import { httpClient, type HttpClient } from "@/core/http";
import type {
  CmsGalleryAlbum,
  CmsGalleryPhoto,
  CreateCmsAlbumDTO,
  UpdateCmsAlbumDTO,
} from "../types/gallery.types";

export class CmsGalleryService {
  private readonly client: HttpClient;

  constructor(client: HttpClient = httpClient) {
    this.client = client;
  }

  async getAll(): Promise<CmsGalleryAlbum[]> {
    const res = await this.client.get<any>("/gallery/albums", {
      params: { all: "true" },
    });
    const list = Array.isArray(res) ? res : res?.data || [];
    return Array.isArray(list) ? list : [];
  }

  async getById(idOrSlug: string): Promise<CmsGalleryAlbum> {
    const res = await this.client.get<any>(`/gallery/albums/${idOrSlug}`);
    return res?.data || res;
  }

  async createAlbum(data: CreateCmsAlbumDTO): Promise<CmsGalleryAlbum> {
    const res = await this.client.post<any>("/gallery/albums", data);
    return res?.data || res;
  }

  async ensureAlbumForPost(params: {
    title: string;
    slug?: string;
    description?: string;
    category?: string;
    coverUrl?: string;
  }): Promise<CmsGalleryAlbum> {
    const res = await this.client.post<any>("/gallery/albums/for-post", params);
    return res?.data || res;
  }

  async updateAlbum(id: string, data: UpdateCmsAlbumDTO): Promise<CmsGalleryAlbum> {
    const res = await this.client.put<any>(`/gallery/albums/${id}`, data);
    return res?.data || res;
  }

  async deleteAlbum(id: string): Promise<void> {
    await this.client.delete(`/gallery/albums/${id}`);
  }

  async uploadPhotos(albumId: string, files: File[]): Promise<CmsGalleryAlbum> {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append("files", file);
    });

    const res = await this.client.post<any>(
      `/gallery/albums/${albumId}/photos`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    return res?.data || res;
  }

  async updatePhoto(
    photoId: string,
    data: { caption?: string | null; order?: number }
  ): Promise<CmsGalleryPhoto> {
    const res = await this.client.patch<any>(`/gallery/photos/${photoId}`, data);
    return res?.data || res;
  }

  async deletePhoto(photoId: string): Promise<CmsGalleryAlbum> {
    const res = await this.client.delete<any>(`/gallery/photos/${photoId}`);
    return res?.data || res;
  }
}

export const cmsGalleryService = new CmsGalleryService();
