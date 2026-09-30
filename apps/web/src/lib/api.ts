import { getOrCreateSessionId } from "./utils";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const sessionId = getOrCreateSessionId();
  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("techstore_access_token")
      : null;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "x-session-id": sessionId,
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

  // Handle TransformInterceptor wrapper { success: true, data: ... }
  if (data && typeof data === "object" && "data" in data) {
    return data.data as T;
  }

  return data as T;
}

export const api = {
  products: {
    list: (params: Record<string, any> = {}) => {
      const query = new URLSearchParams();
      Object.entries(params).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== "") {
          if (Array.isArray(val)) {
            val.forEach((item) => query.append(key, item));
          } else {
            query.append(key, String(val));
          }
        }
      });
      const qStr = query.toString();
      return request<{
        products: any[];
        pagination: {
          total: number;
          page: number;
          limit: number;
          totalPages: number;
        };
      }>(`/products${qStr ? `?${qStr}` : ""}`);
    },

    bySlug: (slug: string) => request<any>(`/products/${slug}`),

    featured: (limit = 6) =>
      request<any[]>(`/products/featured?limit=${limit}`),

    newArrivals: (limit = 8) =>
      request<any[]>(`/products/new-arrivals?limit=${limit}`),

    categories: () => request<any[]>("/products/categories"),

    brands: () => request<any[]>("/products/brands"),

    compare: (items: string[]) =>
      request<{ products: any[]; specMatrix: any[] }>(
        `/products/compare?items=${items.join(",")}`,
      ),
  },

  search: {
    query: (q: string, category?: string, brand?: string, limit = 20) => {
      const params = new URLSearchParams({ q, limit: String(limit) });
      if (category) params.append("category", category);
      if (brand) params.append("brand", brand);
      return request<{ hits: any[]; total: number; source: string }>(
        `/search?${params.toString()}`,
      );
    },

    suggestions: (q: string, limit = 5) =>
      request<any[]>(`/search/suggestions?q=${encodeURIComponent(q)}&limit=${limit}`),
  },

  cart: {
    get: () => request<any>("/cart"),

    addItem: (variantId: string, quantity = 1) =>
      request<any>("/cart/items", {
        method: "POST",
        body: JSON.stringify({ variantId, quantity }),
      }),

    updateItem: (itemId: string, quantity: number) =>
      request<any>(`/cart/items/${itemId}`, {
        method: "PATCH",
        body: JSON.stringify({ quantity }),
      }),

    removeItem: (itemId: string) =>
      request<any>(`/cart/items/${itemId}`, {
        method: "DELETE",
      }),

    applyCoupon: (code: string) =>
      request<any>("/cart/coupon", {
        method: "POST",
        body: JSON.stringify({ code }),
      }),

    removeCoupon: () =>
      request<any>("/cart/coupon", {
        method: "DELETE",
      }),

    merge: (guestSessionId: string) =>
      request<any>("/cart/merge", {
        method: "POST",
        body: JSON.stringify({ guestSessionId }),
      }),
  },

  orders: {
    create: (data: { guestEmail?: string; shippingAddress: any }) =>
      request<any>("/orders", {
        method: "POST",
        body: JSON.stringify(data),
      }),

    mine: (page = 1, limit = 10) =>
      request<{ orders: any[]; pagination: any }>(
        `/orders/mine?page=${page}&limit=${limit}`,
      ),

    byId: (id: string) => request<any>(`/orders/${id}`),

    track: (orderNumber: string, email: string) =>
      request<any>(
        `/orders/track?orderNumber=${encodeURIComponent(orderNumber)}&email=${encodeURIComponent(email)}`,
      ),
  },

  payments: {
    createCheckoutSession: (orderId: string) =>
      request<{ sessionId: string; url: string; orderNumber: string }>(
        "/payments/create-checkout-session",
        {
          method: "POST",
          body: JSON.stringify({ orderId }),
        },
      ),
  },

  reviews: {
    byProduct: (productId: string, page = 1, limit = 10) =>
      request<{ reviews: any[]; pagination: any }>(
        `/products/${productId}/reviews?page=${page}&limit=${limit}`,
      ),

    create: (productId: string, data: { rating: number; title?: string; comment: string }) =>
      request<any>(`/products/${productId}/reviews`, {
        method: "POST",
        body: JSON.stringify(data),
      }),
  },

  auth: {
    register: (data: any) =>
      request<any>("/auth/register", {
        method: "POST",
        body: JSON.stringify(data),
      }),

    login: (data: any) =>
      request<any>("/auth/login", {
        method: "POST",
        body: JSON.stringify(data),
      }),

    me: () => request<any>("/auth/me"),

    logout: () =>
      request<any>("/auth/logout", {
        method: "POST",
      }),
  },
};
