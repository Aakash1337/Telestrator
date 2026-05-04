const express = require('express');
const http = require('node:http');
const path = require('node:path');
const { WebSocketServer } = require('ws');

const DEFAULT_PORT = 3217;

const listen = (server, preferredPort) =>
  new Promise((resolve, reject) => {
    const handleError = (error) => {
      if (error.code === 'EADDRINUSE') {
        server.listen(0, '127.0.0.1');
        return;
      }

      reject(error);
    };

    server.once('error', handleError);
    server.listen(preferredPort, '127.0.0.1', () => {
      server.off('error', handleError);
      resolve(server.address().port);
    });
  });

const createOutputServer = async () => {
  const app = express();
  const server = http.createServer(app);
  const wss = new WebSocketServer({ server });
  let latestState = null;

  app.use(express.static(path.join(__dirname, '../output')));

  wss.on('connection', (socket) => {
    if (latestState) {
      socket.send(JSON.stringify({ type: 'state', payload: latestState }));
    }
  });

  const port = await listen(server, DEFAULT_PORT);

  return {
    info: {
      port,
      outputUrl: `http://127.0.0.1:${port}/`
    },
    broadcastState(state) {
      latestState = state;
      const message = JSON.stringify({ type: 'state', payload: state });

      for (const client of wss.clients) {
        if (client.readyState === client.OPEN) {
          client.send(message);
        }
      }
    },
    close() {
      wss.close();
      server.close();
    }
  };
};

module.exports = { createOutputServer };

