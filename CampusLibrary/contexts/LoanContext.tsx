import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from 'react';
import { Loan, LoanRequest } from '@/types';
import {
  fetchMyLoans,
  createLoanRequest,
  fetchAllLoans,
  fetchAllRequests,
  approveRequest,
  rejectRequest,
  processReturn,
} from '@/services/loanService';
import { useAuth } from './AuthContext';

// ─── Context Shape ─────────────────────────────────────────
interface LoanContextData {
  // Student এর data
  myLoans: Loan[];
  myLoansLoading: boolean;
  myLoansError: string | null;
  refreshMyLoans: () => Promise<void>;
  requestBook: (bookId: string, days: number) => Promise<void>;

  // Librarian এর data
  allLoans: Loan[];
  allLoansLoading: boolean;
  pendingRequests: LoanRequest[];
  requestsLoading: boolean;
  refreshAllLoans: () => Promise<void>;
  refreshRequests: () => Promise<void>;
  approveBookRequest: (requestId: string) => Promise<void>;
  rejectBookRequest: (
    requestId: string,
    reason: string
  ) => Promise<void>;
  returnBook: (loanId: string) => Promise<void>;
}

// ─── Context তৈরি ──────────────────────────────────────────
const LoanContext = createContext<LoanContextData>(
  {} as LoanContextData
);

// ─── Provider ──────────────────────────────────────────────
export function LoanProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isAuthenticated } = useAuth();
  const isLibrarian = user?.role === 'librarian';

  // ── Student State ──────────────────────────────────────
  const [myLoans, setMyLoans]             = useState<Loan[]>([]);
  const [myLoansLoading, setMyLoansLoading] = useState(false);
  const [myLoansError, setMyLoansError]   = useState<string | null>(null);

  // ── Librarian State ────────────────────────────────────
  const [allLoans, setAllLoans]           = useState<Loan[]>([]);
  const [allLoansLoading, setAllLoansLoading] = useState(false);
  const [pendingRequests, setPendingRequests] = useState<LoanRequest[]>([]);
  const [requestsLoading, setRequestsLoading] = useState(false);

  // ── Login হলে data load করো ───────────────────────────
  useEffect(() => {
    if (!isAuthenticated) return;

    if (isLibrarian) {
      refreshAllLoans();
      refreshRequests();
    } else {
      refreshMyLoans();
    }
  }, [isAuthenticated, isLibrarian]);

  // ── Student: আমার loans আনো ───────────────────────────
  const refreshMyLoans = useCallback(async () => {
    setMyLoansLoading(true);
    setMyLoansError(null);
    try {
      const loans = await fetchMyLoans();
      setMyLoans(loans);
    } catch (err: any) {
      setMyLoansError(err.message ?? 'Failed to load loans.');
    } finally {
      setMyLoansLoading(false);
    }
  }, []);

  // ── Student: Book request করো ─────────────────────────
  // requestBook function এ libraryId যোগ করো
const requestBook = useCallback(
  async (bookId: string, days: number, libraryId: string) => {
    await createLoanRequest({
      bookId,
      durationDays: days,
      libraryId,       // ← এই library র librarian কে যাবে
    });
    await refreshMyLoans();
  },
  [refreshMyLoans]
);

  // ── Librarian: সব loans আনো ───────────────────────────
  const refreshAllLoans = useCallback(async () => {
    setAllLoansLoading(true);
    try {
      const loans = await fetchAllLoans();
      setAllLoans(loans);
    } catch (err: any) {
      console.error('Failed to load all loans:', err.message);
    } finally {
      setAllLoansLoading(false);
    }
  }, []);

  // ── Librarian: Pending requests আনো ───────────────────
  const refreshRequests = useCallback(async () => {
    setRequestsLoading(true);
    try {
      const requests = await fetchAllRequests();
      setPendingRequests(requests);
    } catch (err: any) {
      console.error('Failed to load requests:', err.message);
    } finally {
      setRequestsLoading(false);
    }
  }, []);

  // ── Librarian: Request approve ────────────────────────
  const approveBookRequest = useCallback(
    async (requestId: string) => {
      await approveRequest(requestId);
      // UI থেকে সরিয়ে দাও — refresh না করেই
      setPendingRequests((prev) =>
        prev.filter((r) => r.id !== requestId)
      );
      // Loans list ও update করো
      await refreshAllLoans();
    },
    [refreshAllLoans]
  );

  // ── Librarian: Request reject ─────────────────────────
  const rejectBookRequest = useCallback(
    async (requestId: string, reason: string) => {
      await rejectRequest(requestId, reason);
      setPendingRequests((prev) =>
        prev.filter((r) => r.id !== requestId)
      );
    },
    []
  );

  // ── Librarian: Return process ─────────────────────────
  const returnBook = useCallback(
    async (loanId: string) => {
      await processReturn(loanId);
      // Returned loan কে list থেকে সরাও
      setAllLoans((prev) =>
        prev.map((l) =>
          l.id === loanId ? { ...l, status: 'Returned' } : l
        )
      );
    },
    []
  );

  return (
    <LoanContext.Provider
      value={{
        myLoans,
        myLoansLoading,
        myLoansError,
        refreshMyLoans,
        requestBook,
        allLoans,
        allLoansLoading,
        pendingRequests,
        requestsLoading,
        refreshAllLoans,
        refreshRequests,
        approveBookRequest,
        rejectBookRequest,
        returnBook,
      }}
    >
      {children}
    </LoanContext.Provider>
  );
}

// ─── Custom Hook ───────────────────────────────────────────
export function useLoans() {
  const ctx = useContext(LoanContext);
  if (!ctx) {
    throw new Error('useLoans must be used inside LoanProvider');
  }
  return ctx;
}