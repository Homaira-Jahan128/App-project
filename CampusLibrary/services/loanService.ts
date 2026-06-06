import { api } from './api';
import { API_CONFIG } from '@/constants/Config';
import { Loan, LoanRequest } from '@/types';

// ─── Student: আমার loans দেখা ──────────────────────────────
export async function fetchMyLoans(): Promise<Loan[]> {
  return api.get<Loan[]>(API_CONFIG.ENDPOINTS.LOANS);
}

// ─── Student: নতুন book request করা ───────────────────────
interface CreateRequestPayload {
  bookId: string;
  durationDays: number;
}

// createLoanRequest function update করো
export async function createLoanRequest(payload: {
  bookId:       string;
  durationDays: number;
  libraryId:    string;
}): Promise<LoanRequest> {
  return api.post<LoanRequest>(
    API_CONFIG.ENDPOINTS.REQUESTS,
    {
      bookId:       payload.bookId,
      durationDays: payload.durationDays,
      libraryId:    payload.libraryId,
    }
  );
}

// ─── Librarian: সব pending requests দেখা ─────────────────
export async function fetchAllRequests(): Promise<LoanRequest[]> {
  return api.get<LoanRequest[]>(API_CONFIG.ENDPOINTS.REQUESTS);
}

// ─── Librarian: Request approve করা ───────────────────────
export async function approveRequest(
  requestId: string
): Promise<void> {
  return api.post<void>(
    API_CONFIG.ENDPOINTS.REQUEST_APPROVE(requestId),
    {}
  );
}

// ─── Librarian: Request reject করা ────────────────────────
export async function rejectRequest(
  requestId: string,
  reason: string
): Promise<void> {
  return api.post<void>(
    API_CONFIG.ENDPOINTS.REQUEST_REJECT(requestId),
    { reason }
  );
}

// ─── Librarian: সব active loans দেখা ─────────────────────
export async function fetchAllLoans(): Promise<Loan[]> {
  return api.get<Loan[]>(`${API_CONFIG.ENDPOINTS.LOANS}all/`);
}

// ─── Librarian: Return process করা ────────────────────────
export async function processReturn(
  loanId: string
): Promise<void> {
  return api.post<void>(
    API_CONFIG.ENDPOINTS.LOAN_RETURN(loanId),
    {}
  );
}