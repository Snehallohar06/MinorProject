/**
 * notificationHelper.js
 * Creates a Notification document in MongoDB for every parent linked to the
 * student, and emits the notification over Socket.IO to that parent's private
 * room (user_<parentId>).
 *
 * Called from boardingController.js after a successful boarding/departure save.
 */

import Notification from '../models/Notification.js';
import User from '../models/User.js';
import { getIO } from './socketInstance.js';

/**
 * @param {Object} opts
 * @param {Object} opts.student   - Mongoose Student document
 * @param {string} opts.eventType - 'Boarding' | 'Departure' | 'Arrival'
 * @param {string} opts.busId
 * @param {string} opts.routeNumber
 * @param {string} opts.stopName
 * @param {string} opts.tripId
 */
export const emitTransportNotification = async ({
  student,
  eventType,
  busId = '',
  routeNumber = '',
  stopName = '',
  tripId = ''
}) => {
  try {
    // 1. Find all parent User accounts linked to this student
    const parents = await User.find({
      role: 'parent',
      $or: [
        { wardStudentId: student.id },
        { wardStudentIds: student.id }
      ]
    }).select('_id name');

    if (!parents || parents.length === 0) return; // no linked parents — skip silently

    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const dateStr = now.toISOString().split('T')[0];

    const categoryMap = { Boarding: 'boarding', Departure: 'departure', Arrival: 'arrival' };
    const typeMap    = { Boarding: 'success',   Departure: 'info',      Arrival: 'success' };
    const msgMap = {
      Boarding:  `${student.name} has boarded Bus ${busId || 'N/A'} at ${stopName || 'pickup stop'}.`,
      Departure: `${student.name} has departed from ${stopName || 'campus'} on Bus ${busId || 'N/A'}.`,
      Arrival:   `${student.name} has arrived at the university campus on Bus ${busId || 'N/A'}.`
    };

    const io = getIO();

    for (const parent of parents) {
      const parentIdStr = parent._id.toString();

      // 2. Idempotency: skip if an identical notification exists within the last 60 s
      const existing = await Notification.findOne({
        studentId: student.id,
        category: categoryMap[eventType] || 'system',
        recipientUserId: parentIdStr,
        date: dateStr,
        createdAt: { $gte: new Date(Date.now() - 60_000) }
      });
      if (existing) continue;

      // 3. Persist notification
      const notifId = `NOTIF-${Date.now()}-${parentIdStr.slice(-6)}`;
      const notif = await Notification.create({
        id: notifId,
        title: `Student ${eventType}`,
        description: msgMap[eventType] || `Transport event for ${student.name}`,
        category: categoryMap[eventType] || 'system',
        type: typeMap[eventType] || 'info',
        time: 'Just now',
        date: dateStr,
        timestamp: timeStr,
        read: false,
        studentId: student.id,
        studentName: student.name,
        busId,
        routeNumber,
        recipientRole: 'parent',
        recipientUserId: parentIdStr,
        tripId
      });

      // 4. Real-time delivery to the parent's private Socket.IO room
      if (io) {
        io.to(`user_${parentIdStr}`).emit('transport_notification', {
          notification: notif,
          studentId: student.id,
          eventType
        });
      }
    }
  } catch (err) {
    // Non-fatal — log but do not crash the boarding/departure response
    console.error('[NotificationHelper] Failed to emit transport notification:', err.message);
  }
};
