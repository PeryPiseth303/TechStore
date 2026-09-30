const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("techstore_admin_token")
      : null;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const url = `${API_BASE_URL}${endpoint}`;
  const response = await fetch(url, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const errorMsg =
      data?.error?.message ||
      data?.message ||
      `API Error ${response.status}: ${response.statusText}`;
    throw new Error(errorMsg);
  }

  if (data && typeof data === "object" && "data" in data) {
    return data.data as T;
  }

  return data as T;
}

export const adminApi = {
  auth: {
    login: (payload: { email: string; password: string; twoFactorCode?: string }) =>
      request<{
        accessToken?: string;
        user?: any;
        requires2FA?: boolean;
        tempToken?: string;
      }>("/auth/login", {
        method: "POST",
        body: JSON.stringify(payload),
      }),

    me: () => request<any>("/auth/me"),

    logout: () =>
      request<any>("/auth/logout", {
        method: "POST",
      }),
  },

  stats: {
    dashboard: () => request<any>("/admin/stats"),
  },

  products: {
    list: (params: Record<string, any> = {}) => {
      const q = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== "") {
          q.append(k, String(v));
        }
      });
      const qStr = q.toString();
      return request<{
        products: any[];
        pagination: { total: number; page: number; limit: number; totalPages: number };
      }>(`/products${qStr ? `?${qStr}` : ""}`);
    },

    byId: (id: string) => request<any>(`/products/${id}`),

    create: (data: any) =>
      request<any>("/products", {
        method: "POST",
        body: JSON.stringify(data),
      }),

    update: (id: string, data: any) =>
      request<any>(`/products/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),

    delete: (id: string) =>
      request<any>(`/products/${id}`, {
        method: "DELETE",
      }),

    categories: () => request<any[]>("/products/categories"),
    brands: () => request<any[]>("/products/brands"),
  },

  orders: {
    list: (params: Record<string, any> = {}) => {
      const q = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== "") {
          q.append(k, String(v));
        }
      });
      const qStr = q.toString();
      return request<{
        orders: any[];
        pagination: { total: number; page: number; limit: number; totalPages: number };
      }>(`/orders${qStr ? `?${qStr}` : ""}`);
    },

    byId: (id: string) => request<any>(`/orders/${id}`),

    updateStatus: (
      id: string,
      data: {
        status: string;
        trackingNumber?: string;
        carrier?: string;
        internalNotes?: string;
      },
    ) =>
      request<any>(`/orders/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
  },

  payments: {
    refund: (data: { orderId: string; amount?: number; reason?: string }) =>
      request<any>("/payments/refund", {
        method: "POST",
        body: JSON.stringify(data),
      }),
  },

  coupons: {
    list: () => request<any[]>("/admin/coupons"),

    create: (data: {
      code: string;
      discountPercent?: number;
      discountAmount?: number;
      minSpend?: number;
      maxUses?: number;
      validUntil: string;
    }) =>
      request<any>("/admin/coupons", {
        method: "POST",
        body: JSON.stringify(data),
      }),

    toggle: (id: string, isActive: boolean) =>
      request<any>(`/admin/coupons/${id}/toggle`, {
        method: "PATCH",
        body: JSON.stringify({ isActive }),
      }),

    delete: (id: string) =>
      request<any>(`/admin/coupons/${id}`, {
        method: "DELETE",
      }),
  },

  reviews: {
    list: (page = 1, limit = 20) =>
      request<{
        reviews: any[];
        pagination: { total: number; page: number; limit: number; totalPages: number };
      }>(`/admin/reviews?page=${page}&limit=${limit}`),

    moderate: (id: string, isApproved: boolean) =>
      request<any>(`/reviews/${id}/moderate`, {
        method: "PATCH",
        body: JSON.stringify({ isApproved }),
      }),

    delete: (id: string) =>
      request<any>(`/reviews/${id}`, {
        method: "DELETE",
      }),
  },

  audit: {
    logs: (params: Record<string, any> = {}) => {
      const q = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== "") {
          q.append(k, String(v));
        }
      });
      const qStr = q.toString();
      return request<{
        items?: any[];
        logs?: any[];
        meta?: { total: number; page: number; limit: number; totalPages: number; hasNextPage?: boolean; hasPrevPage?: boolean };
        pagination?: { total: number; page: number; limit: number; totalPages: number };
      }>(`/audit-logs${qStr ? `?${qStr}` : ""}`);
    },
  },
};

