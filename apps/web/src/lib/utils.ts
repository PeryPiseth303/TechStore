import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format currency in cents to USD string (e.g. 119900 -> "$1,199.00")
 */
export function formatPrice(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}

/**
 * Format date to human-readable string
 */
export function formatDate(dateString: string | Date): string {
  const date = typeof dateString === "string" ? new Date(dateString) : dateString;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

/**
 * Generate a random guest session ID if one doesn't exist
 */
export function getOrCreateSessionId(): string {
  if (typeof window === "undefined") return "guest-session-server";
  let sessionId = localStorage.getItem("techstore_session_id");
  if (!sessionId) {
    sessionId = "guest_" + Math.random().toString(36).substring(2, 15) + "_" + Date.now();
    localStorage.setItem("techstore_session_id", sessionId);
  }
  return sessionId;
}
