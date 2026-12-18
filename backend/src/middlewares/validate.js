import { httpError } from '../utils/httpError.js';

export function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return next(httpError(400, 'Invalid data'));
    }
    next();
  };
}
export function validateParams(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.params);
    if (!result.success) {
      return next(httpError(400, 'Invalid id'));
    }
    next();
  };
}
