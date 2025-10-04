import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import logger from '../config/logger';

export const validateBody = (schema: z.ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errorMessages = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
        }));

        logger.warn('Validation error', { 
          errors: errorMessages,
          requestId: req.requestId 
        });

        res.status(400).json({
          success: false,
          message: 'Validation failed',
          code: 'VALIDATION_ERROR',
          details: errorMessages,
          requestId: req.requestId,
        });
        return;
      }

      logger.error('Validation middleware error', { 
        error: error instanceof Error ? error.message : 'Unknown error',
        requestId: req.requestId 
      });

      res.status(500).json({
        success: false,
        message: 'Validation error',
        code: 'VALIDATION_ERROR',
        requestId: req.requestId,
      });
    }
  };
};

export const validateQuery = (schema: z.ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      req.query = schema.parse(req.query);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errorMessages = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
        }));

        logger.warn('Query validation error', { 
          errors: errorMessages,
          requestId: req.requestId 
        });

        res.status(400).json({
          success: false,
          message: 'Query validation failed',
          code: 'QUERY_VALIDATION_ERROR',
          details: errorMessages,
          requestId: req.requestId,
        });
        return;
      }

      logger.error('Query validation middleware error', { 
        error: error instanceof Error ? error.message : 'Unknown error',
        requestId: req.requestId 
      });

      res.status(500).json({
        success: false,
        message: 'Query validation error',
        code: 'QUERY_VALIDATION_ERROR',
        requestId: req.requestId,
      });
    }
  };
};

export const validateParams = (schema: z.ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      req.params = schema.parse(req.params);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errorMessages = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
        }));

        logger.warn('Params validation error', { 
          errors: errorMessages,
          requestId: req.requestId 
        });

        res.status(400).json({
          success: false,
          message: 'Parameter validation failed',
          code: 'PARAMS_VALIDATION_ERROR',
          details: errorMessages,
          requestId: req.requestId,
        });
        return;
      }

      logger.error('Params validation middleware error', { 
        error: error instanceof Error ? error.message : 'Unknown error',
        requestId: req.requestId 
      });

      res.status(500).json({
        success: false,
        message: 'Parameter validation error',
        code: 'PARAMS_VALIDATION_ERROR',
        requestId: req.requestId,
      });
    }
  };
};
