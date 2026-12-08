const { uuidv4 } = require('../utils/uuid');
const PipelineService = require('../services/analysis/pipeline.service');
const AchievementService = require('../services/gamification/achievement.service');
const CollectionService = require('../services/collection.service');
const RefinementService = require('../services/analysis/refinement.service');
const { Analysis, AnalysisCandidate, AnalysisRefinement, Specimen, sequelize } = require('../models');
const env = require('../config/env');
const { successResponse } = require('../utils/response_formatter');
const { AppError } = require('../utils/app_error');
const { ERROR_CODES, USER_ROLES, ACHIEVEMENT_TRIGGERS, REFINEMENT_STATUS } = require('../config/constants');
const { buildPagination, toPageWindow } = require('../utils/pagination');
const { sendStoredImage } = require('../utils/uploads');

/**
 * Recognitions are private to their owner; administrators may review them.
 */
const assertCanView = (analysis, id, user) => {
  if (!analysis) {
    throw new AppError(404, `Analysis with ID '${id}' not found`, ERROR_CODES.NOT_FOUND);
  }
  if (analysis.user_id !== user.id && user.role !== USER_ROLES.ADMIN) {
    throw new AppError(403, 'You do not have access to this analysis', ERROR_CODES.FORBIDDEN);
  }
};

const analyzeImage = async (req, res, next) => {
  try {
    if (!req.file) {
      throw new AppError(400, 'Image file is required under field "image"', ERROR_CODES.VALIDATION_ERROR);
    }

    // A rejected request (for instance a 422 non-specimen image) has its file removed
    // by the error handler.
    const result = await PipelineService.processImage({
      userId: req.user.id,
      filePath: req.file.path,
      mimeType: req.file.mimetype,
      originalFilename: req.file.originalname || req.file.filename,
      storedFilename: req.file.filename,
      simulateFlag: req.query.simulate_non_specimen || req.body.simulate_non_specimen
    });

    return successResponse(res, result, 'Image analyzed successfully', 200);
  } catch (error) {
    next(error);
  }
};

/**
 * Recognition history of the authenticated user (registered or guest session).
 */
const listMyAnalyses = async (req, res, next) => {
  try {
    const window = toPageWindow(req.validatedQuery);

    const { count, rows } = await Analysis.findAndCountAll({
      where: { user_id: req.user.id },
      attributes: { exclude: ['raw_ai_response', 'extracted_features'] },
      include: [{
        model: Specimen,
        as: 'primary_specimen',
        attributes: ['id', 'name_es', 'name_en', 'category', 'thumbnail_url']
      }],
      order: [['createdAt', 'DESC']],
      limit: window.limit,
      offset: window.offset
    });

    return successResponse(res, {
      analyses: rows,
      pagination: buildPagination(window, count)
    }, 'Recognition history retrieved successfully');
  } catch (error) {
    next(error);
  }
};

const getAnalysisById = async (req, res, next) => {
  try {
    const { id } = req.params;
    // The answer of the recognition providers is kept for the record but is not part of
    // the response, like in the history.
    const analysis = await Analysis.findByPk(id, {
      attributes: { exclude: ['raw_ai_response'] },
      include: [
        {
          model: AnalysisCandidate,
          as: 'candidates',
          include: [{ model: Specimen, as: 'specimen' }]
        },
        {
          model: Specimen,
          as: 'primary_specimen'
        },
        {
          model: AnalysisRefinement,
          as: 'refinements'
        }
      ]
    });

    assertCanView(analysis, id, req.user);

    return successResponse(res, analysis, 'Analysis details retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Sends the photo of a recognition. Photos are not served as public files: the client
 * asks for them with its Bearer token like for any other call, and only the owner and
 * administrators get them.
 */
const getAnalysisImage = async (req, res, next) => {
  try {
    const { id } = req.params;
    const analysis = await Analysis.findByPk(id, { attributes: ['id', 'user_id', 'image_file'] });
    assertCanView(analysis, id, req.user);

    await sendStoredImage(res, env.UPLOAD_DIR, analysis.image_file);
  } catch (error) {
    next(error);
  }
};

const answerPairKey = (entry) => JSON.stringify([entry.question_type, entry.user_answer]);

const hasSameAnswerSet = (storedRows, incomingAnswers) => {
  if (storedRows.length !== incomingAnswers.length) {
    return false;
  }
  const stored = new Set(storedRows.map(answerPairKey));
  return incomingAnswers.every((answer) => stored.has(answerPairKey(answer)));
};

const refineAnalysis = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { answers } = req.body;

    const { updatedCandidates, unlockedAchievements, collectionChange } = await sequelize.transaction(async (transaction) => {
      const analysis = await Analysis.findByPk(id, {
        include: [{
          model: AnalysisCandidate,
          as: 'candidates',
          include: [{ model: Specimen, as: 'specimen' }]
        }],
        transaction
      });

      if (!analysis) {
        throw new AppError(404, `Analysis with ID '${id}' not found`, ERROR_CODES.NOT_FOUND);
      }

      // Only the person who made the recognition can refine it: doing so changes
      // its scores and counts towards their achievements.
      if (analysis.user_id !== req.user.id) {
        throw new AppError(403, 'You do not have access to this analysis', ERROR_CODES.FORBIDDEN);
      }

      if (analysis.refinement_status === REFINEMENT_STATUS.REFINED) {
        const storedRefinements = await AnalysisRefinement.findAll({
          where: { analysis_id: id },
          transaction
        });

        if (!hasSameAnswerSet(storedRefinements, answers)) {
          throw new AppError(
            409,
            'Analysis was already refined with different answers',
            ERROR_CODES.ALREADY_REFINED
          );
        }

        const existingCandidates = await AnalysisCandidate.findAll({
          where: { analysis_id: id },
          order: [['rank', 'ASC']],
          include: [{ model: Specimen, as: 'specimen' }],
          transaction
        });

        return {
          updatedCandidates: existingCandidates,
          unlockedAchievements: [],
          collectionChange: null
        };
      }

      const orderedCandidates = [...analysis.candidates].sort((a, b) => a.rank - b.rank);
      const selected = orderedCandidates.find((candidate) => candidate.is_selected) || orderedCandidates[0];
      for (const ans of answers) {
        const effect = selected && selected.specimen ? RefinementService.scoreAnswer(selected.specimen, ans) : null;
        await AnalysisRefinement.create({
          id: uuidv4(),
          analysis_id: id,
          question_type: ans.question_type,
          user_answer: ans.user_answer,
          confidence_delta: effect ? effect.delta : 0
        }, { transaction });
      }

      for (const cand of orderedCandidates) {
        if (!cand.specimen) {
          continue;
        }
        RefinementService.applyAnswers(cand, cand.specimen, answers);
      }

      // A specimen that was removed or hidden from the catalog cannot become the answer.
      const eligible = (cand) => Boolean(cand.specimen && cand.specimen.is_active);
      orderedCandidates.sort((a, b) => (eligible(b) - eligible(a))
        || (b.confidence_score - a.confidence_score)
        || (a.rank - b.rank));

      for (let index = 0; index < orderedCandidates.length; index += 1) {
        const cand = orderedCandidates[index];
        cand.rank = index + 1;
        cand.is_selected = index === 0 && eligible(cand);
        await cand.save({ transaction });
      }

      const previousSpecimenId = analysis.primary_specimen_id;
      const winner = orderedCandidates.find((cand) => cand.is_selected) || null;
      if (winner) {
        analysis.primary_specimen_id = winner.specimen_id;
        analysis.ai_confidence = winner.confidence_score;
      }
      analysis.refinement_status = REFINEMENT_STATUS.REFINED;
      await analysis.save({ transaction });

      let moveResult = null;
      if (winner && winner.specimen_id !== previousSpecimenId) {
        moveResult = await CollectionService.moveRecognition({
          userId: req.user.id,
          fromSpecimenId: previousSpecimenId,
          toSpecimenId: winner.specimen_id,
          analysisId: id,
          transaction
        });
      }

      const unlocked = await AchievementService.evaluate(req.user.id, ACHIEVEMENT_TRIGGERS.REFINEMENT, { transaction });
      if (moveResult) {
        // The collection changed: discovery achievements may now be reached.
        unlocked.push(...await AchievementService.evaluate(req.user.id, ACHIEVEMENT_TRIGGERS.ANALYSIS, { transaction }));
      }

      const candidates = await AnalysisCandidate.findAll({
        where: { analysis_id: id },
        order: [['rank', 'ASC']],
        include: [{ model: Specimen, as: 'specimen' }],
        transaction
      });

      return {
        updatedCandidates: candidates,
        unlockedAchievements: unlocked,
        collectionChange: moveResult
      };
    });

    return successResponse(res, {
      analysis_id: id,
      refinement_status: REFINEMENT_STATUS.REFINED,
      updated_candidates: updatedCandidates,
      unlocked_achievements: unlockedAchievements,
      collection_change: collectionChange
    }, 'Analysis refined successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  analyzeImage,
  listMyAnalyses,
  getAnalysisById,
  getAnalysisImage,
  refineAnalysis
};
