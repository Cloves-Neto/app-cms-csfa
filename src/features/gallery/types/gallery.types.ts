export interface CmsGalleryPhoto {
  id: string;
  albumId: string;
  url: string;
  caption?: string | null;
  order: number;
  createdAt?: string;
}

export interface CmsGalleryAlbum {
  id: string;
  title: string;
  slug: string;
  description?: string | null;
  category: string;
  coverUrl?: string | null;
  eventDate: string;
  published: boolean;
  photos: CmsGalleryPhoto[];
  posts?: Array<{ id: string; title: string; slug: string; published?: boolean }>;
}

export interface CreateCmsAlbumDTO {
  title: string;
  slug?: string;
  description?: string;
  category?: string;
  eventDate?: string;
  published?: boolean;
}

export interface UpdateCmsAlbumDTO {
  title?: string;
  slug?: string;
  description?: string;
  category?: string;
  coverUrl?: string | null;
  eventDate?: string;
  published?: boolean;
}
