const env = require('../config/env');
const { ERROR_CODES } = require('../config/constants');
const { AppError } = require('../utils/app_error');
const { AttemptLimiter } = require('../utils/attempt_limiter');

const createLimiter = () => new AttemptLimiter({
  maxAttempts: env.DUPLICATE_MAX_ATTEMPTS,
  lockMs: env.DUPLICATE_LOCK_MINUTES * 60 * 1000
});

const registrationDuplicates = createLimiter();
const profileDuplicates = createLimiter();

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
 * name or phone number already belongs to someone else. Both are counted per client
 * address, in separate budgets: registration probes cannot lock signed-in users out of
 * their profile, and fresh throwaway accounts do not reset the profile budget.
 *
 * After DUPLICATE_MAX_ATTEMPTS conflicts for a key, every request under that key is
 * refused with 429 for DUPLICATE_LOCK_MINUTES, including ones that would have worked,
 * so the refusal does not reveal anything either. Each wrapper runs after authentication
 * and validation, spending the budget only when a 409 is about to be sent; succeeding
 * requests neither spend nor reset the counter.
 *
 * @param {AttemptLimiter} limiter
 * @param {(req: import('express').Request) => string} keyOf
 */
const buildDuplicateLimiter = (limiter, keyOf) => (handler) => async (req, res, next) => {
  const key = keyOf(req);

  const blocked = limiter.check(key);
  if (!blocked.allowed) {
    return next(refusal(res, blocked.retryAfterMs));
  }

  return handler(req, res, (error) => {
    if (!error || !isDuplicate(error)) {
      return next(error);
    }

    const spent = limiter.consume(key);
    return next(spent.allowed ? error : refusal(res, spent.retryAfterMs));
  });
};

const limitRegistrationDuplicates = buildDuplicateLimiter(
  registrationDuplicates,
  (req) => req.ip || 'unknown'
);

const limitProfileDuplicates = buildDuplicateLimiter(
  profileDuplicates,
  (req) => req.ip || 'unknown'
);

module.exports = {
  limitRegistrationDuplicates,
  limitProfileDuplicates,
  registrationDuplicates,
  profileDuplicates
};
