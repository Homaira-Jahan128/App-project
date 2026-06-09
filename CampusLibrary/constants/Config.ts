export const API_CONFIG = {
  BASE_URL: 'http://192.168.0.127:8000/api',
  TIMEOUT: 10000,

  ENDPOINTS: {
    // Auth
    LOGIN: '/auth/login/',
    REGISTER: '/auth/register/',
    LOGOUT: '/auth/logout/',
    ME: '/auth/me/',

    // Books
    BOOKS: '/items/',
    BOOK_DETAIL: (id: string) => `/items/${id}/`,
    BOOK_UPDATE: (id: string) => `/items/${id}/update/`,
    LIBRARY_STATS: '/items/stats/',

    // Loans
    LOANS: '/loans/',
    LOAN_RETURN: (id: string) => `/loans/${id}/return/`,
    REQUESTS: '/loan-requests/',
    REQUEST_APPROVE: (id: string) => `/loan-requests/${id}/approve/`,
    REQUEST_REJECT: (id: string) => `/loan-requests/${id}/reject/`,

    // Notifications
    NOTIFICATIONS: '/notifications/',
    NOTIF_READ: (id: string) => `/notifications/${id}/read/`,

    // Admin
    ADMIN_STATS: '/auth/admin/stats/',
    ADMIN_USERS: '/auth/admin/users/',
    ADMIN_USER_TOGGLE: (id: string) => `/auth/admin/users/${id}/toggle/`,
    ADMIN_MAKE_LIBRARIAN: '/auth/admin/make-librarian/',


    // এই endpoints যোগ করো:
    LIBRARIAN_REQUESTS: '/auth/admin/librarian-requests/',
    LIBRARIAN_REQUEST_APPROVE: (id: string) => `/auth/admin/librarian-requests/${id}/approve/`,
    LIBRARIAN_REQUEST_REJECT: (id: string) => `/auth/admin/librarian-requests/${id}/reject/`,
    SEARCH_SUGGESTIONS: '/items/suggestions/',
  },
};

export const APP_CONFIG = {
  LOAN_DURATIONS: [7, 14, 30],
  DEFAULT_LOAN_DURATION: 14,
  PAGE_SIZE: 20,
};
