const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);

// Tell Express to serve your static files (like index.html) from the "public" folder
app.use(express.static('public'));

io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);

    // Join a specific watch party room
    socket.on('join-room', (roomId) => {
        socket.join(roomId);
        // Tell others in the room that someone joined
        socket.to(roomId).emit('user-joined', socket.id);
    });

    // Relay WebRTC signaling data (Offers, Answers, ICE Candidates)
    socket.on('signal', (data) => {
        io.to(data.to).emit('signal', {
            from: socket.id,
            signal: data.signal
        });
    });

    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
    });
});

// Use Render's assigned port, or default to 3000 if running locally
const PORT = process.env.PORT || 3000;
http.listen(PORT, () => {
    console.log(`Signaling server running on port ${PORT}`);
});