const DAYS_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const MONTHS_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

/**
 * Format integer amount to Indonesian Rupiah without decimals: "Rp 28.000"
 */
export function formatRupiah(amount) {
  const num = Math.round(Number(amount) || 0);
  const abs = Math.abs(num);
  const formatted = abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return num < 0 ? `-Rp ${formatted}` : `Rp ${formatted}`;
}

/**
 * Format timestamp to "Sabtu, 07 Nov 2026 · 21.09 WIB"
 */
export function formatDateTimeWIB(timestamp) {
  const d = new Date(timestamp);
  const day = DAYS_ID[d.getDay()];
  const date = String(d.getDate()).padStart(2, '0');
  const month = MONTHS_ID[d.getMonth()];
  const year = d.getFullYear();
  const hours = String(d.getHours()).padStart(2, '0');
  const mins = String(d.getMinutes()).padStart(2, '0');
  return `${day}, ${date} ${month} ${year} · ${hours}.${mins} WIB`;
}

export function formatTimeOnly(timestamp) {
  const d = new Date(timestamp);
  const hours = String(d.getHours()).padStart(2, '0');
  const mins = String(d.getMinutes()).padStart(2, '0');
  return `${hours}:${mins}`;
}

export function getElapsedMinutes(timestamp, now = Date.now()) {
  return Math.max(0, Math.floor((now - timestamp) / 60000));
}

export function formatCountdown(seconds) {
  const clamped = Math.max(0, Math.floor(seconds));
  const m = String(Math.floor(clamped / 60)).padStart(2, '0');
  const s = String(clamped % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export function sanitizeId(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}
