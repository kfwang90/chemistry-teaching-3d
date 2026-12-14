export const PAGE_SIZE = 10;

export function getPageCount(totalItems, pageSize = PAGE_SIZE) {
  if (!Number.isFinite(totalItems) || totalItems <= 0) return 0;
  if (!Number.isFinite(pageSize) || pageSize <= 0) return 0;
  return Math.ceil(totalItems / pageSize);
}

export function clampPage(page, totalPages) {
  if (!Number.isFinite(totalPages) || totalPages <= 1) return 1;
  const safePage = Number.isFinite(page) ? Math.trunc(page) : 1;
  return Math.min(Math.max(safePage, 1), totalPages);
}

export function paginate(items, page = 1, pageSize = PAGE_SIZE) {
  const totalPages = getPageCount(items.length, pageSize);
  if (totalPages === 0) return [];
  const safePage = clampPage(page, totalPages);
  const start = (safePage - 1) * pageSize;
  return items.slice(start, start + pageSize);
}
