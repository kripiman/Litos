const RefinementService = require('../src/services/analysis/refinement.service');

const { REFINEMENT_QUESTIONS, ANSWER_MEANINGS } = RefinementService;

const magnetite = { magnetism: true, mohs_hardness_min: 5.5, mohs_hardness_max: 6.5, streak_color: 'Negro' };
const quartz = { magnetism: false, mohs_hardness_min: 7, streak_color: 'Blanco' };
const calcite = { magnetism: false, mohs_hardness_min: 3, mohs_hardness_max: 3, streak_color: 'Blanco' };
const gypsum = { magnetism: false, mohs_hardness_min: 1.5, mohs_hardness_max: 2, streak_color: 'Incoloro' };
const pyrite = { magnetism: false, mohs_hardness_min: 6, mohs_hardness_max: 6.5, streak_color: 'Verdoso oscuro a negro' };
const hematite = { magnetism: false, mohs_hardness_min: 5.5, mohs_hardness_max: 6.5, streak_color: 'Pardo rojizo' };
const limonite = { magnetism: false, mohs_hardness_min: 4, mohs_hardness_max: 5.5, streak_color: 'Marrón amarillento' };
const minimal = { magnetism: false, mohs_hardness_min: null, mohs_hardness_max: null, streak_color: null };

const answer = (questionType, userAnswer) => ({ question_type: questionType, user_answer: userAnswer });
const optionsOf = (questionType) => REFINEMENT_QUESTIONS.find((q) => q.question_type === questionType).options;

describe('Refinement scoring', () => {
  test('every option in REFINEMENT_QUESTIONS has an entry in ANSWER_MEANINGS', () => {
    for (const question of REFINEMENT_QUESTIONS) {
      const meanings = ANSWER_MEANINGS[question.question_type];
      expect(meanings).toBeInstanceOf(Map);
      for (const option of question.options) {
        expect(meanings.has(option)).toBe(true);
      }
    }
  });

  describe('magnetism', () => {
    const [strong, none, weak] = optionsOf('magnetism');

    test('"strongly magnetic" favours magnetic candidates and penalises the others', () => {
      expect(RefinementService.scoreAnswer(magnetite, answer('magnetism', strong)))
        .toEqual({ delta: 0.20, note: 'Confirmado por magnetismo positivo' });
      expect(RefinementService.scoreAnswer(quartz, answer('magnetism', strong)))
        .toEqual({ delta: -0.30, note: null });
    });

    test('"not magnetic" penalises magnetic candidates and leaves non-magnetic ones unchanged', () => {
      expect(RefinementService.scoreAnswer(magnetite, answer('magnetism', none)))
        .toEqual({ delta: -0.30, note: 'Descartado: la muestra no es atraída por un imán' });
      expect(RefinementService.scoreAnswer(quartz, answer('magnetism', none))).toBeNull();
      expect(RefinementService.scoreAnswer(calcite, answer('magnetism', none))).toBeNull();
    });

    test('weak attraction or unmapped free-text has no effect', () => {
      for (const text of [weak, 'No es fuerte', 'no sé', '', '???']) {
        expect(RefinementService.scoreAnswer(magnetite, answer('magnetism', text))).toBeNull();
        expect(RefinementService.scoreAnswer(quartz, answer('magnetism', text))).toBeNull();
      }
    });
  });

  describe('hardness', () => {
    const [nail, coin, glass, noTest] = optionsOf('hardness');

    test('overlapping hardness ranges raise confidence (+0.15)', () => {
      expect(RefinementService.scoreAnswer(gypsum, answer('hardness', nail)))
        .toEqual({ delta: 0.15, note: 'Coincide con la dureza indicada' });
      expect(RefinementService.scoreAnswer(calcite, answer('hardness', coin)))
        .toEqual({ delta: 0.15, note: 'Coincide con la dureza indicada' });
      expect(RefinementService.scoreAnswer(quartz, answer('hardness', glass)))
        .toEqual({ delta: 0.15, note: 'Coincide con la dureza indicada' });
      expect(RefinementService.scoreAnswer(magnetite, answer('hardness', glass)))
        .toEqual({ delta: 0.15, note: 'Coincide con la dureza indicada' });
    });

    test('non-overlapping hardness ranges lower confidence (-0.15)', () => {
      expect(RefinementService.scoreAnswer(calcite, answer('hardness', glass)))
        .toEqual({ delta: -0.15, note: 'Descartado por dureza' });
      expect(RefinementService.scoreAnswer(quartz, answer('hardness', nail)))
        .toEqual({ delta: -0.15, note: 'Descartado por dureza' });
      expect(RefinementService.scoreAnswer(quartz, answer('hardness', coin)))
        .toEqual({ delta: -0.15, note: 'Descartado por dureza' });
    });

    test('"No tengo cómo probar", missing hardness data, and unmapped strings have no effect', () => {
      expect(RefinementService.scoreAnswer(quartz, answer('hardness', noTest))).toBeNull();
      expect(RefinementService.scoreAnswer(calcite, answer('hardness', noTest))).toBeNull();
      expect(RefinementService.scoreAnswer(minimal, answer('hardness', glass))).toBeNull();
      expect(RefinementService.scoreAnswer(quartz, answer('hardness', 'No raya el vidrio'))).toBeNull();
    });
  });

  describe('streak', () => {
    const [white, darkGreenBlack, reddishBrown, noStreak] = optionsOf('streak');

    test('matching streak keyword groups raise confidence (+0.15)', () => {
      expect(RefinementService.scoreAnswer(quartz, answer('streak', white)))
        .toEqual({ delta: 0.15, note: 'Coincide el color de raya' });
      expect(RefinementService.scoreAnswer(gypsum, answer('streak', white)))
        .toEqual({ delta: 0.15, note: 'Coincide el color de raya' });
      expect(RefinementService.scoreAnswer(pyrite, answer('streak', darkGreenBlack)))
        .toEqual({ delta: 0.15, note: 'Coincide el color de raya' });
      expect(RefinementService.scoreAnswer(magnetite, answer('streak', darkGreenBlack)))
        .toEqual({ delta: 0.15, note: 'Coincide el color de raya' });
      expect(RefinementService.scoreAnswer(hematite, answer('streak', reddishBrown)))
        .toEqual({ delta: 0.15, note: 'Coincide el color de raya' });
      expect(RefinementService.scoreAnswer(limonite, answer('streak', reddishBrown)))
        .toEqual({ delta: 0.15, note: 'Coincide el color de raya' });
    });

    test('non-matching streak when streak_color is present lowers confidence (-0.15)', () => {
      expect(RefinementService.scoreAnswer(quartz, answer('streak', darkGreenBlack)))
        .toEqual({ delta: -0.15, note: 'Descartado por color de raya' });
      expect(RefinementService.scoreAnswer(pyrite, answer('streak', white)))
        .toEqual({ delta: -0.15, note: 'Descartado por color de raya' });
      expect(RefinementService.scoreAnswer(magnetite, answer('streak', reddishBrown)))
        .toEqual({ delta: -0.15, note: 'Descartado por color de raya' });
    });

    test('empty streak_color and "No deja raya" have no effect', () => {
      expect(RefinementService.scoreAnswer(quartz, answer('streak', noStreak))).toBeNull();
      expect(RefinementService.scoreAnswer(pyrite, answer('streak', noStreak))).toBeNull();
      expect(RefinementService.scoreAnswer(minimal, answer('streak', white))).toBeNull();
      expect(RefinementService.scoreAnswer({ streak_color: '   ' }, answer('streak', white))).toBeNull();
    });
  });

  test('unsupported question types (such as luster) have no effect', () => {
    expect(RefinementService.scoreAnswer(quartz, answer('luster', 'Vítreo'))).toBeNull();
  });

  describe('applyAnswers', () => {
    const candidate = (score, rationale = 'base') => ({ confidence_score: score, rationale });

    test('updates the score and records the reason', () => {
      const target = candidate(0.6);
      RefinementService.applyAnswers(target, magnetite, [answer('magnetism', optionsOf('magnetism')[0])]);

      expect(target.confidence_score).toBeCloseTo(0.8);
      expect(target.rationale).toBe('base (Confirmado por magnetismo positivo)');
    });

    test('adds up several answers', () => {
      const target = candidate(0.5);
      RefinementService.applyAnswers(target, quartz, [
        answer('hardness', optionsOf('hardness')[2]),
        answer('magnetism', optionsOf('magnetism')[0])
      ]);
      expect(target.confidence_score).toBeCloseTo(0.5 + 0.15 - 0.30);
    });

    test('keeps the score within bounds', () => {
      const high = candidate(0.95);
      RefinementService.applyAnswers(high, magnetite, [answer('magnetism', optionsOf('magnetism')[0])]);
      expect(high.confidence_score).toBe(0.98);

      const low = candidate(0.2);
      RefinementService.applyAnswers(low, quartz, [answer('magnetism', optionsOf('magnetism')[0])]);
      expect(low.confidence_score).toBe(0.10);
    });

    test('works when the candidate had no rationale', () => {
      const target = candidate(0.5, null);
      RefinementService.applyAnswers(target, magnetite, [answer('magnetism', optionsOf('magnetism')[0])]);
      expect(target.rationale).toBe('(Confirmado por magnetismo positivo)');
    });

    test('leaves the candidate untouched when no answer applies', () => {
      const target = candidate(0.6);
      RefinementService.applyAnswers(target, quartz, [answer('streak', 'No deja raya')]);
      expect(target).toEqual({ confidence_score: 0.6, rationale: 'base' });
    });
  });
});
