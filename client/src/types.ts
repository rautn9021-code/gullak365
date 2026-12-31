export type Mode = 'starter' | 'steady' | 'ladder' | 'custom';
export interface Entry { amount: number; note?: string; loggedAt: string; physicalConfirmed?: boolean }
export interface AppData {
  version: 1;
  name: string;
  mode: Mode;
  startDate: string; // YYYY-MM-DD, local time
  entries: Record<string, Entry>;
}
export const MODES: Record<Mode, string> = {
  starter: '₹10 a day Starter',
  steady: '₹50 a day Steady',
  ladder: '1-to-365 Challenge',
  custom: 'Custom, any amount',
};
