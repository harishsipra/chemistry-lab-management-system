const Message = require('../models/Message');
const ClassroomSession = require('../models/ClassroomSession');

const initSocketIO = (io) => {
  io.on('connection', (socket) => {
    // Join a specific classroom session room
    socket.on('join_classroom', async ({ sessionCode, user }) => {
      if (!sessionCode) return;
      const room = `session_${sessionCode.toUpperCase()}`;
      for (const existingRoom of socket.rooms) {
        if (existingRoom.startsWith('session_') && existingRoom !== room) {
          socket.leave(existingRoom);
        }
      }
      socket.join(room);

      // Broadcast user presence in room
      io.to(room).emit('user_joined', {
        user,
        message: `${user?.name || 'A participant'} joined the live laboratory session.`
      });
    });

    // Handle new chat message in classroom
    socket.on('send_message', async ({ sessionCode, senderId, senderName, senderRole, message, type }) => {
      try {
        const cleanMessage = typeof message === 'string' ? message.trim() : '';
        if (!sessionCode || !cleanMessage) return;
        if (!senderId) {
          socket.emit('message_error', { message: 'Missing sender identity. Please refresh and sign in again.' });
          return;
        }
        const room = `session_${sessionCode.toUpperCase()}`;

        const session = await ClassroomSession.findOne({ sessionCode: sessionCode.toUpperCase() });
        if (session) {
          const newMsg = await Message.create({
            sessionId: session._id,
            senderId,
            senderName: senderName || 'Lab Participant',
            senderRole: senderRole || 'student',
            message: cleanMessage,
            type: type || 'chat'
          });

          // Broadcast to everyone in the room
          io.to(room).emit('new_message', newMsg);
        }
      } catch (err) {
        console.error('Socket message error:', err.message);
        socket.emit('message_error', { message: 'Failed to send classroom message.' });
      }
    });

    // Teacher sends announcement
    socket.on('send_announcement', ({ sessionCode, announcement }) => {
      if (!sessionCode) return;
      const room = `session_${sessionCode.toUpperCase()}`;
      io.to(room).emit('new_announcement', {
        text: announcement,
        timestamp: new Date()
      });
    });

    // Virtual lab interaction sync (optional peer collaboration mode)
    socket.on('lab_step_completed', ({ sessionCode, stepNumber, experimentTitle, studentName }) => {
      if (!sessionCode) return;
      const room = `session_${sessionCode.toUpperCase()}`;
      io.to(room).emit('student_progress_ping', {
        stepNumber,
        experimentTitle,
        studentName,
        timestamp: new Date()
      });
    });

    socket.on('disconnect', () => {
      // client disconnected
    });
  });
};

module.exports = initSocketIO;
