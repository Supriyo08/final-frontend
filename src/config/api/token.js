// Central access-token store. The access token is kept in memory (fast) and
// mirrored to localStorage so it survives reloads. The refresh token lives in
// an httpOnly cookie set by the API and is never touched here.

let accessToken = null;

export const getAccessToken = () =>
  accessToken || localStorage.getItem("accessToken");

export const setAccessToken = (token) => {
  accessToken = token || null;
  if (token) localStorage.setItem("accessToken", token);
  else localStorage.removeItem("accessToken");
};

export const clearAuth = () => {
  accessToken = null;
  localStorage.removeItem("accessToken");
  localStorage.removeItem("userDetails");
};
