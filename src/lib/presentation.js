export const asset = (file) => `/assets/${file}`;
export const statuses = { searching: "Ищет дом", reserved: "Забронирован", adopted: "Уже дома", hidden: "Скрыт" };
export const kinds = { dog: "Собака", cat: "Кошка", other: "Другое" };
export const sizes = { small: "Маленький", medium: "Средний", large: "Крупный" };
export const sexes = { male: "Мальчик", female: "Девочка" };
export const requestStatuses = { new: "Новая", in_progress: "В работе", closed: "Закрыта" };
export const ageGroups = { "under-1": "До 1 года", "1-3": "1–3 года", "3-7": "3–7 лет", "over-7": "Старше 7 лет" };
export const photoUrl = (file) => `/uploads/${encodeURIComponent(file)}`;

export function plural(value, forms) {
  const last = Math.abs(value) % 100;
  if (last > 10 && last < 20) return forms[2];
  if (last % 10 === 1) return forms[0];
  return last % 10 >= 2 && last % 10 <= 4 ? forms[1] : forms[2];
}

export function safeExternalUrl(value) {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

export function formatDate(date) {
  return new Intl.DateTimeFormat("ru-RU", { timeZone: "Europe/Moscow" }).format(new Date(date));
}
