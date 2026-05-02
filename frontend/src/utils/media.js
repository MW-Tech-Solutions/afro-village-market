const apiBase = import.meta.env.VITE_API_URL || 'http://localhost/afrovillage_market/backend/public';
const backendOrigin = new URL(apiBase).origin;

export function mediaUrl(path, fallback = '/images/afromarket.jpeg') {
  if (!path) return fallback;
  if (/^(https?:|data:|blob:)/i.test(path)) return path;
  if (path.startsWith('/afrovillage_market/')) return `${backendOrigin}${path}`;
  return path;
}
