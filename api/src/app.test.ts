import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from './app.js';

describe('API health', () => {
  it('reports a healthy service', async () => {
    const response = await request(createApp()).get('/health').expect(200);
    expect(response.body).toMatchObject({ status: 'ok', service: 'techinator-api' });
  });
});
