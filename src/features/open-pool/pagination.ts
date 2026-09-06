export function openPoolPagination(input: string | undefined, total: number) {
  const take = 100;
  const pages = Math.max(1, Math.ceil(total / take));
  const requested = input && /^\d+$/.test(input) ? Number(input) : 1;
  const page = Math.max(1, Math.min(pages, requested));
  return { page, pages, skip: (page - 1) * take, take };
}
