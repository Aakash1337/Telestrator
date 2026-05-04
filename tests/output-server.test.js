const assert = require('node:assert/strict');
const test = require('node:test');
const WebSocket = require('ws');
const { createOutputServer } = require('../src/server/output-server');

const waitForMessage = (socket) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Timed out waiting for websocket message')), 2000);

    socket.once('message', (message) => {
      clearTimeout(timer);
      resolve(JSON.parse(message.toString()));
    });

    socket.once('error', (error) => {
      clearTimeout(timer);
      reject(error);
    });
  });

test('output server serves browser page and broadcasts drawing state', async (t) => {
  const server = await createOutputServer();
  t.after(() => server.close());

  const response = await fetch(server.info.outputUrl);
  assert.equal(response.status, 200);

  const html = await response.text();
  assert.match(html, /Telestrator Output/);

  const socket = new WebSocket(server.info.outputUrl.replace('http:', 'ws:'));
  await new Promise((resolve, reject) => {
    socket.once('open', resolve);
    socket.once('error', reject);
  });
  t.after(() => socket.close());

  const state = {
    strokes: [
      {
        id: 'test-stroke',
        tool: 'pen',
        color: '#33d17a',
        size: 6,
        points: [
          { x: 0.1, y: 0.1 },
          { x: 0.2, y: 0.2 }
        ]
      }
    ],
    activeStroke: null,
    background: 'transparent'
  };

  const messagePromise = waitForMessage(socket);
  server.broadcastState(state);

  const message = await messagePromise;
  assert.equal(message.type, 'state');
  assert.deepEqual(message.payload, state);
});

