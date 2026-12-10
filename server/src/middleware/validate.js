import { AppError } from '../utils/AppError.js';

export const validate = (schema) => (req, _res, next) => {
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return next(new AppError('Please correct the highlighted information.', 400, parsed.error.flatten().fieldErrors));
  }
  req.body = parsed.data;
  next();
};

const validateValue = (schema, source, target) => (req, _res, next) => {
  const parsed = schema.safeParse(req[source]);
  if (!parsed.success) {
    return next(new AppError('Please correct the highlighted information.', 400, parsed.error.flatten().fieldErrors));
  }
  req[target] = parsed.data;
  next();
};

export const validateParams = (schema) => validateValue(schema, 'params', 'validatedParams');
export const validateQuery = (schema) => validateValue(schema, 'query', 'validatedQuery');
