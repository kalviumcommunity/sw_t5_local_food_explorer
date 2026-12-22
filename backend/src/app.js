import express from 'express';
import { checkDatabaseConnection } from './connection.js';
import {
  buildDishListQuery,
  getDishByIdQuery,
  isValidDishId,
} from './dishes.js';

export function createApp(database, logger = console) {
  const app = express();
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', async (_request, response) => {
    try {
      await checkDatabaseConnection(database);
      response.json({ status: 'healthy', database: 'connected' });
    } catch (error) {
      logger.error('Database health check failed:', error);
      response.status(503).json({ status: 'unhealthy', database: 'unavailable' });
    }
  });

  app.get('/api/dishes', async (request, response, next) => {
    let query;
    try {
      query = buildDishListQuery(request.query);
    } catch (error) {
      response.status(400).json({ error: error.message });
      return;
    }

    try {
      const result = await database.query(query.text, query.values);
      response.json(result.rows);
    } catch (error) {
      next(error);
    }
  });

  app.get('/api/dishes/:id', async (request, response, next) => {
    if (!isValidDishId(request.params.id)) {
      response.status(400).json({ error: 'Dish ID must be a positive integer.' });
      return;
    }

    try {
      const query = getDishByIdQuery(request.params.id);
      const result = await database.query(query.text, query.values);
      if (result.rows.length === 0) {
        response.status(404).json({ error: 'Dish not found.' });
        return;
      }
      response.json(result.rows[0]);
    } catch (error) {
      next(error);
    }
  });

  app.use((error, _request, response, _next) => {
    logger.error('Unhandled API error:', error);
    response.status(500).json({ error: 'Internal server error.' });
  });

  return app;
}
