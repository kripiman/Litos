const request = require('supertest');
const HeuristicRanker = require('../src/services/heuristics/heuristic_ranker');
const { uuidv4 } = require('../src/utils/uuid');
const { Analysis, AnalysisCandidate, AnalysisRefinement, CollectionItem, Specimen, User, UserAchievement, Achievement } = require('../src/models');
const { createApp, auth, registerUser, recognize } = require('./helpers');
const { DISCOVERY_XP } = require('../src/services/gamification/experience.service');

const app = createApp();

describe('Refinement', () => {
  let user;
  let analysisId;

  const seedAnalysis = async (ownerId, candidates) => {
    const id = uuidv4();
    const [primarySpecimenId, primaryConfidence] = candidates[0];
    await Analysis.create({
      id,
      user_id: ownerId,
      image_file: `${id}.jpg`,
      status: 'completed',
      is_specimen: true,
      provider_used: 'heuristic',
      ai_confidence: primaryConfidence,
      primary_specimen_id: primarySpecimenId,
      refinement_status: 'none'
    });
    await AnalysisCandidate.bulkCreate(
      candidates.map(([specimenId, score], index) => ({
        id: uuidv4(),
        analysis_id: id,
        specimen_id: specimenId,
        rank: index + 1,
        confidence_score: score,
        provider: 'heuristic',
        rationale: 'base',
        is_selected: index === 0
      }))
    );
    return id;
  };

  beforeAll(async () => {
    user = await registerUser(app);
    analysisId = (await recognize(app, user.token, 'quartz').expect(200)).body.data.analysis_id;
  });

  test('answers are validated instead of crashing the server', async () => {
    const refine = (payload) => request(app).post(`/analysis/${analysisId}/refine`).set(auth(user.token)).send(payload);

    expect((await refine({})).status).toBe(400);
    expect((await refine({ answers: [] })).status).toBe(400);
    expect((await refine({ answers: 'hardness' })).status).toBe(400);
    expect((await refine({ answers: [{ question_type: 'hardness' }] })).status).toBe(400);
    expect((await refine({ answers: [{ question_type: 'hardness', user_answer: 42 }] })).status).toBe(400);
    expect((await refine({ answers: [{ question_type: 'smell', user_answer: 'fuerte' }] })).status).toBe(400);
    expect((await refine({ answers: [{ question_type: 'luster', user_answer: 'Vítreo' }] })).status).toBe(400);
    expect((await refine({ answers: [{ question_type: 'hardness', user_answer: 'No raya el vidrio' }] })).status).toBe(400);
    expect((await refine({ answers: [{ question_type: 'hardness', user_answer: 'No, nada magnético' }] })).status).toBe(400);
    expect((await refine({
      answers: [
        { question_type: 'hardness', user_answer: 'Raya el vidrio (Duro >= 6)' },
        { question_type: 'hardness', user_answer: 'No tengo cómo probar' }
      ]
    })).status).toBe(400);
    await request(app).post(`/analysis/${analysisId}/refine`).set(auth(user.token)).expect(400);

    expect((await Analysis.findByPk(analysisId)).refinement_status).toBe('none');
  });

  test('refining adjusts the scores of the candidates, unlocks REFINEMENT_MASTER once, and enforces idempotency', async () => {
    const submittedAnswers = [
      { question_type: 'magnetism', user_answer: 'Sí, fuertemente magnético' },
      { question_type: 'hardness', user_answer: 'Raya el vidrio (Duro >= 6)' }
    ];

    const res = await request(app)
      .post(`/analysis/${analysisId}/refine`)
      .set(auth(user.token))
      .send({ answers: submittedAnswers })
      .expect(200);

    expect(res.body.data.unlocked_achievements.map((a) => a.code)).toContain('REFINEMENT_MASTER');
    const scores = res.body.data.updated_candidates.map((c) => c.confidence_score);
    expect(scores).toEqual([...scores].sort((a, b) => b - a));
    const rationales = res.body.data.updated_candidates.map((c) => c.rationale);
    expect(await AnalysisRefinement.count({ where: { analysis_id: analysisId } })).toBe(2);

    const retry = await request(app)
      .post(`/analysis/${analysisId}/refine`)
      .set(auth(user.token))
      .send({ answers: [...submittedAnswers].reverse() })
      .expect(200);
    expect(retry.body.data.unlocked_achievements).toEqual([]);
    expect(retry.body.data.collection_change).toBeNull();
    expect(retry.body.data.updated_candidates.map((c) => c.confidence_score)).toEqual(scores);
    expect(retry.body.data.updated_candidates.map((c) => c.rationale)).toEqual(rationales);
    expect(await AnalysisRefinement.count({ where: { analysis_id: analysisId } })).toBe(2);

    const conflict = await request(app)
      .post(`/analysis/${analysisId}/refine`)
      .set(auth(user.token))
      .send({ answers: [{ question_type: 'streak', user_answer: 'Raya blanca o incolora' }] })
      .expect(409);
    expect(conflict.body.errorCode).toBe('ALREADY_REFINED');
    expect(conflict.body.message).toBe('Analysis was already refined with different answers');
    expect(await AnalysisRefinement.count({ where: { analysis_id: analysisId } })).toBe(2);

    const secondAnalysisId = (await recognize(app, user.token, 'pyrite').expect(200)).body.data.analysis_id;
    const again = await request(app)
      .post(`/analysis/${secondAnalysisId}/refine`)
      .set(auth(user.token))
      .send({ answers: [{ question_type: 'streak', user_answer: 'Raya blanca o incolora' }] })
      .expect(200);
    expect(again.body.data.unlocked_achievements).toHaveLength(0);

    const achievement = await Achievement.findOne({ where: { code: 'REFINEMENT_MASTER' } });
    expect(await UserAchievement.count({ where: { user_id: user.user.id, achievement_id: achievement.id } })).toBe(1);
  });

  test('when refinement changes the winner, analysis fields, candidate ranks, and collection items are updated (destroying single-discovery entry)', async () => {
    const owner = await registerUser(app);
    const manualAnalysisId = await seedAnalysis(owner.user.id, [['quartz', 0.70], ['pyrite', 0.65]]);

    await CollectionItem.create({
      id: uuidv4(),
      user_id: owner.user.id,
      specimen_id: 'quartz',
      analysis_id: manualAnalysisId,
      discovered_at: new Date(),
      occurrences_count: 1
    });

    const res = await request(app)
      .post(`/analysis/${manualAnalysisId}/refine`)
      .set(auth(owner.token))
      .send({ answers: [{ question_type: 'streak', user_answer: 'Raya negra o verdosa oscura' }] })
      .expect(200);

    expect(res.body.data.collection_change).toMatchObject({
      from_specimen_id: 'quartz',
      to_specimen_id: 'pyrite',
      previous_removed: true
    });

    const updatedAnalysis = await Analysis.findByPk(manualAnalysisId);
    expect(updatedAnalysis.primary_specimen_id).toBe('pyrite');
    expect(updatedAnalysis.ai_confidence).toBeCloseTo(0.80);
    expect(updatedAnalysis.refinement_status).toBe('refined');

    const updatedCandidates = await AnalysisCandidate.findAll({
      where: { analysis_id: manualAnalysisId },
      order: [['rank', 'ASC']]
    });
    expect(updatedCandidates).toHaveLength(2);
    expect(updatedCandidates[0].specimen_id).toBe('pyrite');
    expect(updatedCandidates[0].rank).toBe(1);
    expect(updatedCandidates[0].is_selected).toBe(true);
    expect(updatedCandidates[0].confidence_score).toBeCloseTo(0.80);
    expect(updatedCandidates[1].specimen_id).toBe('quartz');
    expect(updatedCandidates[1].rank).toBe(2);
    expect(updatedCandidates[1].is_selected).toBe(false);
    expect(updatedCandidates[1].confidence_score).toBeCloseTo(0.55);

    expect(await CollectionItem.findOne({ where: { user_id: owner.user.id, specimen_id: 'quartz' } })).toBeNull();
    const pyriteItem = await CollectionItem.findOne({ where: { user_id: owner.user.id, specimen_id: 'pyrite' } });
    expect(pyriteItem).not.toBeNull();
    expect(pyriteItem.occurrences_count).toBe(1);
    expect(pyriteItem.analysis_id).toBe(manualAnalysisId);
  });

  test('when refinement changes the winner on a multi-recognition specimen, the old entry is decremented, and removed with its discovery XP once its last recognition moves away', async () => {
    const owner = await registerUser(app);
    const earlierAnalysisId = uuidv4();

    await Analysis.create({
      id: earlierAnalysisId,
      user_id: owner.user.id,
      image_file: 'earlier.jpg',
      status: 'completed',
      is_specimen: true,
      provider_used: 'heuristic',
      ai_confidence: 0.75,
      primary_specimen_id: 'quartz',
      refinement_status: 'none'
    });
    const refinedAnalysisId = await seedAnalysis(owner.user.id, [['quartz', 0.70], ['calcite', 0.65]]);

    await CollectionItem.create({
      id: uuidv4(),
      user_id: owner.user.id,
      specimen_id: 'quartz',
      analysis_id: earlierAnalysisId,
      discovered_at: new Date(),
      occurrences_count: 2
    });

    const xpBefore = (await User.findByPk(owner.user.id)).experience_points;

    const res = await request(app)
      .post(`/analysis/${refinedAnalysisId}/refine`)
      .set(auth(owner.token))
      .send({ answers: [{ question_type: 'hardness', user_answer: 'Se raya con una moneda (Blando ~3)' }] })
      .expect(200);

    expect(res.body.data.collection_change).toMatchObject({
      from_specimen_id: 'quartz',
      to_specimen_id: 'calcite',
      previous_removed: false,
      previous_occurrences_count: 1
    });

    const quartzItem = await CollectionItem.findOne({ where: { user_id: owner.user.id, specimen_id: 'quartz' } });
    expect(quartzItem).not.toBeNull();
    expect(quartzItem.occurrences_count).toBe(1);

    const calciteItem = await CollectionItem.findOne({ where: { user_id: owner.user.id, specimen_id: 'calcite' } });
    expect(calciteItem).not.toBeNull();
    expect(calciteItem.occurrences_count).toBe(1);

    const achievementXp = res.body.data.unlocked_achievements.reduce((sum, a) => sum + a.xp_reward, 0);
    expect((await User.findByPk(owner.user.id)).experience_points).toBe(xpBefore + DISCOVERY_XP + achievementXp);

    const thirdAnalysisId = await seedAnalysis(owner.user.id, [['quartz', 0.70], ['pyrite', 0.65]]);

    const xpBeforeLast = (await User.findByPk(owner.user.id)).experience_points;
    const pyriteKnown = await CollectionItem.count({ where: { user_id: owner.user.id, specimen_id: 'pyrite' } });
    await request(app)
      .post(`/analysis/${thirdAnalysisId}/refine`)
      .set(auth(owner.token))
      .send({ answers: [{ question_type: 'streak', user_answer: 'Raya negra o verdosa oscura' }] })
      .expect(200);

    // Its last recognition moved away: quartz leaves the collection and its discovery XP is taken back.
    expect(await CollectionItem.findOne({ where: { user_id: owner.user.id, specimen_id: 'quartz' } })).toBeNull();
    const pyriteXp = pyriteKnown === 0 ? DISCOVERY_XP : 0;
    expect((await User.findByPk(owner.user.id)).experience_points).toBe(xpBeforeLast - DISCOVERY_XP + pyriteXp);
  });

  test('a deactivated candidate never becomes the winner after refining', async () => {
    const owner = await registerUser(app);
    const id = await seedAnalysis(owner.user.id, [['quartz', 0.70], ['pyrite', 0.65]]);
    await CollectionItem.create({
      id: uuidv4(),
      user_id: owner.user.id,
      specimen_id: 'quartz',
      analysis_id: id,
      discovered_at: new Date(),
      occurrences_count: 1
    });

    await Specimen.update({ is_active: false }, { where: { id: 'pyrite' } });
    try {
      const res = await request(app)
        .post(`/analysis/${id}/refine`)
        .set(auth(owner.token))
        .send({ answers: [{ question_type: 'streak', user_answer: 'Raya negra o verdosa oscura' }] })
        .expect(200);

      expect(res.body.data.collection_change).toBeNull();
      expect((await Analysis.findByPk(id)).primary_specimen_id).toBe('quartz');
      expect(res.body.data.updated_candidates[0]).toMatchObject({ specimen_id: 'quartz', is_selected: true });
      expect(res.body.data.updated_candidates[1]).toMatchObject({ specimen_id: 'pyrite', is_selected: false });
    } finally {
      await Specimen.update({ is_active: true }, { where: { id: 'pyrite' } });
    }
  });

  test('answers with surrounding spaces are trimmed and accepted', async () => {
    const owner = await registerUser(app);
    const id = await seedAnalysis(owner.user.id, [['quartz', 0.70], ['calcite', 0.65]]);

    const res = await request(app)
      .post(`/analysis/${id}/refine`)
      .set(auth(owner.token))
      .send({ answers: [{ question_type: 'hardness', user_answer: '  Raya el vidrio (Duro >= 6)  ' }] })
      .expect(200);

    expect(res.body.data.refinement_status).toBe('refined');
  });

  test('changing the winner to a new specimen evaluates discovery achievements', async () => {
    const owner = await registerUser(app);
    const earlierId = await seedAnalysis(owner.user.id, [['quartz', 0.70]]);
    const id = await seedAnalysis(owner.user.id, [['quartz', 0.70], ['pyrite', 0.65]]);
    await CollectionItem.create({
      id: uuidv4(),
      user_id: owner.user.id,
      specimen_id: 'quartz',
      analysis_id: earlierId,
      discovered_at: new Date(),
      occurrences_count: 2
    });

    const res = await request(app)
      .post(`/analysis/${id}/refine`)
      .set(auth(owner.token))
      .send({ answers: [{ question_type: 'streak', user_answer: 'Raya negra o verdosa oscura' }] })
      .expect(200);

    expect(Array.isArray(res.body.data.unlocked_achievements)).toBe(true);
    const collectionCount = await CollectionItem.count({ where: { user_id: owner.user.id } });
    expect(collectionCount).toBe(2);

    const uniqueAchievement = await Achievement.findOne({ where: { code: 'NOVICE_COLLECTOR' } });
    const progress = await UserAchievement.findOne({
      where: { user_id: owner.user.id, achievement_id: uniqueAchievement.id }
    });
    expect(progress).not.toBeNull();
    expect(progress.current_progress).toBe(collectionCount);
  });
});

describe('Refinement changes the ranking according to what the user observed', () => {
  const candidates = () => [
    { specimen_id: 'magnetite', specimen_name: 'Magnetita', category: 'mineral', confidence_score: 0.8, rationale: 'base', rank: 1, provider: 'heuristic' },
    { specimen_id: 'quartz', specimen_name: 'Cuarzo', category: 'mineral', confidence_score: 0.7, rationale: 'base', rank: 2, provider: 'heuristic' },
    { specimen_id: 'calcite', specimen_name: 'Calcita', category: 'mineral', confidence_score: 0.6, rationale: 'base', rank: 3, provider: 'heuristic' }
  ];

  const refineWith = async (magnetismAnswer) => {
    const user = await registerUser(app);
    const spy = jest.spyOn(HeuristicRanker, 'rank').mockResolvedValueOnce(candidates());
    const recognition = await recognize(app, user.token, 'quartz').expect(200);
    spy.mockRestore();
    expect(recognition.body.data.primary_specimen.id).toBe('magnetite');

    const res = await request(app)
      .post(`/analysis/${recognition.body.data.analysis_id}/refine`)
      .set(auth(user.token))
      .send({ answers: [{ question_type: 'magnetism', user_answer: magnetismAnswer }] })
      .expect(200);

    const scores = Object.fromEntries(res.body.data.updated_candidates.map((c) => [c.specimen_id, c.confidence_score]));
    const order = res.body.data.updated_candidates.map((c) => c.specimen_id);
    const stored = await AnalysisRefinement.findOne({ where: { analysis_id: recognition.body.data.analysis_id } });
    return { scores, order, stored };
  };

  test('"not magnetic" lowers the magnetic candidate and leaves the others as they were', async () => {
    const { scores, order, stored } = await refineWith('No, nada magnético');

    expect(scores.magnetite).toBeCloseTo(0.5);
    expect(scores.quartz).toBeCloseTo(0.7);
    expect(scores.calcite).toBeCloseTo(0.6);
    expect(order).toEqual(['quartz', 'calcite', 'magnetite']);
    expect(stored.confidence_delta).toBeCloseTo(-0.30); // the effect on the selected candidate
  });

  test('"strongly magnetic" raises the magnetic candidate and lowers the others', async () => {
    const { scores, order, stored } = await refineWith('Sí, fuertemente magnético');

    expect(scores.magnetite).toBeCloseTo(0.98); // 0.8 + 0.2, capped
    expect(scores.quartz).toBeCloseTo(0.4);
    expect(scores.calcite).toBeCloseTo(0.3);
    expect(order).toEqual(['magnetite', 'quartz', 'calcite']);
    expect(stored.confidence_delta).toBeCloseTo(0.20);
  });

  test('a weak attraction changes nothing', async () => {
    const { scores, order, stored } = await refineWith('Atracción débil');

    expect(scores).toMatchObject({ magnetite: 0.8, quartz: 0.7, calcite: 0.6 });
    expect(order).toEqual(['magnetite', 'quartz', 'calcite']);
    expect(stored.confidence_delta).toBe(0);
  });
});
