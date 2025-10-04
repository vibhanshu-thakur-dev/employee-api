import { Request, Response, NextFunction } from 'express';
import { envConfig } from '../config/env';
import logger from '../config/logger';

export interface AppError extends Error {
  statusCode?: number;
  code?: string;
  isOperational?: boolean;
}

export class CustomError extends Error implements AppError {
  public statusCode: number;
  public code: string;
  public isOperational: boolean;

  constructor(message: string, statusCode: number = 500, code: string = 'INTERNAL_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

export const errorHandler = (
  error: AppError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const statusCode = error.statusCode || 500;
  const code = error.code || 'INTERNAL_ERROR';
  const message = error.message || 'Internal server error';

  // Log error
  if (statusCode >= 500) {
    logger.error('Server error', {
      error: message,
      stack: error.stack,
      statusCode,
      code,
      requestId: req.requestId,
      url: req.url,
      method: req.method,
    });
  } else {
    logger.warn('Client error', {
      error: message,
      statusCode,
      code,
      requestId: req.requestId,
      url: req.url,
      method: req.method,
    });
  }

  // Prepare error response
  const errorResponse: any = {
    success: false,
    message,
    code,
    requestId: req.requestId,
  };

  // Add stack trace in development
  if (envConfig.NODE_ENV === 'development' && error.stack) {
    errorResponse.stack = error.stack;
  }

  // Add details for validation errors
  if (code === 'VALIDATION_ERROR' && error instanceof Error) {
    errorResponse.details = error.message;
  }

  res.status(statusCode).json(errorResponse);
};

export const notFoundHandler = (req: Request, res: Response): void => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.url} not found`,
    code: 'NOT_FOUND',
    requestId: req.requestId,
  });
};

export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
