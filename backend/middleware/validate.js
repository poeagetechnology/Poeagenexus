import { HttpError } from '../utils/errors.js';

export function parse(schema, value) {
  const result = schema.safeParse(value ?? {});
  if (result.success) return result.data;
  const fields = {};
  for (const issue of result.error.issues) {
    const key = String(issue.path[0] ?? 'form');
    fields[key] ??= issue.message;
  }
  throw new HttpError(422, 'Please check the highlighted fields.', { fields });
}

export const validateBody = (schema) => (req, _res, next) => {
  req.valid = parse(schema, req.body);
  next();
};
