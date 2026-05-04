const canvas = document.getElementById('drawingCanvas');
const context = canvas.getContext('2d');
const overlayShell = document.querySelector('.overlay-shell');
const modeLabel = document.getElementById('modeLabel');
const colorPicker = document.getElementById('colorPicker');
const sizeSlider = document.getElementById('sizeSlider');
const undoButton = document.getElementById('undoButton');
const clearButton = document.getElementById('clearButton');
const whiteboardButton = document.getElementById('whiteboardButton');
const transparentButton = document.getElementById('transparentButton');
const passThroughButton = document.getElementById('passThroughButton');
const minimizeButton = document.getElementById('minimizeButton');
const closeButton = document.getElementById('closeButton');
const outputUrl = document.getElementById('outputUrl');

const state = {
  tool: 'pen',
  color: colorPicker.value,
  size: Number(sizeSlider.value),
  background: 'transparent',
  isPassThrough: false,
  strokes: [],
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
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  context.setTransform(dpr, 0, 0, dpr, 0, 0);
  render();
};

const denormalize = (point) => ({
  x: point.x * canvas.clientWidth,
  y: point.y * canvas.clientHeight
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
  if (stroke.points.length === 0) {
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
  context.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);

  for (const stroke of state.strokes) {
    drawStroke(stroke);
  }

  if (state.activeStroke) {
    drawStroke(state.activeStroke);
  }

  context.globalAlpha = 1;
  context.globalCompositeOperation = 'source-over';
};

const publishState = () => {
  window.telestrator.updateOutputState({
    strokes: state.strokes,
    activeStroke: state.activeStroke,
    background: state.background
  });
};

const setPassThrough = (shouldPassThrough) => {
  state.isPassThrough = shouldPassThrough;
  window.telestrator.setPassThrough(shouldPassThrough);
  modeLabel.textContent = shouldPassThrough ? 'Pass-through mode' : 'Draw mode';
  passThroughButton.textContent = shouldPassThrough ? 'Enable Drawing' : 'Pass Through';
};

const commitActiveStroke = () => {
  if (!state.activeStroke) {
    return;
  }

  state.strokes.push(state.activeStroke);
  state.activeStroke = null;
  render();
  publishState();
};

const beginStroke = (event) => {
  canvas.setPointerCapture(event.pointerId);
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
  if (!state.activeStroke) {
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
  state.strokes.pop();
  render();
  publishState();
};

const clear = () => {
  state.strokes = [];
  state.activeStroke = null;
  render();
  publishState();
};

document.querySelectorAll('.tool').forEach((button) => {
  button.addEventListener('click', () => {
    state.tool = button.dataset.tool;
    document.querySelectorAll('.tool').forEach((tool) => tool.classList.toggle('is-active', tool === button));
  });
});

colorPicker.addEventListener('input', () => {
  state.color = colorPicker.value;
});

sizeSlider.addEventListener('input', () => {
  state.size = Number(sizeSlider.value);
});

canvas.addEventListener('pointerdown', beginStroke);
canvas.addEventListener('pointermove', updateStroke);
canvas.addEventListener('pointerup', commitActiveStroke);
canvas.addEventListener('pointercancel', commitActiveStroke);

undoButton.addEventListener('click', undo);
clearButton.addEventListener('click', clear);

whiteboardButton.addEventListener('click', () => {
  state.background = 'whiteboard';
  overlayShell.classList.add('has-whiteboard');
  publishState();
});

transparentButton.addEventListener('click', () => {
  state.background = 'transparent';
  overlayShell.classList.remove('has-whiteboard');
  publishState();
});

passThroughButton.addEventListener('click', () => {
  setPassThrough(!state.isPassThrough);
});

minimizeButton.addEventListener('click', () => {
  window.telestrator.minimize();
});

closeButton.addEventListener('click', () => {
  window.telestrator.close();
});

window.telestrator.onClearShortcut(clear);
window.telestrator.onUndoShortcut(undo);
window.telestrator.onToggleDrawModeShortcut(() => {
  setPassThrough(!state.isPassThrough);
});

window.telestrator.getOutputInfo().then((info) => {
  if (!info) {
    outputUrl.textContent = 'Output server unavailable';
    return;
  }

  outputUrl.textContent = info.outputUrl;
  outputUrl.href = info.outputUrl;
});

window.addEventListener('resize', resizeCanvas);
resizeCanvas();
publishState();
setPassThrough(false);
