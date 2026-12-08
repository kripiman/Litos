const request = require('supertest');
const { UserPreference } = require('../src/models');
const { createApp, auth, registerUser } = require('./helpers');

const app = createApp();

describe('User preferences', () => {
  test('parallel GET /user/preferences for a user without a row returns defaults without writing', async () => {
    const { token, user } = await registerUser(app);
    await UserPreference.destroy({ where: { user_id: user.id } });

    const responses = await Promise.all([
      request(app).get('/user/preferences').set(auth(token)),
      request(app).get('/user/preferences').set(auth(token))
    ]);

    responses.forEach((res) => {
      expect(res.status).toBe(200);
      expect(res.body.data).toMatchObject({
        user_id: user.id,
        language: 'es',
        theme: 'system',
        reduce_animations: false,
        push_notifications: true
      });
    });
    expect(await UserPreference.count({ where: { user_id: user.id } })).toBe(0);
  });

  test('parallel PUT /user/preferences creates the missing row without conflicting', async () => {
    const { token, user } = await registerUser(app);
    await UserPreference.destroy({ where: { user_id: user.id } });

    const responses = await Promise.all([
      request(app).put('/user/preferences').set(auth(token)).send({ theme: 'dark' }),
      request(app).put('/user/preferences').set(auth(token)).send({ language: 'en' })
    ]);

    expect(responses.map((res) => res.status)).toEqual([200, 200]);
    expect(await UserPreference.count({ where: { user_id: user.id } })).toBe(1);
    const stored = await UserPreference.findByPk(user.id);
    expect(stored).toMatchObject({ theme: 'dark', language: 'en' });
  });
});
