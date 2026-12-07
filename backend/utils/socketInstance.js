/**
 * Socket.IO singleton — avoids circular imports between server.js and controllers.
 * Usage:
 *   In server.js after creating io: setIO(io)
 *   In any controller/helper:       getIO()
 */

let _io = null;

export const setIO = (io) => {
  _io = io;
};

export const getIO = () => _io;
