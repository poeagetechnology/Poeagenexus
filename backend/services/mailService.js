import { waitUntil } from '@vercel/functions';
import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

// A user name without a password means the setup is not finished: stay off instead of failing on every enquiry.
const configured = env.SMTP_HOST && (!env.SMTP_USER || env.SMTP_PASS);
// Gmail shows app passwords in groups of four; the spaces are not part of the password.
const pass = env.SMTP_HOST === 'smtp.gmail.com' ? env.SMTP_PASS.replace(/\s/g, '') : env.SMTP_PASS;

const transport = configured
  ? nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      requireTLS: env.isProduction && env.SMTP_PORT !== 465,
      auth: env.SMTP_USER ? { user: env.SMTP_USER, pass } : undefined,
    })
  : null;

export const mailEnabled = Boolean(transport);
const site = env.SITE_ORIGINS[0] ?? '';

// Mail is a courtesy on top of the saved record: a failure is logged, never shown to the visitor.
// All messages are plain text, so submitted content cannot inject markup.
function send(message) {
  if (!transport) return;
  // The visitor does not wait for this, but Vercel must keep the server awake until it is done. Elsewhere waitUntil does nothing.
  waitUntil(transport.sendMail({ from: env.MAIL_FROM, ...message }).catch((err) => console.error('Email could not be sent:', err.message)));
}

export const sendTest = () => transport.sendMail({ from: env.MAIL_FROM, to: env.NOTIFY_EMAILS, subject: 'Test from the Poeage Nexus website', text: 'Email is working. New enquiries will arrive in this inbox.' });

export function notifyTeam(subject, lines, replyTo) {
  if (!env.NOTIFY_EMAILS.length) return;
  send({ to: env.NOTIFY_EMAILS, replyTo, subject, text: `${lines.filter(Boolean).join('\n')}\n\nOpen the admin area: ${site}/admin` });
}

export function acknowledge(to, name, { subject, body, reference }) {
  send({
    to,
    subject,
    text: `Hello ${name},\n\n${body}\n\nYour reference is ${reference}.\n\nPoeage Nexus\nA brand of Poeage Technology Private Limited\n${site}`,
  });
}

export function welcomeSubscriber(to, token) {
  send({
    to,
    subject: 'You are subscribed to Poeage Nexus insights',
    text: `Thank you for subscribing.\n\nWe will email you when we publish new articles on IT recruitment, HR outsourcing and technology careers.\n\nTo unsubscribe at any time: ${site}/unsubscribe?token=${token}`,
  });
}
