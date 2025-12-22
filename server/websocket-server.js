const WebSocket = require('ws');
const wss = new WebSocket.Server({ port: 8080 });

wss.on('connection', function connection(ws) {
    ws.on('message', function incoming(message) {
            // Echo the message to all clients
            wss.clients.forEach(function each(client) {
    
            if (client.readyState === WebSocket.OPEN) {
                client.send(message);
            }
        });
    });
    ws.send(JSON.stringify({ content: 'Welcome to the demo chat!', timestamp: new Date().toISOString() }));
});

console.log('WebSocket server running on ws://localhost:8080');