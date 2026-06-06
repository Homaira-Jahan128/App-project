import { api } from './api';
import { API_CONFIG, APP_CONFIG } from '@/constants/Config';
import { Book, CreateBookPayload } from '@/types';

// ── Books list আনো ─────────────────────────────────────
interface FetchBooksParams {
  type?:   'book' | 'paper';
  search?: string;
  page?:   number;
}

export async function fetchBooks(
  params: FetchBooksParams = {}
): Promise<Book[]> {
  const query = new URLSearchParams();

  if (params.type)   query.append('type',   params.type);
  if (params.search) query.append('search', params.search);
  query.append('page',      String(params.page ?? 1));
  query.append('page_size', String(APP_CONFIG.PAGE_SIZE));

  const endpoint = `${API_CONFIG.ENDPOINTS.BOOKS}?${query.toString()}`;
  return api.get<Book[]>(endpoint);
}

// ── একটা book এর detail আনো ────────────────────────────
export async function fetchBookById(id: string): Promise<Book> {
  return api.get<Book>(API_CONFIG.ENDPOINTS.BOOK_DETAIL(id));
}

// ── নতুন book যোগ করো (Librarian) ─────────────────────
export async function createBook(payload: {
  type:         string;
  title:        string;
  author:       string;
  description:  string;
  shelf:        string;
  total_copies: number;
  library:      number;
  tag:          string;
}): Promise<Book> {
  return api.post<Book>(API_CONFIG.ENDPOINTS.BOOKS, payload);
}

// ── Book copies update করো (Librarian) ─────────────────
export async function updateBookCopies(
  id:          string,
  totalCopies: number
): Promise<Book> {
  return api.patch<Book>(
    API_CONFIG.ENDPOINTS.BOOK_UPDATE(id),
    { total_copies: totalCopies }
  );
}

// ── Book info update করো (Librarian) ───────────────────
export async function updateBook(
  id:   string,
  data: Partial<{
    title:        string;
    author:       string;
    tag:          string;
    description:  string;
    shelf:        string;
    total_copies: number;
  }>
): Promise<Book> {
  return api.patch<Book>(API_CONFIG.ENDPOINTS.BOOK_UPDATE(id), data);
}