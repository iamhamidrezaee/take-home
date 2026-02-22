import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from './index.js';

describe('Health API', () => {
  it('GET /api/health returns 200 with status ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.database).toBe('connected');
    expect(res.body).toHaveProperty('timestamp');
  });
});

describe('Public endpoints', () => {
  it('GET /api/ad-slots returns an array of ad slots without auth', async () => {
    const res = await request(app).get('/api/ad-slots');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it('GET /api/ad-slots/:id returns a single ad slot', async () => {
    const listRes = await request(app).get('/api/ad-slots');
    const firstSlot = listRes.body[0];

    const res = await request(app).get(`/api/ad-slots/${firstSlot.id}`);
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(firstSlot.id);
    expect(res.body).toHaveProperty('name');
    expect(res.body).toHaveProperty('publisher');
  });

  it('GET /api/ad-slots/:id returns 404 for non-existent slot', async () => {
    const res = await request(app).get('/api/ad-slots/nonexistent-id-12345');
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Ad slot not found');
  });

  it('GET /api/publishers returns publishers without auth', async () => {
    const res = await request(app).get('/api/publishers');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/sponsors returns sponsors without auth', async () => {
    const res = await request(app).get('/api/sponsors');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/dashboard/stats returns platform statistics', async () => {
    const res = await request(app).get('/api/dashboard/stats');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('sponsors');
    expect(res.body).toHaveProperty('publishers');
    expect(res.body).toHaveProperty('activeCampaigns');
    expect(res.body).toHaveProperty('metrics');
  });

  it('GET /api/ad-slots with pagination returns data and meta', async () => {
    const res = await request(app).get('/api/ad-slots?page=1&limit=6&sort=price_desc');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body).toHaveProperty('meta');
    expect(res.body.meta).toHaveProperty('page');
    expect(res.body.meta).toHaveProperty('totalPages');
  });
});

describe('Protected campaign endpoints', () => {
  it('GET /api/campaigns returns 401 without authentication', async () => {
    const res = await request(app).get('/api/campaigns');
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Unauthorized');
  });

  it('GET /api/campaigns/:id returns 401 without authentication', async () => {
    const res = await request(app).get('/api/campaigns/some-id');
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Unauthorized');
  });

  it('POST /api/campaigns returns 401 without authentication', async () => {
    const res = await request(app)
      .post('/api/campaigns')
      .send({ name: 'Test', budget: 1000, startDate: '2026-01-01', endDate: '2026-12-31' });
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Unauthorized');
  });
});

describe('Protected campaign write endpoints (PUT/DELETE)', () => {
  it('PUT /api/campaigns/:id returns 401 without authentication', async () => {
    const res = await request(app)
      .put('/api/campaigns/some-id')
      .send({ name: 'Updated' });
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Unauthorized');
  });

  it('DELETE /api/campaigns/:id returns 401 without authentication', async () => {
    const res = await request(app).delete('/api/campaigns/some-id');
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Unauthorized');
  });
});

describe('Protected ad slot write endpoints', () => {
  it('POST /api/ad-slots returns 401 without authentication', async () => {
    const res = await request(app)
      .post('/api/ad-slots')
      .send({ name: 'Test Slot', type: 'DISPLAY', basePrice: 100 });
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Unauthorized');
  });

  it('PUT /api/ad-slots/:id returns 401 without authentication', async () => {
    const res = await request(app)
      .put('/api/ad-slots/some-id')
      .send({ name: 'Updated' });
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Unauthorized');
  });

  it('DELETE /api/ad-slots/:id returns 401 without authentication', async () => {
    const res = await request(app).delete('/api/ad-slots/some-id');
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Unauthorized');
  });

  it('POST /api/ad-slots/:id/book returns 401 without authentication', async () => {
    const res = await request(app)
      .post('/api/ad-slots/some-id/book')
      .send({ sponsorId: 'test' });
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Unauthorized');
  });
});

describe('Auth role endpoint', () => {
  it('GET /api/auth/role/:userId returns role null for unknown user', async () => {
    const res = await request(app).get('/api/auth/role/nonexistent-user');
    expect(res.status).toBe(200);
    expect(res.body.role).toBeNull();
  });
});

describe('Lead capture endpoints', () => {
  it('POST /api/newsletter/subscribe validates email', async () => {
    const bad = await request(app).post('/api/newsletter/subscribe').send({ email: 'not-an-email' });
    expect(bad.status).toBe(400);
    expect(bad.body.success).toBe(false);

    const good = await request(app)
      .post('/api/newsletter/subscribe')
      .send({ email: 'new-subscriber@example.com' });
    expect(good.status).toBe(201);
    expect(good.body.success).toBe(true);
  });

  it('POST /api/newsletter/subscribe handles duplicate submissions', async () => {
    const first = await request(app)
      .post('/api/newsletter/subscribe')
      .send({ email: 'duplicate-check@example.com' });
    expect([200, 201]).toContain(first.status);

    const second = await request(app)
      .post('/api/newsletter/subscribe')
      .send({ email: 'duplicate-check@example.com' });
    expect(second.status).toBe(200);
    expect(second.body.success).toBe(true);
    expect(second.body.duplicate).toBe(true);
  });

  it('POST /api/quotes/request validates required fields', async () => {
    const res = await request(app).post('/api/quotes/request').send({
      companyName: '',
      email: 'bad',
      message: 'short',
    });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('POST /api/quotes/request accepts valid quote requests', async () => {
    const slots = await request(app).get('/api/ad-slots');
    const adSlotId = slots.body[0]?.id;

    const res = await request(app).post('/api/quotes/request').send({
      companyName: 'Acme Growth',
      email: 'buyer@example.com',
      adSlotId,
      budget: '$5k-$10k',
      timeline: 'Q2 launch',
      message: 'We want to launch a spring acquisition campaign.',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body).toHaveProperty('quoteId');
  });
});
