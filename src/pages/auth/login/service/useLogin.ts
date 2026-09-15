import { useMutation } from "@tanstack/react-query";
import axios from "axios";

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
      // btoa faqat Latin1 ni qabul qiladi, shuning uchun encodeURIComponent + unescape ishlatamiz
      const token = btoa(unescape(encodeURIComponent(`${username}:${password}`)));
      const baseUrl = import.meta.env.VITE_API_BASE_URL || "/api-1c";

      const response = await axios.post<UserResponse>(
        `${baseUrl}/dashboard/user`,
        {},
        {
          headers: {
            Authorization: `Basic ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      return {
        user: response.data,
        token,
      };
    },
  });
};
