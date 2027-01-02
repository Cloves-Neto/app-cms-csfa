import { httpClient, type HttpClient } from "@/core/http";
import type {
  AcademicGradeOption,
  DirectoryProfileItem,
  MyProfileData,
  UpdateMyProfileInput,
  UserProfileSummary,
} from "../types/profile.types";

export class ProfileService {
  private readonly client: HttpClient;

  constructor(client: HttpClient = httpClient) {
    this.client = client;
  }

  async getMyProfile(): Promise<MyProfileData> {
    const res = await this.client.get<{ data: MyProfileData } | MyProfileData>("/profile");
    return (res as any)?.data || (res as MyProfileData);
  }

  async getDirectory(): Promise<DirectoryProfileItem[]> {
    const res = await this.client.get<{ data?: DirectoryProfileItem[] } | DirectoryProfileItem[]>(
      "/profile/directory"
    );
    const list = Array.isArray(res) ? res : res?.data || [];
    return Array.isArray(list) ? list : [];
  }

  async getUserSummary(userId: string): Promise<UserProfileSummary> {
    const res = await this.client.get<{ data: UserProfileSummary } | UserProfileSummary>(
      `/profile/${userId}/summary`
    );
    return (res as any)?.data || (res as UserProfileSummary);
  }

  async updateMyProfile(data: UpdateMyProfileInput): Promise<MyProfileData> {
    const res = await this.client.put<{ data: MyProfileData } | MyProfileData>("/profile", data);
    return (res as any)?.data || (res as MyProfileData);
  }

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    await this.client.patch("/profile/password", { currentPassword, newPassword });
  }

  async uploadAvatar(file: File): Promise<string> {
    const formData = new FormData();
    formData.append("file", file);
    const res = await this.client.post<{ data?: { url: string }; url?: string }>(
      "/upload/avatar",
      formData
    );
    const url = res?.data?.url || (res as any)?.url;
    if (!url) throw new Error("Não foi possível obter a URL da imagem.");
    return url;
  }

  async getCurriculumGrades(): Promise<AcademicGradeOption[]> {
    try {
      const res = await this.client.get<{ data?: AcademicGradeOption[] } | AcademicGradeOption[]>(
        "/curriculum/tree"
      );
      const list = Array.isArray(res) ? res : res?.data || [];
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  }
}

export const profileService = new ProfileService();
