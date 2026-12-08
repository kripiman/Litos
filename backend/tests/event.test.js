const request = require('supertest');
const env = require('../src/config/env');
const { UserEvent } = require('../src/models');
const { eventLimiter, EventWindowLimiter } = require('../src/middlewares/event_limit.middleware');
const { createApp, auth, createGuest, registerUser } = require('./helpers');

const app = createApp();

describe('Activity & Telemetry Events API (HT-04)', () => {
  let authToken = '';
  let guest;

  beforeAll(async () => {
    guest = await createGuest(app);
    authToken = guest.token;
  });

  beforeEach(() => {
    eventLimiter.reset();
  });

  test('POST /event - Should record user activity telemetry', async () => {
    const res = await request(app)
      .post('/event')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        event_type: 'specimen_viewed',
        payload: {
          specimen_id: 'quartz',
          source: 'catalog_search'
        }
      })
      .expect(201);

    expect(res.body.success).toBe(true);
    expect(res.body.data.event_id).toBeDefined();

    const stored = await UserEvent.findByPk(res.body.data.event_id);
    expect(stored.user_id).toBe(guest.user.id);
    expect(stored.payload).toEqual({ specimen_id: 'quartz', source: 'catalog_search' });
  });

  test('events of registered users are linked to their account', async () => {
    const user = await registerUser(app);
    const res = await request(app).post('/event').set(auth(user.token)).send({ event_type: 'screen_opened' }).expect(201);
    expect((await UserEvent.findByPk(res.body.data.event_id)).user_id).toBe(user.user.id);
  });

  test('anonymous events (no token, or an unusable one) are recorded without a user', async () => {
    const anonymous = await request(app).post('/event').send({ event_type: 'app_opened' }).expect(201);
    expect((await UserEvent.findByPk(anonymous.body.data.event_id)).user_id).toBeNull();

    const broken = await request(app)
      .post('/event')
      .set('Authorization', 'Bearer not.a.token')
      .send({ event_type: 'app_opened' })
      .expect(201);
    expect((await UserEvent.findByPk(broken.body.data.event_id)).user_id).toBeNull();
  });

  test('the event type is required, also when the body is missing entirely', async () => {
    const empty = await request(app).post('/event').set(auth(authToken)).expect(400);
    expect(empty.body.message).toMatch(/event_type is required/);

    await request(app).post('/event').set(auth(authToken)).send({ payload: { a: 1 } }).expect(400);
  });

  test('rejects invalid event_type and payloads over 4 KB', async () => {
    await request(app).post('/event').set(auth(authToken)).send({ event_type: { bad: 1 } }).expect(400);
    await request(app).post('/event').set(auth(authToken)).send({ event_type: 'invalid space' }).expect(400);
    await request(app)
      .post('/event')
      .set(auth(authToken))
      .send({ event_type: 'oversized_payload', payload: { data: 'a'.repeat(4097) } })
      .expect(400);
  });

  test('rate limits bursts above the per-window limit with 429', async () => {
    for (let i = 0; i < env.EVENT_MAX_PER_WINDOW; i += 1) {
      await request(app).post('/event').send({ event_type: 'burst_ping' }).expect(201);
    }

    const blocked = await request(app).post('/event').send({ event_type: 'burst_ping' }).expect(429);
    expect(blocked.body.errorCode).toBe('TOO_MANY_EVENTS');
    expect(Number(blocked.headers['retry-after'])).toBeGreaterThan(0);
  });
});

describe('EventWindowLimiter', () => {
  test('a client that keeps a steady pace below the limit is never blocked', () => {
    let clock = 0;
    const limiter = new EventWindowLimiter({ maxPerWindow: 3, windowMs: 1000, now: () => clock });
    for (let i = 0; i < 20; i += 1) {
      expect(limiter.consume('ip').allowed).toBe(true);
      clock += 400;
    }
  });

  test('the count starts over when the window ends', () => {
    let clock = 0;
    const limiter = new EventWindowLimiter({ maxPerWindow: 2, windowMs: 1000, now: () => clock });
    limiter.consume('ip');
    limiter.consume('ip');
    expect(limiter.consume('ip')).toEqual({ allowed: false, retryAfterMs: 1000 });
    clock = 1000;
    expect(limiter.consume('ip').allowed).toBe(true);
  });
});
