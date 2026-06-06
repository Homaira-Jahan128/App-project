// ─── USER ──────────────────────────────────────────────────

export type UserRole = 'reader' | 'librarian' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  rollNumber?: string;
  session?: string;
}

export interface SignUpPayload {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  department: string;
  rollNumber?: string;
  session?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

// ─── BOOK ──────────────────────────────────────────────────

export type ItemType = 'book' | 'paper';

// Book interface এ নতুন fields যোগ করো
export interface Book {
  id:                string;
  type:              ItemType;
  title:             string;
  author:            string;
  tag:               string;
  description:       string;
  shelf:             string;
  totalCopies:       number;
  availableCopies:   number;
  libraryName:       string;
  libraryId:         string;
  libraryDepartment: string;   // ← নতুন
  libraryType:       string;   // ← নতুন
  libraryLocation:   string;   // ← নতুন
  addedAt:           string;

  // Same book অন্য libraries তে
  otherLibraries?:   BookInLibrary[];  // ← নতুন
}

// একটা library তে একটা book এর info
export interface BookInLibrary {
  id:              string;
  availableCopies: number;
  totalCopies:     number;
  shelf:           string;
  library: {
    id:             number;
    name:           string;
    department:     string;
    location:       string;
    type:           string;
    librarianName:  string | null;
  };
}

// Loan request payload — libraryId যোগ হলো
export interface CreateRequestPayload {
  bookId:       string;
  durationDays: number;
  libraryId:    string;   // ← নতুন — কোন library থেকে নেবে
}

export interface CreateBookPayload {
  type: ItemType;
  title: string;
  author: string;
  description: string;
  shelf: string;
  totalCopies: number;
  libraryId: string;
  tag: string;
}

// ─── LOAN ──────────────────────────────────────────────────

export type LoanStatus = 'Pending' | 'Active' | 'Overdue' | 'Returned';

export interface Loan {
  id:             string;
  bookId:         string;
  bookTitle:      string;
  bookAuthor:     string;
  bookType:       ItemType;
  bookShelf:      string;
  bookLibrary:    string;
  userId:         string;
  borrowDate:     string;
  dueDate:        string;
  returnDate?:    string;
  status:         LoanStatus;
  durationDays:   number;
  // Fine fields
  fineAmount:     string;    // "25.00"
  finePaid:       boolean;
  daysOverdue:    number;
  calculatedFine: string;    // Real-time calculated
}

// ─── REQUEST ───────────────────────────────────────────────

export type RequestStatus = 'pending' | 'approved' | 'rejected';

export interface LoanRequest {
  id: string;
  bookId: string;
  bookTitle: string;
  bookType: ItemType;
  userId: string;
  userName: string;
  userRoll: string;
  userDepartment: string;
  requestedAt: string;
  durationDays: number;
  status: RequestStatus;
  rejectReason?: string;
}

// ─── API ───────────────────────────────────────────────────

// সব API response এই format এ আসবে
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

// Error হলে এই format এ আসবে
export interface ApiError {
  success: false;
  message: string;
  errors?: Record<string, string[]>;
}

// ─── NOTIFICATION ──────────────────────────────────────────

export type NotificationType =
  | 'new_book'
  | 'due_reminder'
  | 'request_approved'
  | 'request_rejected'
  | 'overdue_alert';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}