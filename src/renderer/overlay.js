const canvas = document.getElementById('drawingCanvas');
const context = canvas.getContext('2d');
const overlayShell = document.querySelector('.overlay-shell');

const state = {
  tool: 'pen',
  color: '#33d17a',
  size: 6,
  background: 'transparent',
  isPassThrough: false,
  strokes: [],
  redoStack: [],
  activeStroke: null
};

const getPoint = (event) => {
  const rect = canvas.getBoundingClientRect();

  return {
    x: (event.clientX - rect.left) / rect.width,
    y: (event.clientY - rect.top) / rect.height
  };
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

  context.beginPath();

  if (stroke.tool === 'line' || stroke.tool === 'arrow') {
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
    const centerX = (first.x + last.x) / 2;
    const centerY = (first.y + last.y) / 2;
    const radiusX = Math.abs(last.x - first.x) / 2;
    const radiusY = Math.abs(last.y - first.y) / 2;
    context.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, Math.PI * 2);
    context.stroke();
  }
};

const render = () => {
  context.clearRect(0, 0, window.innerWidth, window.innerHeight);

  for (const stroke of state.strokes) {
    drawStroke(stroke);
  }

  drawStroke(state.activeStroke);
  context.globalAlpha = 1;
  context.globalCompositeOperation = 'source-over';
};

const publishState = () => {
  window.telestrator.updateOutputState({
    strokes: state.strokes,
    activeStroke: state.activeStroke,
    redoStack: state.redoStack,
    background: state.background
  });
};

const commitActiveStroke = () => {
  if (!state.activeStroke) {
    return;
  }

  state.strokes.push(state.activeStroke);
  state.redoStack = [];
  state.activeStroke = null;
  render();
  publishState();
};

const capturePointer = (event) => {
  try {
    canvas.setPointerCapture(event.pointerId);
  } catch {
    // Some Electron/Windows display transitions can make pointer capture fail.
    // Drawing should still start; capture only keeps later pointer events attached.
  }
};

const beginStroke = (event) => {
  if (state.isPassThrough) {
    return;
  }

  capturePointer(event);
  const point = getPoint(event);

  state.activeStroke = {
    id: crypto.randomUUID(),
    tool: state.tool,
    color: state.tool === 'eraser' ? '#000000' : state.color,
    size: state.tool === 'eraser' ? state.size * 2 : state.size,
    points: [point],
    createdAt: Date.now()
  };

  render();
  publishState();
};

const updateStroke = (event) => {
  if (!state.activeStroke || state.isPassThrough) {
    return;
  }

  const point = getPoint(event);

  if (['line', 'arrow', 'rectangle', 'ellipse'].includes(state.activeStroke.tool)) {
    state.activeStroke.points = [state.activeStroke.points[0], point];
  } else {
    state.activeStroke.points.push(point);
  }

  render();
  publishState();
};

const undo = () => {
  const stroke = state.strokes.pop();
  if (stroke) {
    state.redoStack.push(stroke);
  }
  render();
  publishState();
};

const redo = () => {
  const stroke = state.redoStack.pop();
  if (stroke) {
    state.strokes.push(stroke);
  }
  render();
  publishState();
};

const clear = () => {
  if (state.strokes.length > 0) {
    state.redoStack = [...state.strokes];
  }
  state.strokes = [];
  state.activeStroke = null;
  render();
  publishState();
};

canvas.addEventListener('pointerdown', beginStroke);
canvas.addEventListener('pointermove', updateStroke);
canvas.addEventListener('pointerup', commitActiveStroke);
canvas.addEventListener('pointercancel', commitActiveStroke);

window.telestrator.onOverlaySetToolState((toolState) => {
  state.tool = toolState.tool;
  state.color = toolState.color;
  state.size = toolState.size;
});

window.telestrator.onOverlayUndo(undo);
window.telestrator.onOverlayRedo(redo);
window.telestrator.onOverlayClear(clear);

window.telestrator.onOverlaySetDrawingState((drawingState) => {
  state.strokes = Array.isArray(drawingState?.strokes) ? drawingState.strokes : [];
  state.redoStack = Array.isArray(drawingState?.redoStack) ? drawingState.redoStack : [];
  state.activeStroke = drawingState?.activeStroke ?? null;
  render();
});

window.telestrator.onOverlaySetBackground((background) => {
  state.background = background;
  overlayShell.classList.toggle('has-whiteboard', background === 'whiteboard');
  overlayShell.classList.toggle('has-blackboard', background === 'blackboard');
});

window.telestrator.onOverlaySetPassThrough((shouldPassThrough) => {
  if (shouldPassThrough) {
    commitActiveStroke();
  }

  state.isPassThrough = shouldPassThrough;
  overlayShell.classList.toggle('is-pass-through', shouldPassThrough);
});

window.addEventListener('resize', resizeCanvas);
resizeCanvas();
window.telestrator.overlayReady();
