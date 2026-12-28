// Sends one test message to NOTIFY_EMAILS and explains what is wrong if it fails.
//   npm run mail:test
import { env } from '../config/env.js';
import { mailEnabled, sendTest } from '../services/mailService.js';

if (!mailEnabled) {
  console.error('Email is off. Set SMTP_HOST, SMTP_USER and SMTP_PASS in backend/.env (see README, "Email").');
  process.exit(1);
}
try {
  await sendTest();
  console.log(`Sent. Check the inbox (and spam folder) of ${env.NOTIFY_EMAILS.join(', ')}.`);
} catch (err) {
  console.error(`Not sent: ${err.message}`);
  if (err.code === 'EAUTH') console.error('The mail server refused the sign-in. Gmail needs a 16-character app password, not your normal password.');
  process.exitCode = 1;
}
