import { Prisma } from '@prisma/client';
import { HttpError } from '../utils/errors.js';

export const notFoundHandler = (_req, res) => res.status(404).json({ error: 'Not found.' });

// eslint-disable-next-line no-unused-vars -- Express identifies error handlers by their four arguments
export function errorHandler(err, req, res, _next) {
  if (err instanceof HttpError) return res.status(err.status).json({ error: err.message, ...err.extra });
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') return res.status(409).json({ error: 'A record with these details already exists.' });
    if (err.code === 'P2025') return res.status(404).json({ error: 'Record not found.' });
  }
  if (err?.type === 'entity.parse.failed') return res.status(400).json({ error: 'The request body is not valid JSON.' });
  if (err?.type === 'entity.too.large') return res.status(413).json({ error: 'The request is too large.' });
  // Log the failure without the request body, which can hold personal data.
  console.error(`[${new Date().toISOString()}] ${req.method} ${req.path}`, err);
  res.status(500).json({ error: 'Something went wrong on our side. Please try again.' });
}
