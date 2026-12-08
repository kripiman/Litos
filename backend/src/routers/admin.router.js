const { Router } = require('express');
const admin = require('../controllers/admin.controller');
const achievements = require('../controllers/achievement.controller');
const { requireAuth, authorize } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const {
  listUsersQuery,
  changeRoleSchema,
  changeStatusSchema,
  statsQuery,
  historyQuery,
  adminFeedbackQuery
} = require('../validations/admin.validation');
const { createAchievementSchema, updateAchievementSchema } = require('../validations/achievement.validation');
const { uuidIdParams, slugIdParams } = require('../validations/common.validation');
const { USER_ROLES } = require('../config/constants');

const router = Router();

// Every administrative operation requires a valid session *and* the admin role.
router.use(requireAuth, authorize(USER_ROLES.ADMIN));

// Users
router.get('/users', validate(listUsersQuery, 'query'), admin.listUsers);
router.get('/users/:id', validate(uuidIdParams, 'params'), admin.getUser);
router.get('/users/:id/collection', validate(uuidIdParams, 'params'), admin.getUserCollection);
router.get('/users/:id/achievements', validate(uuidIdParams, 'params'), admin.getUserAchievements);
router.patch('/users/:id/role', validate(uuidIdParams, 'params'), validate(changeRoleSchema), admin.changeUserRole);
router.patch('/users/:id/status', validate(uuidIdParams, 'params'), validate(changeStatusSchema), admin.changeUserStatus);

// Supervision
router.get('/stats', validate(statsQuery, 'query'), admin.getStats);
router.get('/history', validate(historyQuery, 'query'), admin.getHistory);
router.get('/feedback', validate(adminFeedbackQuery, 'query'), admin.listFeedback);

// Achievements (DELETE deactivates: unlock history is preserved)
router.get('/achievements', achievements.adminListAchievements);
router.post('/achievements', validate(createAchievementSchema), achievements.adminCreateAchievement);
router.get('/achievements/:id', validate(slugIdParams, 'params'), achievements.adminGetAchievement);
router.put('/achievements/:id', validate(slugIdParams, 'params'), validate(updateAchievementSchema), achievements.adminUpdateAchievement);
router.patch('/achievements/:id', validate(slugIdParams, 'params'), validate(updateAchievementSchema), achievements.adminUpdateAchievement);
router.delete('/achievements/:id', validate(slugIdParams, 'params'), achievements.adminDeactivateAchievement);

module.exports = router;
