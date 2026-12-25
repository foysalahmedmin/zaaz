import request from 'supertest';
import app from '../../../app';
import * as FeatureEndpointService from '../feature-endpoint.service';
import httpStatus from 'http-status';

jest.mock('../feature-endpoint.service');
jest.mock('../../../middlewares/auth.middleware', () => {
  return () => (req: any, _res: any, next: any) => {
    req.user = { _id: 'test-user-id', role: 'admin' };
    next();
  };
});

describe('FeatureEndpoint Route Integration Tests', () => {
  beforeEach(() => jest.clearAllMocks());

  describe('GET /api/feature-endpoints', () => {
    it('should return 200 and a list of feature endpoints', async () => {
      const mock = {
        data: [{ _id: 'ep-1', name: 'Generate', value: 'generate' }],
        meta: { total: 1, page: 1, limit: 10 },
      };
      (
        FeatureEndpointService.getFeatureEndpoints as jest.Mock
      ).mockResolvedValue(mock);

      const res = await request(app).get('/api/feature-endpoints');
      expect(res.status).toBe(httpStatus.OK);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toEqual(mock.data);
    });
  });

  describe('PATCH /api/feature-endpoints/:id', () => {
    it('should pass the address and the credits as a number', async () => {
      const id = '6b2e7e95bea5a6e63fb545e4';
      const body = { endpoint: '/api/write', min_credits: 4 };

      const res = await request(app)
        .patch(`/api/feature-endpoints/${id}`)
        .send(body);
      expect(res.status).toBe(httpStatus.OK);
      expect(FeatureEndpointService.updateFeatureEndpoint).toHaveBeenCalledWith(
        id,
        body,
      );
    });
  });
});
