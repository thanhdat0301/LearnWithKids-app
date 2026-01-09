import { API_CONFIG } from "./config";
import { storage } from "./storage";
import { ExtendedRequestInit } from "../types";

// Class lỗi chuẩn hóa để dễ catch ở component
export class ApiError extends Error {
  statusCode: number;
  data: any;

  constructor(message: string, statusCode: number, data?: any) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.data = data;
  }
}

async function request<T>(
  endpoint: string,
  options: ExtendedRequestInit = {}
): Promise<T> {
  const { silentErrors = false, ...fetchOptions } = options;
  const token = storage.getToken();

  // 1. Prepare Headers
  const headers: Record<string, string> = {
    ...(fetchOptions.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  // Tự động set Content-Type là JSON nếu không phải FormData
  if (!(fetchOptions.body instanceof FormData) && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  const fullUrl = `${API_CONFIG.BASE_URL}${endpoint}`;

  try {
    const response = await fetch(fullUrl, {
      ...fetchOptions,
      headers,
    });

    // 2. Handle Response
    if (!response.ok) {
      // Xử lý đọc body lỗi (JSON hoặc Text)
      let errorData: any = {};
      const contentType = response.headers.get("content-type");

      try {
        if (contentType?.includes("application/json")) {
          errorData = await response.json();
        } else {
          errorData = { message: await response.text() };
        }
      } catch (e) {
        errorData = { message: response.statusText };
      }

      // Log lỗi nếu không silent
      if (!silentErrors) {
        // Nếu là lỗi Server (5xx) hoặc lỗi mạng -> Dùng console.error (Màu đỏ)
        if (response.status >= 500) {
          console.error(
            `🔥 CRITICAL API ERROR ${response.status} at ${endpoint}`,
            errorData
          );
        }
        // Nếu là lỗi Client (4xx: Sai pass, sai validate) -> Dùng console.warn (Màu vàng)
        // Hoặc chỉ log khi đang ở môi trường Development
        else if (process.env.NODE_ENV === "development") {
          console.warn(
            `⚠️ Client Error ${response.status} at ${endpoint}:`,
            errorData.message || errorData
          );
        }
      }

      // Ném lỗi chuẩn hóa
      throw new ApiError(
        errorData.message || `HTTP Error ${response.status}`,
        response.status,
        errorData
      );
    }

    // 3. Parse Success Data
    // Nếu response rỗng (ví dụ 204 No Content), trả về null
    if (response.status === 204) return {} as T;

    return await response.json();
  } catch (error) {
    // Nếu lỗi đã là ApiError thì ném tiếp
    if (error instanceof ApiError) throw error;

    // Nếu lỗi mạng hoặc lỗi không xác định
    const message = error instanceof Error ? error.message : "Unknown error";
    if (!silentErrors) {
      console.error(`❌ Network/System Error at ${endpoint}:`, message);
    }
    throw new ApiError(message, 500);
  }
}

// Export các method shorthand cho gọn
export const httpClient = {
  get: <T>(url: string, options?: ExtendedRequestInit) =>
    request<T>(url, { ...options, method: "GET" }),

  post: <T>(url: string, body?: any, options?: ExtendedRequestInit) => {
    const isFormData = body instanceof FormData;
    return request<T>(url, {
      ...options,
      method: "POST",
      body: isFormData ? body : JSON.stringify(body),
      headers: isFormData
        ? { ...options?.headers } // Không set Content-Type cho FormData
        : {
            "Content-Type": "application/json",
            ...options?.headers,
          },
    });
  },

  put: <T>(url: string, body: any, options?: ExtendedRequestInit) => {
    const isFormData = body instanceof FormData;
    return request<T>(url, {
      ...options,
      method: "PUT",
      body: isFormData ? body : JSON.stringify(body), // ✅ FIX: Xử lý FormData
      headers: isFormData
        ? { ...options?.headers } // Không set Content-Type cho FormData
        : {
            "Content-Type": "application/json",
            ...options?.headers,
          },
    });
  },

  patch: <T>(url: string, body: any, options?: ExtendedRequestInit) => {
    const isFormData = body instanceof FormData;
    return request<T>(url, {
      ...options,
      method: "PATCH",
      body: isFormData ? body : JSON.stringify(body),
      headers: isFormData
        ? { ...options?.headers }
        : {
            "Content-Type": "application/json",
            ...options?.headers,
          },
    });
  },

  delete: <T>(url: string, options?: ExtendedRequestInit) =>
    request<T>(url, { ...options, method: "DELETE" }),
};
