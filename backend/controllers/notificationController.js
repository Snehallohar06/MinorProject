import Notification from '../models/Notification.js';
import { successResponse, errorResponse } from '../utils/responseFormatter.js';

/**
 * @desc    Get all notifications with filtering
 * @route   GET /api/notifications
 * @access  Private
 */
export const getNotifications = async (req, res, next) => {
  try {
    const { category, unreadOnly, studentId, busId } = req.query;
    const query = {};

    if (category && category !== 'ALL') {
      query.category = category.toLowerCase();
    }

    if (unreadOnly === 'true') {
      query.read = false;
    }

    if (studentId) {
      query.$or = [{ studentId }, { recipientRole: 'all' }];
    }

    if (busId) {
      query.busId = busId;
    }

    const notifications = await Notification.find(query).sort({ createdAt: -1 });
    const unreadCount = await Notification.countDocuments({ ...query, read: false });

    return successResponse(res, 200, 'Notifications retrieved successfully', {
      unreadCount,
      count: notifications.length,
      notifications
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Mark a single notification as read
 * @route   PATCH /api/notifications/:id/read
 * @access  Private
 */
export const markNotificationAsRead = async (req, res, next) => {
  try {
    const { id } = req.params;

    let notification = await Notification.findOne({ id });
    if (!notification && id.match(/^[0-9a-fA-F]{24}$/)) {
      notification = await Notification.findById(id);
    }

    if (!notification) {
      return errorResponse(res, 404, `Notification not found with ID: ${id}`);
    }

    notification.read = true;
    await notification.save();

    return successResponse(res, 200, 'Notification marked as read', {
      notification
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Mark all notifications as read
 * @route   PATCH /api/notifications/read-all
 * @access  Private
 */
export const markAllNotificationsAsRead = async (req, res, next) => {
  try {
    const { studentId } = req.query;
    const query = { read: false };

    if (studentId) {
      query.$or = [{ studentId }, { recipientRole: 'all' }];
    }

    const result = await Notification.updateMany(query, { $set: { read: true } });

    return successResponse(res, 200, 'All notifications marked as read', {
      modifiedCount: result.modifiedCount
    });
  } catch (error) {
    next(error);
  }
};



