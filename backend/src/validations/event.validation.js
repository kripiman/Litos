const { z } = require('zod');

const MAX_PAYLOAD_BYTES = 4096;

const createEventSchema = z.object({
  event_type: z
    .string({ error: 'event_type is required' })
    .trim()
    .min(1, 'event_type is required')
    .max(64)
    .regex(/^[a-z0-9_.:-]+$/i),
  payload: z
    .record(z.string(), z.unknown())
    .refine(
      (value) => JSON.stringify(value).length <= MAX_PAYLOAD_BYTES,
      { message: `payload must be at most ${MAX_PAYLOAD_BYTES} bytes` }
    )
    .nullable()
    .optional()
}).strict();

module.exports = {
  createEventSchema
};
