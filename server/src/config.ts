import 'dotenv/config';

export const config = {
  port: Number(process.env.PORT ?? 4000),
  timeZone: process.env.APP_TZ ?? 'Asia/Kolkata',
  startDate: process.env.START_DATE ?? '2027-01-01',
  trustProxy: Number(process.env.TRUST_PROXY ?? 0),
};
