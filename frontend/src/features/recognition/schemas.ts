import { z } from 'zod';
import { paginationSchema, toPage } from '@/shared/model/pagination';
import { specimenSchema, specimenSummarySchema } from '@/shared/model/specimen';
import { guestQuotaSchema } from '@/shared/model/user';

const text = z.string().nullish();

export const candidateResultSchema = z.object({
  specimen_id: text,
  specimen_name: text,
  category: text,
  confidence_score: z.number(),
  rationale: text,
  rank: z.number(),
});

export const discoverySchema = z.object({
  specimen_id: z.string(),
  is_new_discovery: z.boolean(),
  occurrences_count: z.number(),
  additional_recognitions: z.number(),
  discovered_at: z.string(),
});

export const unlockedAchievementSchema = z.object({
  id: z.string(),
  code: z.string(),
  title: z.string(),
  description: text,
  xp_reward: z.number(),
});

/** Respuesta de `POST /analysis`: el reconocimiento recién hecho y lo que provocó. */
export const recognitionResultSchema = z.object({
  analysis_id: z.string(),
  status: z.string(),
  confidence: z.number().nullish(),
  primary_specimen: specimenSchema.nullish(),
  educational_explanation: text,
  candidates: z.array(candidateResultSchema),
  discovery: discoverySchema.nullish(),
  unlocked_achievements: z.array(unlockedAchievementSchema),
  guest_quota: guestQuotaSchema.nullish(),
});

export const analysisSummarySchema = z.object({
  id: z.string(),
  image_url: text,
  status: z.string(),
  ai_confidence: z.number().nullish(),
  primary_specimen_id: text,
  educational_explanation: text,
  createdAt: z.string(),
  primary_specimen: specimenSummarySchema.nullish(),
});

export const analysisPageSchema = z
  .object({ analyses: z.array(analysisSummarySchema), pagination: paginationSchema })
  .transform(({ analyses, pagination }) => toPage(analyses, pagination));

export const analysisCandidateSchema = z.object({
  id: z.string(),
  specimen_id: text,
  rank: z.number(),
  confidence_score: z.number(),
  rationale: text,
  specimen: specimenSchema.nullish(),
});

export const analysisDetailSchema = analysisSummarySchema.extend({
  user_id: z.string(),
  primary_specimen: specimenSchema.nullish(),
  candidates: z.array(analysisCandidateSchema),
});

export type CandidateResult = z.infer<typeof candidateResultSchema>;
export type UnlockedAchievement = z.infer<typeof unlockedAchievementSchema>;
export type RecognitionResult = z.infer<typeof recognitionResultSchema>;
export type AnalysisSummary = z.infer<typeof analysisSummarySchema>;
export type AnalysisDetail = z.infer<typeof analysisDetailSchema>;
