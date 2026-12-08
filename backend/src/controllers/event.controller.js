const { uuidv4 } = require('../utils/uuid');
const { UserEvent } = require('../models');
const { successResponse } = require('../utils/response_formatter');

const logEvent = async (req, res, next) => {
  try {
    const userId = req.user ? req.user.id : null;
    const { event_type, payload } = req.body;

    const event = await UserEvent.create({
      id: uuidv4(),
      user_id: userId,
      event_type,
      payload: payload || null,
      ip_address: req.ip || null,
      user_agent: req.headers['user-agent'] || null
    });

    return successResponse(res, { event_id: event.id }, 'Activity event logged successfully', 201);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  logEvent
};
