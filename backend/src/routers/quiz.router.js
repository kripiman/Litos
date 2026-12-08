const { Router } = require('express');
const { listQuizzes, getQuizById, submitQuiz } = require('../controllers/quiz.controller');
const { requireAuth } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { submitQuizSchema } = require('../validations/quiz.validation');
const { slugIdParams } = require('../validations/common.validation');

const router = Router();

router.use(requireAuth);

router.get('/', listQuizzes);
router.get('/:id', validate(slugIdParams, 'params'), getQuizById);
router.post('/:id/submit', validate(slugIdParams, 'params'), validate(submitQuizSchema), submitQuiz);

module.exports = router;
