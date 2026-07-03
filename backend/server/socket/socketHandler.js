const activeConnections = new Map();

export const handleSocket = (io) => {
  io.on('connection', (socket) => {

    socket.on('project:join', ({ projectId, user }) => {
      if (!projectId || !user) return;

      const oldConn = activeConnections.get(socket.id);
      if (oldConn && oldConn.projectId) {
        socket.leave(`project:${oldConn.projectId}`);
        socket.to(`project:${oldConn.projectId}`).emit('user:offline', {
          userId: user._id,
          projectId: oldConn.projectId
        });
      }

      socket.join(`project:${projectId}`);
      socket.join(`user:${user._id}`);

      activeConnections.set(socket.id, {
        socketId: socket.id,
        userId: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        projectId
      });

      const projectUsers = [];
      for (const [sid, conn] of activeConnections.entries()) {
        if (conn.projectId === projectId) {
          projectUsers.push({
            userId: conn.userId,
            name: conn.name,
            email: conn.email,
            avatar: conn.avatar,
            projectId: conn.projectId
          });
        }
      }

      socket.emit('project:presence_list', projectUsers);

      socket.to(`project:${projectId}`).emit('user:online', {
        userId: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        projectId
      });
    });

    socket.on('project:leave', ({ projectId, userId }) => {
      if (!projectId || !userId) return;
      socket.leave(`project:${projectId}`);
      
      const conn = activeConnections.get(socket.id);
      if (conn) {
        conn.projectId = null;
        activeConnections.set(socket.id, conn);
      }

      socket.to(`project:${projectId}`).emit('user:offline', {
        userId,
        projectId
      });
    });

    socket.on('disconnect', () => {
      const conn = activeConnections.get(socket.id);
      if (conn) {
        const { userId, projectId } = conn;
        activeConnections.delete(socket.id);

        if (projectId) {
          socket.to(`project:${projectId}`).emit('user:offline', {
            userId,
            projectId
          });
        }
      }
    });
  });
};
