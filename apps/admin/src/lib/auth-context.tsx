"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import { adminApi } from "./admin-api";

interface AdminUser {
  id: string;
  name?: string | null;
  email: string;
  role: "SUPER_ADMIN" | "MANAGER" | "SUPPORT" | "CONTENT_EDITOR" | "CUSTOMER";
  twoFactorEnabled: boolean;
}

interface AdminAuthContextValue {
  user: AdminUser | null;
  role: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, pass: string, code?: string) => Promise<{ requires2FA?: boolean }>;
  logout: () => Promise<void>;
  hasRole: (allowedRoles: string[]) => boolean;
}

const AdminAuthContext = createContext<AdminAuthContextValue | undefined>(undefined);

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const checkSession = useCallback(async () => {
    setIsLoading(true);
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("techstore_admin_token")
        : null;

    if (!token) {
      setUser(null);
      setIsLoading(false);
      if (pathname !== "/login") {
        router.push("/login");
      }
      return;
    }

    try {
      const me = await adminApi.auth.me();
      if (
        me &&
        (me.role === "SUPER_ADMIN" ||
          me.role === "MANAGER" ||
          me.role === "SUPPORT" ||
          me.role === "CONTENT_EDITOR")
      ) {
        setUser(me);
      } else {
        // Customer accounts cannot access the admin panel
        localStorage.removeItem("techstore_admin_token");
        setUser(null);
        if (pathname !== "/login") router.push("/login");
      }
    } catch {
      localStorage.removeItem("techstore_admin_token");
      setUser(null);
      if (pathname !== "/login") router.push("/login");
    } finally {
      setIsLoading(false);
    }
  }, [pathname, router]);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const login = async (email: string, pass: string, code?: string) => {
    const res = await adminApi.auth.login({
      email,
      password: pass,
      twoFactorCode: code,
    });

    if (res.requires2FA) {
      return { requires2FA: true };
    }

    if (res.accessToken && res.user) {
      // Security check: Must be administrative staff
      if (
        res.user.role !== "SUPER_ADMIN" &&
        res.user.role !== "MANAGER" &&
        res.user.role !== "SUPPORT" &&
        res.user.role !== "CONTENT_EDITOR"
      ) {
        throw new Error("Access Denied: Only authorized administrative roles may sign in.");
      }

      localStorage.setItem("techstore_admin_token", res.accessToken);
      setUser(res.user);
      router.push("/");
    }

    return {};
  };

  const logout = async () => {
    try {
      await adminApi.auth.logout();
    } catch {
      // Ignored
    }
    localStorage.removeItem("techstore_admin_token");
    setUser(null);
    router.push("/login");
  };

  const hasRole = (allowedRoles: string[]) => {
    if (!user) return false;
    return allowedRoles.includes(user.role);
  };

  return (
    <AdminAuthContext.Provider
      value={{
        user,
        role: user?.role || null,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
        hasRole,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error("useAdminAuth must be used within an AdminAuthProvider");
  }
  return context;
}
