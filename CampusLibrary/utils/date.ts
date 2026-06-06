// Date সংক্রান্ত সব helper function

// "2026-04-10" → "April 10, 2026"
export function formatDate(isoDate: string): string {
  const date = new Date(isoDate);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

// "2026-04-10" → "Apr 10"
export function formatShortDate(isoDate: string): string {
  const date = new Date(isoDate);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

// আজ থেকে কতদিন পরে — return date calculate
export function addDaysToToday(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0]; // "2026-04-17"
}

// Return date পেরিয়ে গেছে কিনা চেক করা
export function isOverdue(dueDateStr: string): boolean {
  const due   = new Date(dueDateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return due < today;
}

// কতদিন বাকি আছে (negative = overdue)
export function daysUntilDue(dueDateStr: string): number {
  const due   = new Date(dueDateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = due.getTime() - today.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

// আজকের date — "2026-04-10" format এ
export function todayISO(): string {
  return new Date().toISOString().split('T')[0];
}