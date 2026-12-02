import "axios";

declare module "axios" {
  /** config.ts dagi 401-interceptor login so'rovini chetlab o'tishi uchun. */
  export interface AxiosRequestConfig {
    skipAuthRedirect?: boolean;
  }
}
