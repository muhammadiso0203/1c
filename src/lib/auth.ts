/**
 * Auth holatini bitta joyda boshqarish.
 *
 * Diqqat: 1C Basic auth ishlatadi, shuning uchun token = base64("login:parol"),
 * ya'ni qaytarib ochiladigan kodlash (hash emas). Shu sababli u localStorage'da
 * emas, sessionStorage'da saqlanadi — tab yopilganda o'chadi va XSS oynasi qisqaroq.
 * To'liq yechim backend tomonida httpOnly cookie / session token qo'shishni talab qiladi.
 */

const TOKEN_KEY = "auth_token";
const USER_KEY = "user";

export interface StoredUser {
    email?: string;
    name?: string;
    organization?: string;
    statusType?: string;
    statusTitle?: string;
}

/** UTF-8 ni to'g'ri base64 ga o'tkazadi (deprecated unescape() ishlatmasdan). */
export const encodeBasicToken = (username: string, password: string): string => {
    const bytes = new TextEncoder().encode(`${username}:${password}`);
    let binary = "";
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary);
};

export const getDefaultToken = (): string => {
    const username = import.meta.env.VITE_API_USERNAME || "Администратор";
    const password = import.meta.env.VITE_API_PASSWORD || "";
    return encodeBasicToken(username, password);
};

export const getToken = (): string | null => {
    try {
        return sessionStorage.getItem(TOKEN_KEY) || getDefaultToken();
    } catch {
        return getDefaultToken();
    }
};

export const isAuthenticated = (): boolean => {
    try {
        return Boolean(sessionStorage.getItem(TOKEN_KEY));
    } catch {
        return false;
    }
};

export const setAuth = (token: string, user: StoredUser): void => {
    try {
        sessionStorage.setItem(TOKEN_KEY, token);
        sessionStorage.setItem(USER_KEY, JSON.stringify(user));
    } catch {
        // sessionStorage mavjud bo'lmasa (private mode) — jim o'tamiz
    }
};

export const getStoredUser = (): StoredUser => {
    try {
        const raw = sessionStorage.getItem(USER_KEY);
        if (raw) {
            return JSON.parse(raw) as StoredUser;
        }
    } catch {
        // ignore
    }
    return {
        name: import.meta.env.VITE_API_USERNAME || "Администратор",
        statusType: "region",
        statusTitle: "Admin",
    };
};

export const clearAuth = (): void => {
    try {
        sessionStorage.removeItem(TOKEN_KEY);
        sessionStorage.removeItem(USER_KEY);
        // Eski versiyadan localStorage'da qolgan ma'lumotni ham tozalaymiz
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
    } catch {
        // ignore
    }
};

export const LOGIN_PATH = "/login";
