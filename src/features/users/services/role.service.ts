import { httpClient, type HttpClient } from "@/core/http";
import type { CreateCustomRoleInput, CustomRoleItem } from "../types/user.types";

export class RoleService {
  private readonly client: HttpClient;

  constructor(client: HttpClient = httpClient) {
    this.client = client;
  }

  async listRoles(): Promise<CustomRoleItem[]> {
    const res = await this.client.get<{ data?: CustomRoleItem[] } | CustomRoleItem[]>("/roles");
    const list = Array.isArray(res) ? res : res?.data || [];
    return Array.isArray(list) ? list : [];
  }

  async createRole(input: CreateCustomRoleInput): Promise<CustomRoleItem> {
    const res = await this.client.post<{ data: CustomRoleItem }>("/roles", input);
    return (res as any)?.data || (res as unknown as CustomRoleItem);
  }

  async updateRole(id: string, input: Partial<CreateCustomRoleInput>): Promise<CustomRoleItem> {
    const res = await this.client.put<{ data: CustomRoleItem }>(`/roles/${id}`, input);
    return (res as any)?.data || (res as unknown as CustomRoleItem);
  }

  async deleteRole(id: string): Promise<void> {
    await this.client.delete(`/roles/${id}`);
  }
}

export const roleService = new RoleService();
