export function decodeJwtEmail(token: string): string | null {
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    return payload.sub ?? null;
  } catch {
    return null;
  }
}

export function persistAuth(token: string, name: string) {
  localStorage.setItem("auth_token", token);
  localStorage.setItem("auth_user_name", name);
  localStorage.setItem("isAuthenticated", "true");
}

export function clearAuth() {
  localStorage.removeItem("auth_token");
  localStorage.removeItem("auth_user_name");
  localStorage.removeItem("isAuthenticated");
}

export function isTokenExpired(token: string): boolean {
  try {
    const { exp } = JSON.parse(atob(token.split(".")[1]));
    return Date.now() >= exp * 1000;
  } catch {
    return true;
  }
}
