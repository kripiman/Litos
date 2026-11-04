const env = require('../config/env');
const { ERROR_CODES } = require('../config/constants');
const { AppError } = require('../utils/app_error');
const { AttemptLimiter } = require('../utils/attempt_limiter');

const duplicateAnswers = new AttemptLimiter({
  maxAttempts: env.DUPLICATE_MAX_ATTEMPTS,
  lockMs: env.DUPLICATE_LOCK_MINUTES * 60 * 1000
});

const isDuplicate = (error) => error.statusCode === 409 || error.name === 'SequelizeUniqueConstraintError';

const refusal = (res, retryAfterMs) => {
  const retryAfterSeconds = Math.ceil(retryAfterMs / 1000);
  res.set('Retry-After', String(retryAfterSeconds));
  return new AppError(
    429,
    `Too many rejected attempts. Try again in ${Math.ceil(retryAfterSeconds / 60)} minute(s).`,
    ERROR_CODES.TOO_MANY_DUPLICATE_ATTEMPTS,
    { max_attempts: env.DUPLICATE_MAX_ATTEMPTS, retry_after_seconds: retryAfterSeconds }
  );
};

/**
 * Registering an account or editing a profile is answered with 409 when the email, user
 * name or phone number already belongs to someone else. People who mistype something
 * need that answer, but anyone can also use it to find out whether an address has an
 * account. This limits how many of those answers one client address can collect: after
 * DUPLICATE_MAX_ATTEMPTS of them, every request to the guarded routes is refused with
 * 429 for DUPLICATE_LOCK_MINUTES, including the ones that would have worked, so the
 * refusal does not tell anything either.
 *
 * Wraps the handler of a route and runs after authentication and validation, so
 * requests rejected there never reach it. The budget is spent at the moment a 409 is
 * about to be sent, not when the request arrives: requests that work, or fail for any
 * other reason, cost nothing however many arrive together, while simultaneous
 * duplicates cannot get more than the limit allows because the one that finds the
 * budget used up is answered with 429 instead. A request that works does not reset
 * the count, or a probe could be alternated with one to start over.
 *
 * @param {(req: import('express').Request, res: import('express').Response, next: Function) => any} handler
 */
const limitDuplicateAnswers = (handler) => async (req, res, next) => {
  const key = req.ip || 'unknown';

  const blocked = duplicateAnswers.check(key);
  if (!blocked.allowed) {
    return next(refusal(res, blocked.retryAfterMs));
  }

  return handler(req, res, (error) => {
    if (!error || !isDuplicate(error)) {
      return next(error);
    }

    const spent = duplicateAnswers.consume(key);
    return next(spent.allowed ? error : refusal(res, spent.retryAfterMs));
  });
};

module.exports = {
  limitDuplicateAnswers,
  duplicateAnswers
};
