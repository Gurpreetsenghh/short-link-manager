export type Link = {
  id: number;
  slug: string;
  destination: string;
  cap: number | null;
  clickCount: number;
  disabled: boolean;
  createdAt: string;
};

export type ListResponse = {
  items: Link[];
  page: number;
  limit: number;
  total: number;
};

export type DetailResponse = {
  link: Link;
  clicksByDay: { date: string; count: number }[];
};

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let body: any = {};
    try {
      body = await res.json();
    } catch {
      /* ignore */
    }
    throw new Error(body.error ?? `Request failed with status ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export function listLinks(params: { q?: string; page?: number; limit?: number }) {
  const search = new URLSearchParams();
  if (params.q) search.set("q", params.q);
  if (params.page) search.set("page", String(params.page));
  if (params.limit) search.set("limit", String(params.limit));
  return fetch(`/api/links?${search.toString()}`).then((r) => handle<ListResponse>(r));
}

export function createLink(data: { destination: string; slug?: string; cap?: number | null }) {
  return fetch("/api/links", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  }).then((r) => handle<Link>(r));
}

export function getLink(id: number) {
  return fetch(`/api/links/${id}`).then((r) => handle<DetailResponse>(r));
}

export function setDisabled(id: number, disabled: boolean) {
  return fetch(`/api/links/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ disabled }),
  }).then((r) => handle<Link>(r));
}

export function deleteLink(id: number) {
  return fetch(`/api/links/${id}`, { method: "DELETE" }).then((r) => handle<void>(r));
}