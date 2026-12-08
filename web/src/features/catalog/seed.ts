import seedJson from '@/data/rocks.json';
import { type Rock, rockListSchema } from './rock';

export const seedRocks: readonly Rock[] = rockListSchema.parse(seedJson);
