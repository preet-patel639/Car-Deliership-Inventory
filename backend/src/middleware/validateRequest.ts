import { Request, Response, NextFunction } from 'express';
import { AnyZodObject } from 'zod';

/**
 * Validates req.body/query/params against the given Zod schema.
 * On success, replaces req.body with the parsed (and coerced) data.
 * On failure, throws a ZodError that the global error handler formats.
 */
export const validateRequest = (schema: AnyZodObject) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const parsed = schema.parse({
      body: req.body,
      query: req.query,
      params: req.params
    });
    req.body = parsed.body ?? req.body;
    next();
  };
};
