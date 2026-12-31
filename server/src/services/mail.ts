import nodemailer from 'nodemailer';

export async function sendReset(to: string, link: string) {
  const { SMTP_HOST, SMTP_PORT = '587', SMTP_USER, SMTP_PASS, MAIL_FROM, NODE_ENV } = process.env;
  if (!SMTP_HOST) {
    // Local testing only: never write reset links to production logs.
    if (NODE_ENV !== 'production') console.log(`Reset link for ${to}: ${link}`);
    return;
  }
  const transport = nodemailer.createTransport({ host: SMTP_HOST, port: Number(SMTP_PORT), secure: SMTP_PORT === '465', auth: { user: SMTP_USER, pass: SMTP_PASS } });
  await transport.sendMail({ from: MAIL_FROM ?? SMTP_USER, to, subject: 'Reset your Gullak365 password', text: `Open this link within 30 minutes:\n${link}\n\nIf you did not ask for this, ignore this email.` });
}
