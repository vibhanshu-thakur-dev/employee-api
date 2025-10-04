import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { connectDatabase } from '../config/database';
import logger from '../config/logger';
import { readFileSync } from 'fs';
import { join } from 'path';

export class HealthController {
  private startTime: number;

  constructor() {
    this.startTime = Date.now();
  }

  healthCheck = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const uptime = Date.now() - this.startTime;
    
    // Try to get version from package.json
    let version = 'unknown';
    let commit = 'unknown';
    
    try {
      const packageJson = JSON.parse(
        readFileSync(join(process.cwd(), 'package.json'), 'utf8')
      );
      version = packageJson.version || 'unknown';
    } catch (error) {
      logger.warn('Could not read package.json', { error });
    }

    // Try to get commit hash from git
    try {
      const { execSync } = require('child_process');
      commit = execSync('git rev-parse --short HEAD', { encoding: 'utf8' }).trim();
    } catch (error) {
      // Git not available or not a git repo
    }

    const healthData = {
      status: 'healthy',
      uptime: `${Math.floor(uptime / 1000)}s`,
      version,
      commit,
      time: new Date().toISOString(),
      timestamp: Date.now(),
    };

    logger.info('Health check requested', {
      requestId: req.requestId,
    });

    res.status(200).json({
      success: true,
      data: healthData,
    });
  });

  readinessCheck = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    try {
      // Check database connection
      const mongoose = require('mongoose');
      const dbState = mongoose.connection.readyState;
      
      if (dbState !== 1) { // 1 = connected
        throw new Error('Database not connected');
      }

      // Simple ping to database
      await mongoose.connection.db.admin().ping();

      logger.info('Readiness check passed', {
        requestId: req.requestId,
      });

      res.status(200).json({
        success: true,
        data: {
          status: 'ready',
          database: 'connected',
          timestamp: new Date().toISOString(),
        },
      });
    } catch (error) {
      logger.error('Readiness check failed', {
        error: error instanceof Error ? error.message : 'Unknown error',
        requestId: req.requestId,
      });

      res.status(503).json({
        success: false,
        message: 'Service not ready',
        code: 'NOT_READY',
        details: {
          database: 'disconnected',
          error: error instanceof Error ? error.message : 'Unknown error',
        },
        requestId: req.requestId,
      });
    }
  });
}
