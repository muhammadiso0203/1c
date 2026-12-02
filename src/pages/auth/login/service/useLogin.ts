import { useMutation } from "@tanstack/react-query";
import api from "@/config/config";
import { encodeBasicToken } from "@/lib/auth";

export interface UserResponse {
  email: string;
  statusType: string;
  statusTitle: string;
  organization: string;
  name: string;
}

export interface LoginPayload {
  username: string;
  password: string;
}

export const useLogin = () => {
  return useMutation({
    mutationFn: async ({ username, password }: LoginPayload) => {
      const token = encodeBasicToken(username, password);

      const response = await api.post<UserResponse>(
        "/dashboard/user",
        {},
        {
          headers: {
            Authorization: `Basic ${token}`,
            "Content-Type": "application/json",
          },
          // 401 bu yerda "parol xato" degani — global redirect ishlamasin
          skipAuthRedirect: true,
        }
      );

      return {
        user: response.data,
        token,
      };
    },
  });
};
