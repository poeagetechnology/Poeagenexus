import { Router } from 'express';
import * as auth from '../controllers/authController.js';
import * as content from '../controllers/contentController.js';
import * as records from '../controllers/recordController.js';
import * as users from '../controllers/userController.js';
import { requireAdmin, requirePermission as allow } from '../middleware/auth.js';
import { loginLimiter } from '../middleware/security.js';
import { validateBody } from '../middleware/validate.js';
import { resources } from '../services/recordService.js';
import { changePasswordSchema, loginSchema } from '../validators/admin.js';

export const adminRoutes = Router();

adminRoutes.use((_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

adminRoutes.post('/auth/login', loginLimiter, validateBody(loginSchema), auth.login);

// Everything below needs a signed-in administrator.
adminRoutes.use(requireAdmin);
adminRoutes.get('/auth/me', auth.me);
adminRoutes.post('/auth/logout', auth.logout);
adminRoutes.post('/auth/password', loginLimiter, validateBody(changePasswordSchema), auth.changePassword);

adminRoutes.get('/dashboard', allow('dashboard:read'), records.overview);

for (const [name, { area }] of Object.entries(resources)) {
  const h = records.handlersFor(name);
  adminRoutes.get(`/${name}`, allow(`${area}:read`), h.list);
  adminRoutes.get(`/${name}/:id`, allow(`${area}:read`), h.get);
  adminRoutes.patch(`/${name}/:id`, allow(`${area}:write`), h.update);
  adminRoutes.delete(`/${name}/:id`, allow('records:delete'), h.remove);
}
adminRoutes.get('/candidates/:id/resumes/:resumeId', allow('resumes:read'), records.downloadResume);

for (const [name, area, c] of [['posts', 'blog', content.posts], ['jobs', 'jobs', content.jobs]]) {
  adminRoutes.get(`/${name}`, allow(`${area}:read`), c.guard, c.list);
  adminRoutes.get(`/${name}/:id`, allow(`${area}:read`), c.get);
  adminRoutes.post(`/${name}`, allow(`${area}:write`), c.create);
  adminRoutes.put(`/${name}/:id`, allow(`${area}:write`), c.update);
  adminRoutes.delete(`/${name}/:id`, allow(`${area}:write`), c.remove);
}
adminRoutes.get('/jobs/:id/applications', allow('candidates:read'), content.jobs.applications);
adminRoutes.patch('/applications/:id', allow('candidates:write'), content.updateApplication);

adminRoutes.get('/subscribers', allow('subscribers:read'), content.subscribers);

adminRoutes.get('/users', allow('users:manage'), users.list);
adminRoutes.post('/users', allow('users:manage'), users.create);
adminRoutes.patch('/users/:id', allow('users:manage'), users.update);
