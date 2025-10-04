import request from 'supertest';
import app from './testApp';

describe('Health Controller', () => {
  describe('GET /healthz', () => {
    it('should return health status', async () => {
      const response = await request(app).get('/healthz');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('status');
      expect(response.body.data).toHaveProperty('uptime');
      expect(response.body.data).toHaveProperty('version');
      expect(response.body.data).toHaveProperty('time');
      expect(response.body.data.status).toBe('healthy');
    });
  });

  describe('GET /readiness', () => {
    it('should return readiness status', async () => {
      const response = await request(app).get('/readiness');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('status');
      expect(response.body.data).toHaveProperty('database');
      expect(response.body.data.status).toBe('ready');
      expect(response.body.data.database).toBe('connected');
    });
  });

  describe('GET /', () => {
    it('should return API information', async () => {
      const response = await request(app).get('/');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Employee API is running');
      expect(response.body.version).toBe('1.0.0');
      expect(response.body).toHaveProperty('docs');
      expect(response.body).toHaveProperty('health');
      expect(response.body).toHaveProperty('readiness');
    });
  });
});
