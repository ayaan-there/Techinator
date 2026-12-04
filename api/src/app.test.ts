import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from './app.js';
import { MemoryStore } from './store.js';

const setup = () => ({ app: createApp(new MemoryStore()) });

describe('API', () => {
  it('reports health and counts anonymous plays', async () => {
    const { app } = setup();
    await request(app).get('/health').expect(200).expect(({ body }) => {
      expect(body).toMatchObject({ status: 'ok', service: 'techinator-api' });
    });
    await request(app).post('/api/plays').expect(201);
    await request(app).get('/api/stats').expect(200, { plays: 1 });
  });

  it('aggregates results and the Hall of Stumps', async () => {
    const { app } = setup();
    await request(app).post('/api/results').send({ entryId: 'linux', entryName: 'Linux', outcome: 'stumped', questions: 20 }).expect(201);
    await request(app).post('/api/results').send({ entryId: 'linux', entryName: 'Linux', outcome: 'win', questions: 8 }).expect(201);
    await request(app).get('/api/entries/linux/stats').expect(200, { picks: 2, stumps: 1 });
    await request(app).get('/api/leaderboard/stumps').expect(200).expect(({ body }) => {
      expect(body.entries[0]).toMatchObject({ entryId: 'linux', stumps: 1 });
    });
  });

  it('queues validated submissions and rejects malformed input', async () => {
    const { app } = setup();
    await request(app).post('/api/submissions').send({ name: 'Zig', type: 'language', note: 'A general-purpose programming language.' }).expect(202);
    await request(app).post('/api/submissions').send({ name: '<script>', type: 'invalid', note: '' }).expect(400);
  });

  it('requires networking consent and deletes profiles by secret token', async () => {
    const { app } = setup();
    const profile = { entryId: 'linux', entryName: 'Linux', handle: '@example', role: 'Maintainer', mode: 'networking' };
    await request(app).post('/api/network').send({ ...profile, consent: false }).expect(400);
    const created = await request(app).post('/api/network').send({ ...profile, consent: true }).expect(201);
    expect(created.body.deleteToken).toBeTypeOf('string');
    await request(app).get('/api/network?entryId=linux&mode=networking').expect(200).expect(({ body }) => {
      expect(body.profiles).toHaveLength(1);
      expect(body.profiles[0]).not.toHaveProperty('deletionHash');
      expect(body.profiles[0]).not.toHaveProperty('deleteToken');
    });
    await request(app).delete('/api/network').send({ deleteToken: created.body.deleteToken }).expect(200);
    await request(app).get('/api/network').expect(200, { profiles: [] });
  });

  it('rejects spam honeypots, control characters and unknown endpoints', async () => {
    const { app } = setup();
    await request(app).post('/api/submissions')
      .send({ name: 'Zig', type: 'language', note: 'A general-purpose programming language.', website: 'https://spam.example' })
      .expect(400);
    await request(app).post('/api/network')
      .send({ entryId: 'linux', entryName: 'Linux', handle: '@a\u0000b', role: 'Dev', mode: 'networking', consent: true })
      .expect(400);
    await request(app).get('/api/does-not-exist').expect(404, { error: 'Not found.' });
  });

  it('only sends CORS headers for configured web origins', async () => {
    const { app } = setup();
    const allowed = await request(app).get('/health').set('Origin', 'http://localhost:5173').expect(200);
    expect(allowed.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    const denied = await request(app).get('/health').set('Origin', 'https://evil.example').expect(200);
    expect(denied.headers['access-control-allow-origin']).toBeUndefined();
  });
});
