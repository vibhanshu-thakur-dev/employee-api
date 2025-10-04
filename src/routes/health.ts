import { Router } from 'express';
import { HealthController } from '../controllers/HealthController';

const router = Router();
const healthController = new HealthController();

/**
 * @swagger
 * /healthz:
 *   get:
 *     summary: Health check endpoint
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Service is healthy
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     status:
 *                       type: string
 *                       example: healthy
 *                     uptime:
 *                       type: string
 *                       example: 3600s
 *                     version:
 *                       type: string
 *                       example: 1.0.0
 *                     commit:
 *                       type: string
 *                       example: abc1234
 *                     time:
 *                       type: string
 *                       format: date-time
 */
router.get('/healthz', healthController.healthCheck);

/**
 * @swagger
 * /readiness:
 *   get:
 *     summary: Readiness check endpoint
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Service is ready
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     status:
 *                       type: string
 *                       example: ready
 *                     database:
 *                       type: string
 *                       example: connected
 *                     timestamp:
 *                       type: string
 *                       format: date-time
 *       503:
 *         description: Service not ready
 */
router.get('/readiness', healthController.readinessCheck);

// Root endpoint
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Employee API is running',
    version: '1.0.0',
    docs: '/docs',
    health: '/healthz',
    readiness: '/readiness',
  });
});

export default router;
