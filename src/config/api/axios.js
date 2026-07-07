import axios from "axios";
import { getAccessToken, setAccessToken, clearAuth } from "./token";

// Base URL comes from Vite env (see .env). Defaults to the local API.
const baseURL = import.meta.env.VITE_API_URL || "http://localhost:3500";

const instance = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
  withCredentials: true, // send/receive the refresh-token cookie
});

// Attach the bearer access token to every request that has one.
instance.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// On an expired/invalid access token, transparently refresh once and retry.
let refreshing = null;

instance.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;

    // Don't try to refresh the refresh/login calls themselves.
    const isAuthCall = original?.url?.includes("/auth/");

    if ((status === 401 || status === 403) && !original?._retry && !isAuthCall) {
      original._retry = true;
      try {
        // Coalesce concurrent refreshes into one network call.
        refreshing =
          refreshing ||
          axios
            .get(`${baseURL}/auth/refresh`, { withCredentials: true })
            .finally(() => {
              const p = refreshing;
              // clear after settling
              Promise.resolve(p).finally(() => (refreshing = null));
            });
        const { data } = await refreshing;
        refreshing = null;
        setAccessToken(data.accessToken);
        original.headers.Authorization = `Bearer ${data.accessToken}`;
        return instance(original);
      } catch (refreshErr) {
        refreshing = null;
        clearAuth();
        // Bounce to login if we're inside the app.
        if (!window.location.pathname.startsWith("/register")) {
          window.location.assign("/");
        }
        return Promise.reject(refreshErr);
      }
    }

    return Promise.reject(error);
  }
);

export default instance;
export { baseURL };
