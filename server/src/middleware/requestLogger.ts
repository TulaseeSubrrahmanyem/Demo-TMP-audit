import { Request, Response, NextFunction } from 'express';
import { env } from '../config/env';

export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const start = Date.now();
  res.on('finish', () => {
    const ms = Date.now() - start;
    if (env.NODE_ENV === 'production') {
      console.log(JSON.stringify({
        method: req.method,
        url: req.originalUrl,
        status: res.statusCode,
        ms,
      }));
    } else {
      const color = res.statusCode >= 500 ? '\x1b[31m'
                  : res.statusCode >= 400 ? '\x1b[33m'
                  : '\x1b[32m';
      console.log(`${color}${req.method}\x1b[0m ${req.originalUrl} ${res.statusCode} ${ms}ms`);
    }
  });
  next();
}
