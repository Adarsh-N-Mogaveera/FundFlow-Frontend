const BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:8080").replace(/\/+$/, "");

export async function apiFetch(endpoint: string, options: RequestInit = {}) {
  const path = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const token = localStorage.getItem("tracker_token");

  const headers = new Headers(options.headers || {});
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  if (options.body && typeof options.body === "string" && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  // Auto-logout if token is expired or rejected by Spring Security
  if (response.status === 401 && !path.startsWith("/api/auth")) {
    localStorage.removeItem("tracker_token");
    localStorage.removeItem("tracker_user");
    window.location.href = "/auth";
  }

  return response;
}
