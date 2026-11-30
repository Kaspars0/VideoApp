// Simple XSS protection: strip HTML tags and angle brackets from input.
export const clean = (s) => String(s ?? '').replace(/<[^>]*>?/g, '').replace(/[<>]/g, '');

// 15200 -> "15.2K", 1500000 -> "1.5M"
export function formatViews(n) {
  n = Number(n) || 0;
  if (n >= 1e9) return (n / 1e9).toFixed(1).replace(/\.0$/, '') + 'B';
  if (n >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
  if (n >= 1e3) return (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K';
  return String(n);
}

// "2026-11-24T09:19:13+00:00" -> "1 week ago"
export function timeAgo(iso) {
  const seconds = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  const units = [
    ['year', 31536000], ['month', 2592000], ['week', 604800],
    ['day', 86400], ['hour', 3600], ['minute', 60],
  ];
  for (const [name, secs] of units) {
    const v = Math.floor(seconds / secs);
    if (v >= 1) return `${v} ${name}${v > 1 ? 's' : ''} ago`;
  }
  return 'just now';
}

// "Lucas", "Williams" -> "LW"
export const initials = (first, last) =>
  ((first?.[0] || '') + (last?.[0] || '')).toUpperCase();