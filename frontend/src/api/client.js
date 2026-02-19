const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

async function parseError(res) {
  try {
    const data = await res.json();

    // FastAPI validation errors can be [{loc, msg, type}, ...]
    if (Array.isArray(data?.detail)) {
      return (
        data.detail
          .map((d) => d?.msg)
          .filter(Boolean)
          .join(", ") || "Validation error"
      );
    }

    return data?.detail || data?.message || JSON.stringify(data);
  } catch {
    try {
      return await res.text();
    } catch {
      return "Request failed";
    }
  }
}

export async function login(email, password) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });

  if (!res.ok) {
    const msg = await parseError(res);
    throw new Error(msg || "Login failed");
  }

  return res.json();
}

export async function registerUser(payload) {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const msg = await parseError(res);
    throw new Error(msg || "Register failed");
  }

  return res.json();
}


/**
 * ✅ /predict (your existing Predict.jsx uses this)
 */
export async function predictImage(file, token, { threshold = 0.35, topK = 5 } = {}) {
  if (!file) throw new Error("No image selected");
  if (!token) throw new Error("Missing token. Please login again.");

  const formData = new FormData();
  formData.append("file", file);

  const params = new URLSearchParams();
  params.set("threshold", String(threshold));
  params.set("top_k", String(topK));

  const res = await fetch(`${API_BASE}/predict?${params.toString()}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData
  });

  if (!res.ok) {
    if (res.status === 401 || res.status === 403) {
      throw new Error("Session expired. Please login again.");
    }
    const msg = await parseError(res);
    throw new Error(msg || "Prediction failed");
  }

  return res.json();
}

/**
 * ✅ Home feed designs
 */
export async function getDesigns({ tag, limit = 30, offset = 0 } = {}) {
  const params = new URLSearchParams();
  if (tag) params.set("tag", tag);
  params.set("limit", String(limit));
  params.set("offset", String(offset));

  const res = await fetch(`${API_BASE}/designs?${params.toString()}`);
  if (!res.ok) {
    const msg = await parseError(res);
    throw new Error(msg || "Failed to load designs");
  }
  return res.json();
}

/**
 * ✅ Designer upload design post
 */
export async function createDesign(file, token, { title } = {}) {
  if (!file) throw new Error("Please select an image");
  if (!token) throw new Error("Missing token. Please login again.");

  const formData = new FormData();
  formData.append("file", file);
  if (title) formData.append("title", title);

  const res = await fetch(`${API_BASE}/designs`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData
  });

  if (!res.ok) {
    if (res.status === 401 || res.status === 403) {
      throw new Error("Session expired. Please login again.");
    }
    const msg = await parseError(res);
    throw new Error(msg || "Failed to create design");
  }

  return res.json();
}

/**
 * ✅ Customer match designs
 */
export async function matchDesigns(file, token, { threshold = 0.35, topK = 5 } = {}) {
  if (!file) throw new Error("Please select an image");
  if (!token) throw new Error("Missing token. Please login again.");

  const formData = new FormData();
  formData.append("file", file);

  const params = new URLSearchParams();
  params.set("threshold", String(threshold));
  params.set("top_k", String(topK));

  const res = await fetch(`${API_BASE}/match?${params.toString()}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData
  });

  if (!res.ok) {
    if (res.status === 401 || res.status === 403) {
      throw new Error("Session expired. Please login again.");
    }
    const msg = await parseError(res);
    throw new Error(msg || "Matching failed");
  }

  return res.json();
}
