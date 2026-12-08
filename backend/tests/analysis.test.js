const fs = require('fs');
const request = require('supertest');
const env = require('../src/config/env');
const HeuristicRanker = require('../src/services/heuristics/heuristic_ranker');
const PythonMLService = require('../src/services/ai/python_ml.service');
const { Analysis, AnalysisRefinement, Specimen, UserAchievement } = require('../src/models');
const { createApp, NOT_A_ROCK, auth, createGuest, registerUser, createAdmin, recognize, makeImage } = require('./helpers');

const app = createApp();

const storedImages = () => fs.readdirSync(env.UPLOAD_DIR);
const pngBytes = (size) => fs.readFileSync(makeImage(size, 'png'));

describe('Automated Analysis & Fallback Pipeline APIs (HU-03, HU-04, HU-05, HU-06, HU-16, HT-03, HT-05)', () => {
  let authToken = '';
  let analysisId = '';

  beforeAll(async () => {
    const res = await request(app).post('/auth/anonymous');
    authToken = res.body.data.token;
  });

  test('POST /analysis - Should reject non-specimen image with HTTP 422 (422 NON SPECIMEN IMAGE)', async () => {
    const before = storedImages().length;
    const res = await request(app)
      .post('/analysis')
      .set('Authorization', `Bearer ${authToken}`)
      .attach('image', NOT_A_ROCK)
      .expect(422);

    expect(res.body.success).toBe(false);
    expect(res.body.statusCode).toBe(422);
    expect(res.body.errorCode).toBe('422_NON_SPECIMEN_IMAGE');
    expect(res.body.message).toContain('422 NON SPECIMEN IMAGE');

    // The rejected photo is not kept on disk.
    expect(storedImages()).toHaveLength(before);
  });

  test('POST /analysis - Should analyze valid specimen and execute heuristic fallback', async () => {
    const res = await recognize(app, authToken, 'quartz').expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.data.analysis_id).toBeDefined();
    expect(res.body.data.provider_used).toBe('heuristic');
    expect(res.body.data.candidates.length).toBeGreaterThanOrEqual(1);
    expect(res.body.data.educational_explanation).toBeDefined();
    expect(res.body.data.refinement_questions.length).toBeGreaterThanOrEqual(1);
    expect(res.body.data.primary_specimen.id).toBe('quartz');

    analysisId = res.body.data.analysis_id;
  });

  test('GET /analysis/:id - Should retrieve analysis details and explanation (HU-05)', async () => {
    const res = await request(app)
      .get(`/analysis/${analysisId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBe(analysisId);
    expect(res.body.data.candidates.length).toBeGreaterThanOrEqual(1);
    expect(res.body.data.educational_explanation).toBeDefined();
    // Photos are private: the address points at the authenticated endpoint, not at a file.
    expect(res.body.data.image_url).toBe(`/analysis/${analysisId}/image`);
  });

  test('POST /analysis/:id/refine - Should submit physical refinement answers (HU-06)', async () => {
    const res = await request(app)
      .post(`/analysis/${analysisId}/refine`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        answers: [
          { question_type: 'hardness', user_answer: 'Raya el vidrio (Duro >= 6)' },
          { question_type: 'magnetism', user_answer: 'No, nada magnético' }
        ]
      })
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.data.refinement_status).toBe('refined');
    expect(res.body.data.updated_candidates.length).toBeGreaterThanOrEqual(1);
    expect(await AnalysisRefinement.count({ where: { analysis_id: analysisId } })).toBe(2);
  });

  test('the recognition history lists the analyses of the authenticated user', async () => {
    await recognize(app, authToken, 'pyrite').expect(200);
    const res = await request(app).get('/analysis?limit=1&page=1').set(auth(authToken)).expect(200);

    expect(res.body.data.analyses).toHaveLength(1);
    expect(res.body.data.analyses[0].raw_ai_response).toBeUndefined();
    expect(res.body.data.analyses[0].primary_specimen.id).toBe('pyrite'); // newest first
    expect(res.body.data.pagination).toMatchObject({ total: 2, page: 1, limit: 1, total_pages: 2 });

    await request(app).get('/analysis?limit=abc').set(auth(authToken)).expect(400);
  });
});

describe('Uploaded images', () => {
  let token;

  beforeAll(async () => {
    token = (await registerUser(app)).token;
  });

  test('an image is required and must be JPEG, PNG or WebP', async () => {
    const missing = await request(app).post('/analysis').set(auth(token)).expect(400);
    expect(missing.body.message).toMatch(/Image file is required/);

    const before = storedImages().length;
    const wrongType = await request(app)
      .post('/analysis')
      .set(auth(token))
      .attach('image', Buffer.from('%PDF-1.4'), { filename: 'rock.pdf', contentType: 'application/pdf' })
      .expect(400);
    expect(wrongType.body.message).toMatch(/Invalid file format/);
    expect(storedImages()).toHaveLength(before);
  });

  test('the stored file extension comes from the MIME type, not from the file name', async () => {
    const res = await request(app)
      .post('/analysis')
      .set(auth(token))
      .attach('image', pngBytes(600), { filename: 'payload.html', contentType: 'image/png' })
      .expect(200);

    expect(res.body.data).toBeDefined();
    const stored = (await Analysis.findByPk(res.body.data.analysis_id)).image_file;
    expect(stored).toMatch(/^[0-9a-f-]+\.png$/);
    expect(stored).not.toMatch(/html/);
  });

  test('content that does not match the declared image type is rejected and leaves nothing behind', async () => {
    const before = storedImages().length;
    const res = await request(app)
      .post('/analysis')
      .set(auth(token))
      .attach('image', Buffer.from('<html><script>alert(1)</script></html>'.padEnd(600)), { filename: 'rock.jpg', contentType: 'image/jpeg' })
      .expect(400);
    expect(res.body.message).toMatch(/Invalid file format/);
    expect(storedImages()).toHaveLength(before);
  });

  test('images above 8 MB are rejected and leave nothing behind', async () => {
    const before = storedImages().length;
    const res = await request(app)
      .post('/analysis')
      .set(auth(token))
      .attach('image', Buffer.alloc(8 * 1024 * 1024 + 1024), { filename: 'huge.jpg', contentType: 'image/jpeg' })
      .expect(413);

    expect(res.body.message).toMatch(/8 MB/);
    expect(storedImages()).toHaveLength(before);
  });

  test('uploads of unauthenticated requests are refused without touching the disk', async () => {
    const before = storedImages().length;
    await request(app).post('/analysis').attach('image', makeImage(600)).expect(401);
    expect(storedImages()).toHaveLength(before);
  });

  test('images of accepted recognitions are kept', async () => {
    const before = storedImages().length;
    await recognize(app, token, 'quartz').expect(200);
    expect(storedImages()).toHaveLength(before + 1);
  });
});

describe('Ownership of analyses', () => {
  let owner;
  let analysisId;

  beforeAll(async () => {
    owner = await registerUser(app);
    analysisId = (await recognize(app, owner.token, 'quartz').expect(200)).body.data.analysis_id;
  });

  test('another user can neither read nor refine a recognition', async () => {
    const stranger = await registerUser(app);

    const read = await request(app).get(`/analysis/${analysisId}`).set(auth(stranger.token)).expect(403);
    expect(read.body.errorCode).toBe('403_FORBIDDEN');

    const answers = [{ question_type: 'hardness', user_answer: 'Raya el vidrio (Duro >= 6)' }];
    await request(app).post(`/analysis/${analysisId}/refine`).set(auth(stranger.token)).send({ answers }).expect(403);

    // Nothing was altered by the rejected attempt.
    const analysis = await Analysis.findByPk(analysisId);
    expect(analysis.refinement_status).toBe('none');
    expect(await AnalysisRefinement.count({ where: { analysis_id: analysisId } })).toBe(0);
    expect(await UserAchievement.count({ where: { user_id: stranger.user.id, is_unlocked: true } })).toBe(0);
  });

  test('a guest session cannot read a registered user\'s analysis either', async () => {
    const guest = await createGuest(app);
    await request(app).get(`/analysis/${analysisId}`).set(auth(guest.token)).expect(403);
  });

  test('administrators can read any recognition but cannot refine it', async () => {
    const admin = await createAdmin();

    const read = await request(app).get(`/analysis/${analysisId}`).set(auth(admin.token)).expect(200);
    expect(read.body.data.id).toBe(analysisId);

    const answers = [{ question_type: 'hardness', user_answer: 'Raya el vidrio (Duro >= 6)' }];
    await request(app).post(`/analysis/${analysisId}/refine`).set(auth(admin.token)).send({ answers }).expect(403);
  });

  test('missing analyses are 404, malformed ids are 400, and all endpoints need a token', async () => {
    const missingId = '00000000-0000-4000-8000-000000000000';
    await request(app).get('/analysis/not-a-uuid').set(auth(owner.token)).expect(400);
    await request(app).post('/analysis/not-a-uuid/refine').set(auth(owner.token)).send({
      answers: [{ question_type: 'hardness', user_answer: 'Raya el vidrio (Duro >= 6)' }]
    }).expect(400);

    await request(app).get(`/analysis/${missingId}`).set(auth(owner.token)).expect(404);
    await request(app).post(`/analysis/${missingId}/refine`).set(auth(owner.token)).send({
      answers: [{ question_type: 'hardness', user_answer: 'Raya el vidrio (Duro >= 6)' }]
    }).expect(404);

    await request(app).get(`/analysis/${analysisId}`).expect(401);
    await request(app).get('/analysis').expect(401);
    await request(app).post(`/analysis/${analysisId}/refine`).send({}).expect(401);
  });
});


describe('Robustness of the recognition pipeline', () => {
  test('a rock created through the API without luster or fracture can be the best match', async () => {
    const admin = await createAdmin();
    const user = await registerUser(app);

    const created = await request(app)
      .post('/rock')
      .set(auth(admin.token))
      .send({
        name: `Roca sin detalles ${Date.now()}`,
        description: 'Muestra registrada solo con los datos mínimos',
        imgUrl: 'https://example.com/minimal.jpg',
        categoryId: 1,
        typeId: 1
      })
      .expect(201);
    const minimal = created.body.rock;
    expect(minimal.luster).toBeNull();
    expect(minimal.fracture).toBeNull();

    const spy = jest.spyOn(HeuristicRanker, 'rank').mockResolvedValueOnce([
      { specimen_id: minimal.id, specimen_name: minimal.name_es, category: minimal.category, confidence_score: 0.9, rationale: 'prueba', rank: 1, provider: 'heuristic' }
    ]);

    const res = await recognize(app, user.token, 'quartz').expect(200);
    spy.mockRestore();

    expect(res.body.data.primary_specimen.id).toBe(minimal.id);
    expect(res.body.data.educational_explanation).toContain(minimal.name_es);
    expect(res.body.data.educational_explanation).not.toMatch(/undefined|null/);
  });

  test('ML suggestions for specimens outside the catalog are discarded instead of breaking storage', async () => {
    const user = await registerUser(app);
    const spy = jest.spyOn(PythonMLService, 'predict').mockResolvedValueOnce({
      available: true,
      provider: 'ml_python',
      predictions: [
        { specimen_id: 'unobtainium', confidence_score: 0.95, rationale: 'fantasma', rank: 1 },
        { specimen_id: 'pyrite', confidence_score: 0.9, rationale: 'real', rank: 2 }
      ]
    });

    const res = await recognize(app, user.token, 'quartz');
    spy.mockRestore();

    expect(res.status).toBe(200);
    expect(res.body.data.provider_used).toBe('ml_python');
    expect(res.body.data.primary_specimen.id).toBe('pyrite');
    expect(res.body.data.candidates.map((candidate) => candidate.specimen_id)).toEqual(['pyrite']);
    expect(await Specimen.findByPk('unobtainium')).toBeNull();
  });

  test('when no ML suggestion belongs to the catalog the heuristic ranking takes over', async () => {
    const user = await registerUser(app);
    const spy = jest.spyOn(PythonMLService, 'predict').mockResolvedValueOnce({
      available: true,
      provider: 'ml_python',
      predictions: [{ specimen_id: 'unobtainium', confidence_score: 0.95, rationale: 'fantasma' }]
    });

    const res = await recognize(app, user.token, 'quartz').expect(200);
    spy.mockRestore();

    expect(res.body.data.provider_used).toBe('heuristic');
    expect(res.body.data.primary_specimen.id).toBe('quartz');
  });

  test('the non-specimen simulation flag is honoured and leaves no analysis behind', async () => {
    const user = await registerUser(app);
    const before = await Analysis.count({ where: { user_id: user.user.id } });

    const res = await request(app)
      .post('/analysis?simulate_non_specimen=true')
      .set(auth(user.token))
      .attach('image', makeImage(600))
      .expect(422);
    expect(res.body.errorCode).toBe('422_NON_SPECIMEN_IMAGE');
    expect(await Analysis.count({ where: { user_id: user.user.id } })).toBe(before);
  });
});
