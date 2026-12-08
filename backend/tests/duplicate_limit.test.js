const request = require('supertest');
const env = require('../src/config/env');
const { registrationDuplicates, profileDuplicates } = require('../src/middlewares/duplicate_limit.middleware');
const logger = require('../src/utils/logger');
const { User } = require('../src/models');
const { createApp, auth, registerUser, createGuest, uniqueEmail } = require('./helpers');

const MINUTE = 60 * 1000;
const LIMIT = 10;
const PASSWORD = 'Password123!';

describe('Requests rejected because the data already belongs to someone else', () => {
  const realRegistrationClock = registrationDuplicates.now;
  const realProfileClock = profileDuplicates.now;

  // The tests play different client addresses through X-Forwarded-For, as behind a proxy.
  const createAppBehindProxy = () => {
    const configured = env.TRUST_PROXY;
    env.TRUST_PROXY = true;
    try {
      return createApp();
    } finally {
      env.TRUST_PROXY = configured;
    }
  };
  const app = createAppBehindProxy();

  const register = (body, { address = '10.0.0.1', path = '/auth/register' } = {}) => request(app)
    .post(path)
    .set('X-Forwarded-For', address)
    .send({ password: PASSWORD, ...body });
  const editProfile = (token, body, address = '10.0.0.1') => request(app)
    .patch('/user/profile')
    .set(auth(token))
    .set('X-Forwarded-For', address)
    .send(body);

  // Registrations of an email that is already taken: each one is answered with 409.
  const probe = async (email, times, options) => {
    for (let attemptNumber = 1; attemptNumber <= times; attemptNumber += 1) {
      await register({ email }, options).expect(409);
    }
  };

  beforeEach(() => {
    registrationDuplicates.reset();
    profileDuplicates.reset();
  });

  afterEach(() => {
    registrationDuplicates.now = realRegistrationClock;
    profileDuplicates.now = realProfileClock;
    jest.restoreAllMocks();
  });

  test('the limit is configurable and defaults to something a person will not reach by mistake', () => {
    expect(env.DUPLICATE_MAX_ATTEMPTS).toBe(LIMIT);
    expect(env.DUPLICATE_LOCK_MINUTES).toBe(15);
  });

  test('the answer to the 11th is 429 with a Retry-After header and the details to tell the user', async () => {
    const taken = await registerUser(app);
    await probe(taken.email, LIMIT);

    const blocked = await register({ email: taken.email }).expect(429);

    expect(blocked.body).toMatchObject({
      success: false,
      statusCode: 429,
      errorCode: 'TOO_MANY_DUPLICATE_ATTEMPTS',
      details: { max_attempts: LIMIT }
    });
    expect(blocked.body.message).toMatch(/Too many rejected attempts.*15 minute/);
    const retryAfter = Number(blocked.headers['retry-after']);
    expect(retryAfter).toBeGreaterThan(14 * 60);
    expect(retryAfter).toBeLessThanOrEqual(15 * 60);
    expect(blocked.body.details.retry_after_seconds).toBe(retryAfter);
  });

  test('while blocked, even a registration that would have worked is refused and creates nothing', async () => {
    const taken = await registerUser(app);
    await probe(taken.email, LIMIT);

    const fresh = uniqueEmail('blocked');
    await register({ email: fresh }).expect(429);

    expect(await User.count({ where: { email: fresh }, paranoid: false })).toBe(0);
  });

  test('registrations that work are not counted, however many there are', async () => {
    for (let account = 1; account <= LIMIT + 5; account += 1) {
      await register({ email: uniqueEmail('newcomer') }).expect(201);
    }

    const taken = await registerUser(app);
    await probe(taken.email, LIMIT);
    await register({ email: taken.email }).expect(429);
  });

  test('a registration that works does not start the count over', async () => {
    const taken = await registerUser(app);

    await probe(taken.email, LIMIT - 1);
    await register({ email: uniqueEmail('in_between') }).expect(201);
    await register({ email: taken.email }).expect(409);

    await register({ email: taken.email }).expect(429);
  });

  test('every way of registering shares one counter', async () => {
    const taken = await registerUser(app);

    const routes = ['/auth/register', '/auth/registro', '/api/user/register', '/api/user/registro'];
    for (let attemptNumber = 0; attemptNumber < LIMIT; attemptNumber += 1) {
      await register({ email: taken.email }, { path: routes[attemptNumber % routes.length] }).expect(409);
    }

    await register({ email: taken.email }, { path: '/api/user/registro' }).expect(429);
  });

  test('profile edits have their own counter per client address, shared by every account', async () => {
    const taken = await registerUser(app, { userName: `owner_${Date.now().toString(36)}` });
    const first = await registerUser(app);
    const throwaway = await registerUser(app);

    for (let attemptNumber = 1; attemptNumber <= LIMIT; attemptNumber += 1) {
      await editProfile(first.token, { userName: taken.user.userName }, '10.0.0.1').expect(409);
    }

    // A fresh account from the same address does not get a new budget.
    await editProfile(throwaway.token, { userName: taken.user.userName }, '10.0.0.1').expect(429);
    await editProfile(first.token, { display_name: 'Otro IP' }, '10.0.0.2').expect(200);
    expect([...profileDuplicates.entries.keys()]).toEqual(['10.0.0.1']);
  });

  test('exhausting registration from an IP does not block profile edits of an authenticated user from the same IP', async () => {
    const taken = await registerUser(app, { userName: `nat_${Date.now().toString(36)}` });
    const editor = await registerUser(app);

    await probe(taken.email, LIMIT, { address: '10.0.0.1' });
    await register({ email: taken.email }, { address: '10.0.0.1' }).expect(429);

    await editProfile(editor.token, { display_name: 'Sin bloqueo' }, '10.0.0.1').expect(200);
    await editProfile(editor.token, { userName: taken.user.userName }, '10.0.0.1').expect(409);
  });

  test('a guest session cannot be used to probe user names from the profile', async () => {
    const taken = await registerUser(app, { userName: `guest_probe_${Date.now().toString(36)}` });
    const guest = await createGuest(app);

    for (let attemptNumber = 1; attemptNumber <= LIMIT; attemptNumber += 1) {
      await editProfile(guest.token, { userName: taken.user.userName }).expect(409);
    }

    const blocked = await editProfile(guest.token, { userName: taken.user.userName }).expect(429);
    expect(blocked.body.errorCode).toBe('TOO_MANY_DUPLICATE_ATTEMPTS');
  });

  test('a phone number that is already in use counts too', async () => {
    const phone = `+56 9 ${Date.now().toString().slice(-8)}`;
    await registerUser(app, { phone });

    for (let attemptNumber = 1; attemptNumber <= LIMIT; attemptNumber += 1) {
      await register({ email: uniqueEmail('same_phone'), phone }).expect(409);
    }

    await register({ email: uniqueEmail('same_phone'), phone }).expect(429);
  });

  test('other client addresses are not affected', async () => {
    const taken = await registerUser(app);
    await probe(taken.email, LIMIT, { address: '10.0.0.1' });
    await register({ email: taken.email }, { address: '10.0.0.1' }).expect(429);

    await register({ email: uniqueEmail('elsewhere') }, { address: '10.0.0.2' }).expect(201);
    await register({ email: taken.email }, { address: '10.0.0.2' }).expect(409);
  });

  test('simultaneous requests cannot get past the limit', async () => {
    const taken = await registerUser(app);

    const responses = await Promise.all(Array.from({ length: LIMIT + 15 }, () => register({ email: taken.email })));

    const statuses = responses.map((res) => res.status);
    expect(statuses.filter((status) => status === 409)).toHaveLength(LIMIT);
    expect(statuses.filter((status) => status === 429)).toHaveLength(15);
  });

  test('simultaneous registrations that work are never held back by the limit', async () => {
    const burst = LIMIT * 3;
    const responses = await Promise.all(Array.from({ length: burst }, () => register({ email: uniqueEmail('burst') })));

    expect(responses.map((res) => res.status)).toEqual(Array(burst).fill(201));
  });

  test('a request that fails for any other reason costs nothing', async () => {
    const taken = await registerUser(app);
    jest.spyOn(logger, 'error').mockImplementation(() => {});
    const create = jest.spyOn(User, 'create').mockRejectedValue(new Error('disk full'));
    for (let attemptNumber = 1; attemptNumber <= LIMIT + 5; attemptNumber += 1) {
      await register({ email: uniqueEmail('failing') }).expect(500);
    }
    create.mockRestore();

    await probe(taken.email, LIMIT);
    await register({ email: taken.email }).expect(429);
  });

  test('requests rejected before they get there cost nothing', async () => {
    const taken = await registerUser(app);
    const editor = await registerUser(app);

    for (let attemptNumber = 1; attemptNumber <= LIMIT + 5; attemptNumber += 1) {
      await register({ email: 'not-an-email' }).expect(400);
      await register({ email: taken.email, password: '123' }).expect(400);
      await request(app).patch('/user/profile').set('X-Forwarded-For', '10.0.0.1').send({ userName: 'whoever' }).expect(401);
      await editProfile(editor.token, {}).expect(400);
    }

    await probe(taken.email, LIMIT);
    await register({ email: taken.email }).expect(429);
  });

  test('the counter is kept by client address, never by the data that was tried', async () => {
    const taken = await registerUser(app);
    await probe(taken.email, LIMIT);

    expect([...registrationDuplicates.entries.keys()]).toEqual(['10.0.0.1']);
  });

  describe('as time goes by', () => {
    let current;
    const start = 5_000_000;

    beforeEach(() => {
      current = start;
      registrationDuplicates.now = () => current;
      profileDuplicates.now = () => current;
    });

    test('the block ends after the lock time', async () => {
      const taken = await registerUser(app);
      await probe(taken.email, LIMIT);
      await register({ email: taken.email }).expect(429);

      current = start + 15 * MINUTE - 1000;
      const almost = await register({ email: uniqueEmail('almost') }).expect(429);
      expect(almost.headers['retry-after']).toBe('1');

      current = start + 15 * MINUTE;
      await register({ email: uniqueEmail('later') }).expect(201);
      await register({ email: taken.email }).expect(409); // a whole new budget
    });
  });
});
