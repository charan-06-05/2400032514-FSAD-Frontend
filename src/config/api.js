
// ─── Base URL ────────────────────────────────────────────────────────────────
// Empty string → requests go to the same origin, which Vite's proxy
// forwards to http://localhost:8080. This eliminates CORS issues in dev.
// Empty string → all /api/* requests go to the same origin.
// Vite's dev server (vite.config.js) proxies them to http://localhost:8080.
// This eliminates CORS entirely in development.
// For production builds, set VITE_API_BASE in your .env file.
const API_BASE = import.meta.env.VITE_API_BASE ?? "";

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Unwraps ApiResponse<T> { status, message, data } or returns body as-is */
const unwrapApi = (json) => {
  if (!json || typeof json !== "object") return json;
  // Spring ApiResponse wrapper: { status, message, data }
  if ("data" in json) return json.data;
  return json;
};

const extractErrorMessage = (json) => {
  if (!json) return null;
  return (
    json.message ||
    json.error ||
    (Array.isArray(json.errors)
      ? json.errors.map((e) => e.defaultMessage || e.message || e).join(", ")
      : json.errors) ||
    json.detail ||
    (typeof json === "string" ? json : null)
  );
};

// ─── Role Utilities ───────────────────────────────────────────────────────────

export const normalizeRole = (role) => {
  if (role == null || role === "") return "";
  return String(role).trim().toUpperCase().replace(/^ROLE_/, "").toLowerCase();
};

export const toBackendRoleEnum = (role) => {
  const map = {
    admin: "ADMIN",
    investor: "INVESTOR",
    advisor: "ADVISOR",
    analyst: "ANALYST",
  };
  return map[normalizeRole(role)] || "INVESTOR";
};

// ─── Risk Utilities ───────────────────────────────────────────────────────────

export const riskToBackend = (risk) => {
  const m = { Low: "LOW", Medium: "MODERATE", High: "HIGH" };
  return m[risk] ?? "MODERATE";
};

export const riskFromBackend = (level) => {
  if (level == null || level === "") return "Medium";
  const u = String(level).toUpperCase();
  const m = { LOW: "Low", MODERATE: "Medium", HIGH: "High", VERY_HIGH: "High" };
  return m[u] || String(level);
};

// ─── Fund DTO Mappers ─────────────────────────────────────────────────────────

export const mapFundDto = (f) => {
  if (!f || typeof f !== "object") return null;
  const id = f.id != null ? String(f.id) : "";
  const name = f.fundName ?? f.name ?? "";
  const type = f.category ?? f.type ?? "";
  const nav = Number(f.nav ?? f.navPerUnit ?? 0);
  const return1y = Number(f.returns ?? f.return1y ?? f.oneYearReturn ?? 0);
  const risk = riskFromBackend(f.riskLevel ?? f.risk);
  const aum = f.aum != null ? Number(f.aum) : 0;
  if (!id) return null;
  return { id, name, type, nav, aum, return1y, risk };
};

export const toMutualFundRequest = (values) => ({
  fundName: values.name,
  category: values.type,
  riskLevel: riskToBackend(values.risk),
  returns: Number(values.return1y),
  nav: Number(values.nav),
  description: values.description?.trim() || "—",
});

// ─── Session / Auth Storage ───────────────────────────────────────────────────

export const parseLoginResponse = (body) => {
  const data = unwrapApi(body) ?? body;
  return {
    token: data?.token ?? data?.accessToken ?? data?.jwt,
    role: normalizeRole(data?.role ?? data?.authority ?? ""),
    username: data?.email ?? data?.username ?? data?.name ?? "",
    userId: data?.userId ?? null,
  };
};

export const getToken = () => localStorage.getItem("token");

export const getUserId = () => {
  try {
    const u = JSON.parse(localStorage.getItem("user") || "{}");
    return u.userId ?? null;
  } catch {
    return null;
  }
};

export const getRole = () => {
  try {
    const u = JSON.parse(localStorage.getItem("user") || "{}");
    return u.role ?? null;
  } catch {
    return null;
  }
};

export const clearAuth = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

export const setSession = ({ token, username, role, userId }) => {
  if (token) localStorage.setItem("token", token);
  localStorage.setItem(
    "user",
    JSON.stringify({ username, role: normalizeRole(role), userId })
  );
};

// ─── Request Helpers ──────────────────────────────────────────────────────────

export const authHeaders = () => {
  const token = getToken();
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

async function handleResponse(res) {
  let json = null;
  const text = await res.text();
  try {
    json = text ? JSON.parse(text) : null;
  } catch (_) {
    json = null;
  }
  if (!res.ok) {
    // 401 → clear stale token automatically
    if (res.status === 401) {
      clearAuth();
    }
    throw new Error(
      extractErrorMessage(json) || `HTTP ${res.status} ${res.statusText}`
    );
  }
  return json ? unwrapApi(json) : null;
}

// ─── Generic CRUD Methods ─────────────────────────────────────────────────────

export const get = async (path) => {
  const res = await fetch(`${API_BASE}${path}`, { headers: authHeaders() });
  return handleResponse(res);
};

export const post = async (path, body) => {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(body),
  });
  return handleResponse(res);
};

export const put = async (path, body) => {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "PUT",
    headers: authHeaders(),
    body: JSON.stringify(body),
  });
  return handleResponse(res);
};

export const del = async (path) => {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  return handleResponse(res);
};

// ─── Auth APIs ────────────────────────────────────────────────────────────────

export const loginAPI = async (email, password) => {
  const res = await fetch(`${API_BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  let json = null;
  const text = await res.text();
  try {
    json = text ? JSON.parse(text) : null;
  } catch (_) {
    json = null;
  }
  if (!res.ok)
    throw new Error(extractErrorMessage(json) || `HTTP ${res.status}`);
  return json;
};

export const registerAPI = async ({ name, email, password, role }) => {
  const res = await fetch(`${API_BASE}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name,
      email,
      password,
      role: toBackendRoleEnum(role),
    }),
  });
  let json = null;
  const text = await res.text();
  try {
    json = text ? JSON.parse(text) : null;
  } catch (_) {
    json = null;
  }
  if (!res.ok)
    throw new Error(extractErrorMessage(json) || `HTTP ${res.status}`);
  return json;
};

// ─── Mutual Fund APIs ─────────────────────────────────────────────────────────

export const getFundsAPI = async () => get("/api/funds");

export const getFundByIdAPI = async (id) => get(`/api/funds/${id}`);

export const searchFundsAPI = async (name) =>
  get(`/api/funds/search?name=${encodeURIComponent(name)}`);

export const getFundsByCategoryAPI = async (category) =>
  get(`/api/funds/category/${encodeURIComponent(category)}`);

export const getFundsByRiskAPI = async (level) =>
  get(`/api/funds/risk/${encodeURIComponent(level)}`);

export const createFundAPI = async (body) => post("/api/funds", body);

export const updateFundAPI = async (id, body) => put(`/api/funds/${id}`, body);

export const deleteFundAPI = async (id) => del(`/api/funds/${id}`);

// ─── User APIs ────────────────────────────────────────────────────────────────

export const getUsersAPI = async () => get("/api/users");

export const getUserByIdAPI = async (id) => get(`/api/users/${id}`);

export const getUserByEmailAPI = async (email) =>
  get(`/api/users/email?email=${encodeURIComponent(email)}`);

// ─── Investment APIs ──────────────────────────────────────────────────────────

export const createInvestmentAPI = async ({
  userId,
  fundId,
  amount,
  investmentType = "LUMP_SUM",
}) =>
  post("/api/investments", {
    userId: Number(userId),
    fundId: Number(fundId),
    amount: Number(amount),
    type: investmentType,
  });

export const getAllInvestmentsAPI = async () => get("/api/investments");

export const getUserInvestmentsAPI = async (userId) =>
  get(`/api/investments/user/${userId}`);

export const getActiveUserInvestmentsAPI = async (userId) =>
  get(`/api/investments/user/${userId}/active`);

export const getTotalInvestmentAPI = async (userId) =>
  get(`/api/investments/user/${userId}/total`);

export const redeemInvestmentAPI = async (id) =>
  put(`/api/investments/${id}/redeem`, {});

// ─── Analytics APIs ───────────────────────────────────────────────────────────

export const getTopFundsAPI = async (limit = 10) =>
  get(`/api/analytics/top-funds?limit=${limit}`);

export const getRiskVsReturnAPI = async () =>
  get("/api/analytics/risk-vs-return");

export const getMonthlyReportAPI = async (year, userId) => {
  const params = new URLSearchParams();
  if (year) params.append("year", year);
  if (userId) params.append("userId", userId);
  return get(`/api/analytics/monthly-report?${params.toString()}`);
};

// ─── Recommendation APIs ──────────────────────────────────────────────────────

export const getTopBuysAPI = async (advisorId, limit = 10) =>
  get(
    `/api/recommendations/top-buys?advisorId=${advisorId}&limit=${limit}`
  );

export const getRecommendationsByRiskAPI = async (advisorId, riskLevel) =>
  get(
    `/api/recommendations/by-risk?advisorId=${advisorId}&riskLevel=${encodeURIComponent(
      riskLevel
    )}`
  );

export const getRecommendationsByCategoryAPI = async (advisorId, category) =>
  get(
    `/api/recommendations/by-category?advisorId=${advisorId}&category=${encodeURIComponent(
      category
    )}`
  );

export const createCustomRecommendationAPI = async ({
  advisorId,
  fundId,
  action,
  rationale,
}) => post("/api/recommendations/custom", { advisorId, fundId, action, rationale });
