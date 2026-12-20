const chatSocket = (io) => {
  io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    // Join Chat Room
    socket.on("join_room", (roomId) => {
      socket.join(roomId);

      console.log(`User joined room: ${roomId}`);
    });

    // Send Message
    socket.on("send_message", (data) => {
      const { roomId, senderId, message } = data || {};

      if (!roomId || !senderId || !message?.trim()) {
        return;
      }

      const chatMessage = {
        roomId,
        senderId,
        message: message.trim(),
        createdAt: new Date()
      };

      io.to(roomId).emit("receive_message", chatMessage);
    });

    // Leave Chat Room
    socket.on("leave_room", (roomId) => {
      socket.leave(roomId);

      console.log(`User left room: ${roomId}`);
    });

    // User Disconnect
    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);
    });
  });
};

export default chatSocket;