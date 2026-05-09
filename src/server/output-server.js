const express = require('express');
const http = require('node:http');
const net = require('node:net');
const path = require('node:path');
const { WebSocketServer } = require('ws');

const DEFAULT_PORT = 3217;

const canUsePort = (port) =>
  new Promise((resolve, reject) => {
    const probe = net.createServer();

    probe.once('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        resolve(false);
        return;
      }

      reject(error);
    });

    probe.listen(port, '127.0.0.1', () => {
      probe.close(() => resolve(true));
    });
  });

const listen = (server, preferredPort) =>
  new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(preferredPort, '127.0.0.1', () => {
      server.off('error', reject);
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

  const preferredPort = (await canUsePort(DEFAULT_PORT)) ? DEFAULT_PORT : 0;
  const port = await listen(server, preferredPort);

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
