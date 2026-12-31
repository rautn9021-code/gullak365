import { config } from '../config.js';

export const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: config.timeZone }).format(new Date());
export const addDays = (date: string, n: number) => new Date(Date.parse(date) + n * 86_400_000).toISOString().slice(0, 10);
