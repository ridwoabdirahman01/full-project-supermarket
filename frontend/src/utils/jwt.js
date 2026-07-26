/**
 * Parses a JWT token and returns its decoded payload claims.
 */
export const decodeToken = (token) => {
  if (!token) return null;
  try {
    const base64Url = token.split('.')[1];
    if (!base64Url) return null;
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    console.error('Failed to decode JWT token', e);
    return null;
  }
};

/**
 * Checks if the JWT token is expired.
 */
export const isTokenExpired = (token) => {
  const decoded = decodeToken(token);
  if (!decoded || !decoded.exp) return true;
  const currentTime = Date.now() / 1000;
  return decoded.exp < currentTime;
};

/**
 * Extract normalized role string e.g. "ADMIN" or "CASHIER"
 */
export const getNormalizedRole = (role) => {
  if (!role) return '';
  const r = role.toString().toUpperCase();
  if (r.includes('ADMIN')) return 'ADMIN';
  if (r.includes('CASHIER')) return 'CASHIER';
  return r;
};
