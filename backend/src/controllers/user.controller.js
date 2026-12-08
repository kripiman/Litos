const { UserPreference, CollectionItem, Specimen, sequelize } = require('../models');
const GuestQuotaService = require('../services/guest_quota.service');
const { ERROR_CODES } = require('../config/constants');
const { AppError } = require('../utils/app_error');
const { successResponse } = require('../utils/response_formatter');
const { serializeUser } = require('../utils/serializers');

const getProfile = async (req, res, next) => {
  try {
    const user = req.user;
    // Only rocks that are still part of the catalog count, like in the progress figures.
    const collectionCount = await CollectionItem.count({
      where: { user_id: user.id },
      include: [{ model: Specimen, as: 'specimen', required: true, attributes: [], where: { is_active: true } }]
    });

    return successResponse(res, {
      ...serializeUser(user),
      collection_count: collectionCount,
      guest_quota: user.is_anonymous ? await GuestQuotaService.usage(user.id) : null,
      createdAt: user.createdAt
    }, 'User profile retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Updates the personal details of the authenticated user. Only whitelisted fields
 * reach this handler (see `updateProfileSchema`): role, status and the like cannot
 * be changed from here.
 */
const updateProfile = async (req, res, next) => {
  try {
    const user = req.user;
    await user.update(req.body);

    return successResponse(res, serializeUser(user), 'User profile updated successfully');
  } catch (error) {
    // The user name and the phone are the unique values a profile can change; the database
    // settles who got it first and reports which column collided.
    if (error.name === 'SequelizeUniqueConstraintError') {
      const column = error.errors?.[0]?.path;
      if (column === 'phone') {
        return next(new AppError(409, 'Phone is already registered', ERROR_CODES.CONFLICT, { field: 'phone' }));
      }
      return next(new AppError(409, 'Username is already taken', ERROR_CODES.CONFLICT, { field: 'userName' }));
    }
    return next(error);
  }
};

const getPreferences = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const preferences = (await UserPreference.findByPk(userId)) || UserPreference.build({ user_id: userId });

    return successResponse(res, preferences, 'User preferences retrieved successfully');
  } catch (error) {
    next(error);
  }
};

const updatePreferences = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { language, theme, reduce_animations, push_notifications } = req.body;

    const preferences = await sequelize.transaction(async (transaction) => {
      const [record] = await UserPreference.findOrCreate({
        where: { user_id: userId },
        transaction
      });

      if (language !== undefined) record.language = language;
      if (theme !== undefined) record.theme = theme;
      if (reduce_animations !== undefined) record.reduce_animations = reduce_animations;
      if (push_notifications !== undefined) record.push_notifications = push_notifications;

      await record.save({ transaction });
      return record;
    });

    return successResponse(res, preferences, 'User preferences updated successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProfile,
  updateProfile,
  getPreferences,
  updatePreferences
};
