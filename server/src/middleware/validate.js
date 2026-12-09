import { AppError } from '../utils/AppError.js';

export const validate = (schema) => (req, _res, next) => {
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return next(new AppError('Please correct the highlighted information.', 400, parsed.error.flatten().fieldErrors));
  }
  req.body = parsed.data;
  next();
};
