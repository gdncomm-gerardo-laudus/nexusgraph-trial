const BASE = "/api";

function getToken() {
  return localStorage.getItem("nexusgraph_token");
}

async function request(path, options = {}) {
  const token = getToken();
  const res = await fetch(`${BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) {
    const msg = data?.error?.message || `HTTP ${res.status}`;
    throw new Error(msg);
  }
  return data;
}

// Multipart request — do NOT set Content-Type; the browser adds the boundary.
async function requestForm(path, formData) {
  const token = getToken();
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: formData,
  });
  const data = await res.json();
  if (!res.ok) {
    const msg = data?.error?.message || `HTTP ${res.status}`;
    throw new Error(msg);
  }
  return data;
}

export const api = {
  auth: {
    listUsers: () => request("/auth/users"),
    login: (userId) =>
      request("/auth/login", { method: "POST", body: JSON.stringify({ userId }) }),
    logout: () => {
      localStorage.removeItem("nexusgraph_token");
      localStorage.removeItem("nexusgraph_user");
    },
    me: () => request("/auth/me"),
  },
  experts: {
    search: (topic) => request(`/experts?topic=${encodeURIComponent(topic)}`),
    getById: (id) => request(`/experts/${id}`),
  },
  projects: {
    list: () => request("/projects"),
    get: (id) => request(`/projects/${id}`),
    create: ({ name, description, visibilityScope }) =>
      request("/projects", {
        method: "POST",
        body: JSON.stringify({ name, description, visibilityScope }),
      }),
    // formData carries: title, visibilityScope, and either `file` or `text`.
    ingest: (id, formData) => requestForm(`/projects/${id}/documents`, formData),
    // Web search: returns { results: [{title,url,snippet}] }. Nothing is ingested yet.
    webSearch: (id, { query, maxResults }) =>
      request(`/projects/${id}/search`, {
        method: "POST",
        body: JSON.stringify({ query, maxResults }),
      }),
    // Ingest selected web results: selections = [{title,url}].
    ingestWeb: (id, { selections, visibilityScope }) =>
      request(`/projects/${id}/documents/web`, {
        method: "POST",
        body: JSON.stringify({ selections, visibilityScope }),
      }),
    ask: (id, question) =>
      request(`/projects/${id}/ask`, {
        method: "POST",
        body: JSON.stringify({ question }),
      }),
  },
};
