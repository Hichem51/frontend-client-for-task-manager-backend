const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");

const buildError = async (response) => {
  let payload = {};

  try {
    payload = await response.json();
  } catch (error) {
    payload = {};
  }

  const validationErrors = Array.isArray(payload.errors)
    ? payload.errors.map((item) => item.message).join(" ")
    : "";

  return new Error(payload.message || validationErrors || "Request failed");
};

const request = async (path, options = {}) => {
  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      ...(options.headers || {}),
    },
    method: options.method || "GET",
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (!response.ok) {
    throw await buildError(response);
  }

  return response.status === 204 ? null : response.json();
};

export const authApi = {
  login: (payload) =>
    request("/users/login", {
      method: "POST",
      body: payload,
    }),
  register: (payload) =>
    request("/users/register", {
      method: "POST",
      body: payload,
    }),
  me: (token) =>
    request("/users/me", {
      token,
    }),
};

export const taskApi = {
  list: (token) =>
    request("/tasks", {
      token,
    }),
  create: (token, payload) =>
    request("/tasks", {
      method: "POST",
      token,
      body: payload,
    }),
  update: (token, taskId, payload) =>
    request(`/tasks/${taskId}`, {
      method: "PATCH",
      token,
      body: payload,
    }),
  remove: (token, taskId) =>
    request(`/tasks/${taskId}`, {
      method: "DELETE",
      token,
    }),
};

export const activityApi = {
  list: (token, limit = 8) =>
    request(`/activity-logs?limit=${limit}`, {
      token,
    }),
};

export { API_URL };
