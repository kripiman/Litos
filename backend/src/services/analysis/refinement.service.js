const { REFINEMENT_QUESTION_TYPES: TYPE } = require('../../config/constants');
const { stripDiacritics } = require('../../utils/text');

const MIN_CONFIDENCE = 0.10;
const MAX_CONFIDENCE = 0.98;

const HARDNESS_DELTA = 0.15;
const STREAK_DELTA = 0.15;
const MAGNETISM_MATCH_DELTA = 0.20;
const MAGNETISM_MISMATCH_DELTA = -0.30;

// Questions offered to the user after a recognition, to tell apart look-alike candidates.
const REFINEMENT_QUESTIONS = [
  {
    question_type: TYPE.HARDNESS,
    prompt: '¿La muestra puede ser rayada con una moneda de cobre o una uña?',
    options: ['Se raya con la uña (Muy blando < 2.5)', 'Se raya con una moneda (Blando ~3)', 'Raya el vidrio (Duro >= 6)', 'No tengo cómo probar']
  },
  {
    question_type: TYPE.STREAK,
    prompt: 'Al frotarla contra una superficie de porcelana sin esmaltar (o baldosa), ¿qué color de polvo deja?',
    options: ['Raya blanca o incolora', 'Raya negra o verdosa oscura', 'Raya rojiza / marrón', 'No deja raya']
  },
  {
    question_type: TYPE.MAGNETISM,
    prompt: '¿La roca o mineral es atraído por un imán común?',
    options: ['Sí, fuertemente magnético', 'No, nada magnético', 'Atracción débil']
  }
];

const ANSWER_MEANINGS = {
  [TYPE.HARDNESS]: new Map([
    ['Se raya con la uña (Muy blando < 2.5)', [1, 2.5]],
    ['Se raya con una moneda (Blando ~3)', [2.5, 3.5]],
    ['Raya el vidrio (Duro >= 6)', [6, 10]],
    ['No tengo cómo probar', null]
  ]),
  [TYPE.STREAK]: new Map([
    ['Raya blanca o incolora', ['blanc', 'incolor']],
    ['Raya negra o verdosa oscura', ['negr', 'verd']],
    ['Raya rojiza / marrón', ['roj', 'marr', 'pard']],
    ['No deja raya', null]
  ]),
  [TYPE.MAGNETISM]: new Map([
    ['Sí, fuertemente magnético', 'strong'],
    ['No, nada magnético', 'none'],
    ['Atracción débil', 'weak']
  ])
};

const scoreHardness = (specimen, userAnswer) => {
  const range = ANSWER_MEANINGS[TYPE.HARDNESS].get(userAnswer);
  if (!range) {
    return null;
  }
  if (specimen.mohs_hardness_min === null || specimen.mohs_hardness_min === undefined) {
    return null;
  }
  const specMin = Number(specimen.mohs_hardness_min);
  const specMax = Number(specimen.mohs_hardness_max ?? specimen.mohs_hardness_min);
  if (!Number.isFinite(specMin) || !Number.isFinite(specMax)) {
    return null;
  }
  const low = Math.min(specMin, specMax);
  const high = Math.max(specMin, specMax);
  const overlaps = range[0] <= high && low <= range[1];
  return overlaps
    ? { delta: HARDNESS_DELTA, note: 'Coincide con la dureza indicada' }
    : { delta: -HARDNESS_DELTA, note: 'Descartado por dureza' };
};

const scoreStreak = (specimen, userAnswer) => {
  const keywords = ANSWER_MEANINGS[TYPE.STREAK].get(userAnswer);
  if (!keywords) {
    return null;
  }
  const normalized = specimen.streak_color
    ? stripDiacritics(specimen.streak_color).toLowerCase().trim()
    : '';
  if (!normalized) {
    return null;
  }
  const matches = keywords.some((keyword) => normalized.includes(keyword));
  return matches
    ? { delta: STREAK_DELTA, note: 'Coincide el color de raya' }
    : { delta: -STREAK_DELTA, note: 'Descartado por color de raya' };
};

const scoreMagnetism = (specimen, userAnswer) => {
  const magnetism = ANSWER_MEANINGS[TYPE.MAGNETISM].get(userAnswer);
  if (magnetism === 'strong') {
    return specimen.magnetism
      ? { delta: MAGNETISM_MATCH_DELTA, note: 'Confirmado por magnetismo positivo' }
      : { delta: MAGNETISM_MISMATCH_DELTA, note: null };
  }
  if (magnetism === 'none' && specimen.magnetism) {
    return { delta: MAGNETISM_MISMATCH_DELTA, note: 'Descartado: la muestra no es atraída por un imán' };
  }
  return null;
};

class RefinementService {
  /**
   * How one answer changes the confidence of a candidate.
   * @param {{ magnetism?: boolean, mohs_hardness_min?: number | null, mohs_hardness_max?: number | null, streak_color?: string | null }} specimen
   * @param {{ question_type: string, user_answer: string }} answer
   * @returns {{ delta: number, note: string | null } | null} null when the answer says nothing about the candidate.
   */
  static scoreAnswer(specimen, answer) {
    if (answer.question_type === TYPE.HARDNESS) {
      return scoreHardness(specimen, answer.user_answer);
    }
    if (answer.question_type === TYPE.STREAK) {
      return scoreStreak(specimen, answer.user_answer);
    }
    if (answer.question_type === TYPE.MAGNETISM) {
      return scoreMagnetism(specimen, answer.user_answer);
    }
    return null;
  }

  /**
   * Applies every answer to a candidate, updating its score (kept within bounds) and
   * its rationale.
   * @param {import('sequelize').Model} candidate AnalysisCandidate instance.
   * @param {import('sequelize').Model} specimen Its catalog entry.
   * @param {Array<{ question_type: string, user_answer: string }>} answers
   */
  static applyAnswers(candidate, specimen, answers) {
    for (const answer of answers) {
      const effect = RefinementService.scoreAnswer(specimen, answer);
      if (!effect) continue;

      const adjusted = candidate.confidence_score + effect.delta;
      candidate.confidence_score = Math.min(MAX_CONFIDENCE, Math.max(MIN_CONFIDENCE, adjusted));
      if (effect.note) {
        candidate.rationale = `${candidate.rationale || ''} (${effect.note})`.trim();
      }
    }
  }
}

module.exports = RefinementService;
module.exports.REFINEMENT_QUESTIONS = REFINEMENT_QUESTIONS;
module.exports.ANSWER_MEANINGS = ANSWER_MEANINGS;
