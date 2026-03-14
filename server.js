const WebSocket = require('ws');

const wss = new WebSocket.Server({ port: 8080 });

// Data simpan di memori (in-memory)
let todos = [
    { id: 1, task: 'Belajar WebSocket', completed: false },
    { id: 2, task: 'Membuat CRUD Realtime', completed: true }
];

console.log('Server WebSocket berjalan di ws://localhost:8080');

wss.on('connection', (ws) => {
    console.log('Klien terhubung');

    // Kirim data awal saat koneksi baru dibuka
    ws.send(JSON.stringify({ type: 'INIT', data: todos }));

    ws.on('message', (message) => {
        const { type, payload } = JSON.parse(message);

        switch (type) {
            case 'ADD':
                const newTodo = { id: Date.now(), task: payload, completed: false };
                todos.push(newTodo);
                broadcast({ type: 'ADDED', data: newTodo });
                break;
            case 'TOGGLE':
                todos = todos.map(t => t.id === payload ? { ...t, completed: !t.completed } : t);
                broadcast({ type: 'UPDATED', data: todos });
                break;
            case 'DELETE':
                todos = todos.filter(t => t.id !== payload);
                broadcast({ type: 'DELETED', data: payload });
                break;
        }
    });

    ws.on('close', () => console.log('Klien terputus'));
});

// Fungsi untuk mengirim data ke semua klien yang terhubung
function broadcast(data) {
    wss.clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify(data));
        }
    });
}
