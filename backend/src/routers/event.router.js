const { Router } = require('express');
const { logEvent } = require('../controllers/event.controller');
const { optionalAuth } = require('../middlewares/auth.middleware');
const { limitEvents } = require('../middlewares/event_limit.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { createEventSchema } = require('../validations/event.validation');

const router = Router();

router.post('/', limitEvents, optionalAuth, validate(createEventSchema), logEvent);

module.exports = router;
