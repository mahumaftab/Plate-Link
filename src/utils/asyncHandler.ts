// Wraps async Express handlers so that rejected promises are passed to next()
// and handled by the central error middleware.
import type { Request, Response, NextFunction, RequestHandler } from "express";

type AsyncFn<Req extends Request = Request> = (
  req: Req,
  res: Response,
  next: NextFunction,
) => Promise<unknown>;

export function asyncHandler<Req extends Request = Request>(
  fn: AsyncFn<Req>,
): RequestHandler {
  return (req: Request, res: Response, next: NextFunction): void => {
    fn(req as Req, res, next).catch(next);
  };
}
