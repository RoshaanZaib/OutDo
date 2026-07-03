import { useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';

export function useSocket(projectId, user) {
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const socketRef = useRef(null);

  useEffect(() => {
    if (!projectId || !user) return;

    // Use current origin to establish socket connection
    const socketInstance = io(window.location.origin);
    socketRef.current = socketInstance;
    setSocket(socketInstance);

    // Join room
    socketInstance.emit('project:join', { projectId, user });

    // Handle online lists
    socketInstance.on('project:presence_list', (users) => {
      setOnlineUsers(users);
    });

    socketInstance.on('user:online', (newUser) => {
      setOnlineUsers((prev) => {
        if (prev.some((u) => u.userId === newUser.userId)) return prev;
        return [...prev, newUser];
      });
    });

    socketInstance.on('user:offline', ({ userId }) => {
      setOnlineUsers((prev) => prev.filter((u) => u.userId !== userId));
    });

    return () => {
      if (socketInstance) {
        socketInstance.emit('project:leave', { projectId, userId: user._id });
        socketInstance.disconnect();
      }
    };
  }, [projectId, user?._id]);

  return { socket, onlineUsers };
}
