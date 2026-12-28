import * as auth from '../services/authService.js';

export async function login(req, res) {
  const { token, csrfToken, expiresAt, user } = await auth.login(req.valid.email, req.valid.password);
  res.cookie(auth.cookieName, token, { ...auth.cookieOptions, expires: expiresAt });
  res.json({ user, csrfToken });
}

export async function logout(req, res) {
  await auth.logout(req.session.id);
  res.clearCookie(auth.cookieName, auth.cookieOptions);
  res.json({ ok: true });
}

export const me = (req, res) => res.json({ user: auth.publicUser(req.admin), csrfToken: req.session.csrfToken });

export async function changePassword(req, res) {
  await auth.changePassword(req.admin, req.session.id, req.valid);
  res.json({ ok: true });
}
