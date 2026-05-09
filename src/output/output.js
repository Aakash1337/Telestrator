const canvas = document.getElementById('outputCanvas');
const context = canvas.getContext('2d');

let state = {
  strokes: [],
  activeStroke: null
};

const resizeCanvas = () => {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  context.setTransform(dpr, 0, 0, dpr, 0, 0);
  render();
};

const denormalize = (point) => ({
  x: point.x * window.innerWidth,
  y: point.y * window.innerHeight
});

const drawArrowHead = (from, to, size) => {
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  const length = Math.max(12, size * 3);

  context.beginPath();
  context.moveTo(to.x, to.y);
  context.lineTo(to.x - length * Math.cos(angle - Math.PI / 6), to.y - length * Math.sin(angle - Math.PI / 6));
  context.moveTo(to.x, to.y);
  context.lineTo(to.x - length * Math.cos(angle + Math.PI / 6), to.y - length * Math.sin(angle + Math.PI / 6));
  context.stroke();
};

const applyStrokeStyle = (stroke) => {
  context.lineWidth = stroke.size;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.strokeStyle = stroke.color;
  context.globalAlpha = stroke.tool === 'highlighter' ? 0.42 : 1;
  context.globalCompositeOperation = stroke.tool === 'eraser' ? 'destination-out' : 'source-over';
};

const drawStroke = (stroke) => {
  if (!stroke || stroke.points.length === 0) {
    return;
  }

  applyStrokeStyle(stroke);
  const first = denormalize(stroke.points[0]);
  const last = denormalize(stroke.points[stroke.points.length - 1]);

  if (['pen', 'highlighter', 'laser', 'eraser'].includes(stroke.tool)) {
    context.beginPath();
    context.moveTo(first.x, first.y);

    for (const point of stroke.points.slice(1)) {
      const next = denormalize(point);
      context.lineTo(next.x, next.y);
    }

    context.stroke();
    return;
  }

  if (stroke.tool === 'line' || stroke.tool === 'arrow') {
    context.beginPath();
    context.moveTo(first.x, first.y);
    context.lineTo(last.x, last.y);
    context.stroke();

    if (stroke.tool === 'arrow') {
      drawArrowHead(first, last, stroke.size);
    }
  }

  if (stroke.tool === 'rectangle') {
    context.strokeRect(first.x, first.y, last.x - first.x, last.y - first.y);
  }

  if (stroke.tool === 'ellipse') {
    context.beginPath();
    context.ellipse(
      (first.x + last.x) / 2,
      (first.y + last.y) / 2,
      Math.abs(last.x - first.x) / 2,
      Math.abs(last.y - first.y) / 2,
      0,
      0,
      Math.PI * 2
    );
    context.stroke();
  }
};

const render = () => {
  context.clearRect(0, 0, window.innerWidth, window.innerHeight);

  if (state.background === 'whiteboard') {
    context.fillStyle = '#f6f7f2';
    context.fillRect(0, 0, window.innerWidth, window.innerHeight);
  }

  if (state.background === 'blackboard') {
    context.fillStyle = '#111414';
    context.fillRect(0, 0, window.innerWidth, window.innerHeight);
  }

  for (const stroke of state.strokes) {
    drawStroke(stroke);
  }

  drawStroke(state.activeStroke);
  context.globalAlpha = 1;
  context.globalCompositeOperation = 'source-over';
};

const connect = () => {
  const socket = new WebSocket(`ws://${window.location.host}`);

  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);

    if (message.type === 'state') {
      state = message.payload;
      render();
    }
  });

  socket.addEventListener('close', () => {
    setTimeout(connect, 800);
  });
};

window.addEventListener('resize', resizeCanvas);
resizeCanvas();
connect();
