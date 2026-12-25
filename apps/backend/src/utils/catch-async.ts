import { NextFunction, Request, RequestHandler, Response } from 'express';

// Named route params are always strings; Express 5 types them as
// `string | string[]` only to cover wildcard segments, which we do not use.
type TParams = Record<string, string>;

const catchAsync = (fn: RequestHandler<TParams>): RequestHandler => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req as Request<TParams>, res, next)).catch((err) =>
      next(err),
    );
  };
};

export default catchAsync;
