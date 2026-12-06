const BASE_URL = "/api";

export async function apiClient(endpoint, options = {}) {
  const token =
    typeof localStorage !== "undefined" ? localStorage.getItem("authToken") : null;

  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const url = endpoint.startsWith("http") ? endpoint : `${BASE_URL}${endpoint}`;
  const res = await fetch(url, { ...options, headers });

  if (res.status === 204) {
    return null;
  }

  let data = null;
  const text = typeof res.text === "function" ? await res.text() : null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  } else if (typeof res.json === "function") {
    // support minimal fetch mocks that only implement .json()
    data = await res.json();
  }

  if (!res.ok) {
    const message =
      data?.error ||
      data?.message ||
      (typeof data === "string" && data) ||
      `Request failed with status ${res.status}`;
    throw new Error(message);
  }

  return data;
}
