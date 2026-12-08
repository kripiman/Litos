const { Op } = require('sequelize');
const { uuidv4 } = require('../utils/uuid');
const { CollectionItem, sequelize } = require('../models');
const ExperienceService = require('./gamification/experience.service');

class CollectionService {
  /**
   * Registers a recognition of `specimenId` in the user's collection.
   *
   * The first recognition creates the entry (and fixes its discovery date, which is
   * never rewritten); every later one only increments the recognition counter, so a
   * specimen can never appear twice. Must run inside the transaction that stores the
   * analysis: the counter is bumped with an atomic SQL increment.
   *
   * @returns {Promise<object|null>} Summary of the discovery, or null when there is no specimen.
   */
  static async recordRecognition({ userId, specimenId, analysisId, transaction }) {
    if (!specimenId) {
      return null;
    }

    const [item, created] = await CollectionItem.findOrCreate({
      where: { user_id: userId, specimen_id: specimenId },
      defaults: {
        id: uuidv4(),
        analysis_id: analysisId,
        discovered_at: new Date(),
        occurrences_count: 1
      },
      transaction
    });

    if (created) {
      await ExperienceService.award(userId, ExperienceService.DISCOVERY_XP, { transaction });
    } else {
      await item.increment('occurrences_count', { by: 1, transaction });
      await item.reload({ transaction });
    }

    return {
      collection_item_id: item.id,
      specimen_id: specimenId,
      is_new_discovery: created,
      occurrences_count: item.occurrences_count,
      additional_recognitions: item.additional_recognitions,
      discovered_at: item.discovered_at
    };
  }

  /**
   * Moves a recognition from `fromSpecimenId` to `toSpecimenId` inside the caller's
   * transaction when refinement changes the winning specimen.
   *
   * @param {{ userId: string, fromSpecimenId: string | null, toSpecimenId: string, analysisId: string, transaction: import('sequelize').Transaction }} params
   * @returns {Promise<object|null>}
   */
  static async moveRecognition({ userId, fromSpecimenId, toSpecimenId, analysisId, transaction }) {
    if (!toSpecimenId || fromSpecimenId === toSpecimenId) {
      return null;
    }

    let previousRemoved = false;
    let previousOccurrencesCount = null;

    if (fromSpecimenId) {
      const fromItem = await CollectionItem.findOne({
        where: { user_id: userId, specimen_id: fromSpecimenId },
        transaction
      });

      if (fromItem) {
        if (fromItem.occurrences_count <= 1) {
          // The discovery never happened: its experience is taken back, so moving it
          // again cannot farm discovery XP.
          await fromItem.destroy({ transaction });
          await ExperienceService.award(userId, -ExperienceService.DISCOVERY_XP, { transaction });
          previousRemoved = true;
          previousOccurrencesCount = 0;
        } else {
          await CollectionItem.update(
            { occurrences_count: sequelize.literal('occurrences_count - 1') },
            { where: { id: fromItem.id, occurrences_count: { [Op.gt]: 1 } }, transaction }
          );
          await fromItem.reload({ transaction });
          previousOccurrencesCount = fromItem.occurrences_count;
        }
      }
    }

    const discovery = await CollectionService.recordRecognition({
      userId,
      specimenId: toSpecimenId,
      analysisId,
      transaction
    });

    return {
      from_specimen_id: fromSpecimenId || null,
      to_specimen_id: toSpecimenId,
      previous_removed: previousRemoved,
      previous_occurrences_count: previousOccurrencesCount,
      discovery
    };
  }
}

module.exports = CollectionService;
