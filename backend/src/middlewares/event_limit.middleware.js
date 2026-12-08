const env = require('../config/env');
const { ERROR_CODES } = require('../config/constants');
const { AppError } = require('../utils/app_error');

const MAX_TRACKED_KEYS = 100000;

/**
 * Fixed-window counter per client address: at most `maxPerWindow` events in each window,
 * counted from the first one. Entries are inserted when a window opens, so the map is
 * ordered by window start and the oldest can be dropped when it grows too large.
 */
class EventWindowLimiter {
  constructor({ maxPerWindow, windowMs, now = () => performance.now() }) {
    this.maxPerWindow = maxPerWindow;
    this.windowMs = windowMs;
    this.now = now;
    this.windows = new Map(); // key -> { count, endsAt }
  }

  consume(key) {
    const now = this.now();
    let window = this.windows.get(key);
    if (!window || window.endsAt <= now) {
      this.windows.delete(key);
      window = { count: 0, endsAt: now + this.windowMs };
      this.windows.set(key, window);
      if (this.windows.size > MAX_TRACKED_KEYS) {
        this.windows.delete(this.windows.keys().next().value);
      }
    }
    if (window.count >= this.maxPerWindow) {
      return { allowed: false, retryAfterMs: window.endsAt - now };
    }
    window.count += 1;
    return { allowed: true };
  }

  reset() {
    this.windows.clear();
  }
}

const eventLimiter = new EventWindowLimiter({
  maxPerWindow: env.EVENT_MAX_PER_WINDOW,
  windowMs: env.EVENT_WINDOW_MINUTES * 60 * 1000
});

const limitEvents = (req, res, next) => {
  const attempt = eventLimiter.consume(req.ip || 'unknown');
  if (!attempt.allowed) {
    const retryAfterSeconds = Math.ceil(attempt.retryAfterMs / 1000);
    res.set('Retry-After', String(retryAfterSeconds));
    return next(new AppError(
      429,
      `Too many events. Try again in ${retryAfterSeconds} second(s).`,
      ERROR_CODES.TOO_MANY_EVENTS,
      { max_per_window: env.EVENT_MAX_PER_WINDOW, retry_after_seconds: retryAfterSeconds }
    ));
  }
  return next();
};

module.exports = {
  limitEvents,
  eventLimiter,
  EventWindowLimiter
};
