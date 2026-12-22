import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.js';

const dish = {
  id: 1,
  name: 'Test dish',
  description: 'Test description',
  imageUrl: null,
  estimatedPrice: '50.00',
  state: 'Test state',
  category: 'Test category',
};

function createDatabase(rows = [dish]) {
  return {
    query: vi.fn().mockResolvedValue({ rows }),
  };
}

describe('dish API', () => {
  it('reports a successful database health check', async () => {
    const database = createDatabase();
    const response = await request(createApp(database)).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'healthy', database: 'connected' });
    expect(database.query).toHaveBeenCalledWith('SELECT 1');
  });

  it('reports unavailable database health without exposing driver details', async () => {
    const database = { query: vi.fn().mockRejectedValue(new Error('private connection detail')) };
    const logger = { error: vi.fn() };
    const response = await request(createApp(database, logger)).get('/api/health');

    expect(response.status).toBe(503);
    expect(response.body).toEqual({ status: 'unhealthy', database: 'unavailable' });
    expect(JSON.stringify(response.body)).not.toContain('private connection detail');
    expect(logger.error).toHaveBeenCalledOnce();
  });

  it('retrieves dishes and applies state, category, and budget filters with parameters', async () => {
    const database = createDatabase();
    const response = await request(createApp(database))
      .get('/api/dishes')
      .query({ state: 'Tamil Nadu', category: 'Breakfast', minPrice: '10', maxPrice: '80' });

    expect(response.status).toBe(200);
    expect(response.body).toEqual([dish]);
    const [sql, values] = database.query.mock.calls[0];
    expect(sql).toContain('LOWER(states.name) = LOWER($1)');
    expect(sql).toContain('LOWER(categories.name) = LOWER($2)');
    expect(sql).toContain('dishes.estimated_price >= $3');
    expect(sql).toContain('dishes.estimated_price <= $4');
    expect(values).toEqual(['Tamil Nadu', 'Breakfast', 10, 80]);
  });

  it('rejects malformed or contradictory filter parameters', async () => {
    const app = createApp(createDatabase());
    const invalidPrice = await request(app).get('/api/dishes?minPrice=1%20OR%201=1');
    const contradictoryPrice = await request(app).get('/api/dishes?minPrice=90&maxPrice=10');

    expect(invalidPrice.status).toBe(400);
    expect(contradictoryPrice.status).toBe(400);
  });

  it('retrieves a dish by ID with a parameterized query', async () => {
    const database = createDatabase();
    const response = await request(createApp(database)).get('/api/dishes/1');

    expect(response.status).toBe(200);
    expect(response.body).toEqual(dish);
    expect(database.query.mock.calls[0][1]).toEqual([1]);
  });

  it('returns 400 for an invalid ID and 404 for an unknown dish', async () => {
    const app = createApp(createDatabase([]));
    const invalidId = await request(app).get('/api/dishes/not-an-id');
    const missingDish = await request(app).get('/api/dishes/999');

    expect(invalidId.status).toBe(400);
    expect(missingDish.status).toBe(404);
  });

  it('returns a generic server error when a dish query fails', async () => {
    const database = { query: vi.fn().mockRejectedValue(new Error('private SQL detail')) };
    const logger = { error: vi.fn() };
    const response = await request(createApp(database, logger)).get('/api/dishes');

    expect(response.status).toBe(500);
    expect(response.body).toEqual({ error: 'Internal server error.' });
    expect(JSON.stringify(response.body)).not.toContain('private SQL detail');
    expect(logger.error).toHaveBeenCalledOnce();
  });
});
