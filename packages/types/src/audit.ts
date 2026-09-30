export enum AuditAction {
  USER_LOGIN_SUCCESS = "USER_LOGIN_SUCCESS",
  USER_LOGIN_FAILURE = "USER_LOGIN_FAILURE",
  USER_LOGOUT = "USER_LOGOUT",
  USER_2FA_ENABLED = "USER_2FA_ENABLED",
  USER_2FA_DISABLED = "USER_2FA_DISABLED",
  USER_ROLE_CHANGED = "USER_ROLE_CHANGED",
  PRODUCT_CREATED = "PRODUCT_CREATED",
  PRODUCT_UPDATED = "PRODUCT_UPDATED",
  PRODUCT_DELETED = "PRODUCT_DELETED",
  INVENTORY_ADJUSTED = "INVENTORY_ADJUSTED",
  ORDER_STATUS_CHANGED = "ORDER_STATUS_CHANGED",
  ORDER_REFUNDED = "ORDER_REFUNDED",
  COUPON_CREATED = "COUPON_CREATED",
  COUPON_DELETED = "COUPON_DELETED",
}

export interface AuditLogEntry {
  id: string;
  actorId?: string | null;
  actorEmail?: string | null;
  action: AuditAction;
  resource: string;
  resourceId?: string | null;
  ipAddress: string;
  userAgent?: string | null;
  details?: Record<string, unknown> | null;
  createdAt: Date;
}
