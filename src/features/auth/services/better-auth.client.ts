import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";
import { envConfig } from "@/core/config/env.config";

export const authClient = createAuthClient({
  baseURL: envConfig.api.baseURL,
  basePath: "/api/auth",
  fetchOptions: {
    credentials: "include",
  },
  plugins: [
    inferAdditionalFields({
      user: {
        firstName: { type: "string", required: false },
        lastName: { type: "string", required: false },
        role: { type: "string", required: false },
        status: { type: "string", required: false },
        accessSchedule: { type: "string", required: false },
        imageUrl: { type: "string", required: false },
      },
    }),
  ],
});

export const { useSession, signIn, signOut, signUp } = authClient;
