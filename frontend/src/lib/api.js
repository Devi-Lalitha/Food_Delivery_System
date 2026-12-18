/* =========================================================
   Common API Helper (src/lib/api.js)
   Centralizes all fetch requests to the FastAPI backend.
   Always sends `credentials: "include"` so HTTP-only JWT cookies
   are automatically included on every request.
========================================================= */

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

function getApiBaseUrl() {
  if (typeof window !== "undefined" && window.location.hostname === "127.0.0.1") {
    return API_BASE_URL.replace("://localhost", "://127.0.0.1");
  }
  return API_BASE_URL;
}

/**
 * Perform a JSON HTTP request to FastAPI.
 * Throws an Error with a user-friendly message if the response is not OK.
 */
export async function apiRequest(path, options = {}) {
  const { method = "GET", body, headers = {} } = options;

  const config = {
    method,
    credentials: "include",
    headers: {
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...headers
    }
  };

  if (body !== undefined) {
    config.body = JSON.stringify(body);
  }

  const baseUrl = getApiBaseUrl();
  let response;
  try {
    response = await fetch(`${baseUrl}${path}`, config);
  } catch (networkError) {
    throw new Error(
      "Cannot reach the FastAPI backend. Make sure it is running at " + baseUrl
    );
  }

  let data = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    data = await response.json();
  }

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    if (data?.detail) {
      if (typeof data.detail === "string") {
        message = data.detail;
      } else if (Array.isArray(data.detail) && data.detail.length > 0) {
        message = data.detail.map((item) => item.msg).join(" ");
      }
    }
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return data;
}

// --- Public API ---
export const getProducts = () => apiRequest("/products");

// --- Auth API ---
export const registerUserApi = (payload) =>
  apiRequest("/auth/register", { method: "POST", body: payload });

export const loginUserApi = (payload) =>
  apiRequest("/auth/login", { method: "POST", body: payload });

export const fetchCurrentUserApi = () => apiRequest("/auth/me");

export const logoutUserApi = () =>
  apiRequest("/auth/logout", { method: "POST" });

// --- Customer API ---
export const getCustomerDashboardApi = () => apiRequest("/customer/dashboard");

export const getCustomerProfileApi = () => apiRequest("/customer/profile");

export const updateCustomerProfileApi = (payload) =>
  apiRequest("/customer/profile", { method: "PUT", body: payload });

export const getCustomerOrdersApi = () => apiRequest("/customer/orders");

export const placeCustomerOrderApi = (payload) =>
  apiRequest("/customer/orders", { method: "POST", body: payload });

// --- Admin API ---
export const getAdminDashboardApi = () => apiRequest("/admin/dashboard");

export const getAdminUsersApi = () => apiRequest("/admin/users");

export const getAdminOrdersApi = () => apiRequest("/admin/orders");

export const updateAdminOrderStatusApi = (orderId, status) =>
  apiRequest(`/admin/orders/${orderId}/status`, {
    method: "PATCH",
    body: { status }
  });

export const createAdminProductApi = (payload) =>
  apiRequest("/admin/products", { method: "POST", body: payload });

export const updateAdminProductApi = (productId, payload) =>
  apiRequest(`/admin/products/${productId}`, { method: "PUT", body: payload });

export const deleteAdminProductApi = (productId) =>
  apiRequest(`/admin/products/${productId}`, { method: "DELETE" });
