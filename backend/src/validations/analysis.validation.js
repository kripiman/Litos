const { z } = require('zod');
const { REFINEMENT_QUESTIONS } = require('../services/analysis/refinement.service');
const { paginationShape } = require('./common.validation');

const ACCEPTED_QUESTION_TYPES = REFINEMENT_QUESTIONS.map((question) => question.question_type);
const OPTIONS_BY_TYPE = new Map(
  REFINEMENT_QUESTIONS.map((question) => [question.question_type, new Set(question.options)])
);

const answerSchema = z.object({
  question_type: z.enum(ACCEPTED_QUESTION_TYPES, {
    error: `question_type must be one of: ${ACCEPTED_QUESTION_TYPES.join(', ')}`
  }),
  user_answer: z.string({ error: 'user_answer is required' })
    .trim()
    .min(1, 'user_answer is required')
    .max(200)
}).strict().refine(
  (item) => OPTIONS_BY_TYPE.get(item.question_type)?.has(item.user_answer) === true,
  { message: 'user_answer must match one of the offered options for question_type' }
);

const refineAnalysisSchema = z.object({
  answers: z.array(answerSchema, { error: 'Answers array is required' })
    .min(1, 'Answers array is required')
    .max(10, 'At most 10 answers can be sent at once')
    .refine(
      (items) => new Set(items.map((item) => item.question_type)).size === items.length,
      { message: 'Duplicate question_type entries are not allowed' }
    )
}).strict();

const listAnalysisQuery = z.object({
  ...paginationShape({ defaultLimit: 20 })
});

module.exports = {
  refineAnalysisSchema,
  listAnalysisQuery
};
