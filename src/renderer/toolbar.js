const modeLabel = document.getElementById('modeLabel');
const colorPicker = document.getElementById('colorPicker');
const sizeSlider = document.getElementById('sizeSlider');
const undoButton = document.getElementById('undoButton');
const redoButton = document.getElementById('redoButton');
const clearButton = document.getElementById('clearButton');
const whiteboardButton = document.getElementById('whiteboardButton');
const blackboardButton = document.getElementById('blackboardButton');
const passThroughButton = document.getElementById('passThroughButton');
const displaySelect = document.getElementById('displaySelect');
const keybindList = document.getElementById('keybindList');
const resetKeybindsButton = document.getElementById('resetKeybindsButton');
const minimizeButton = document.getElementById('minimizeButton');
const closeButton = document.getElementById('closeButton');
const outputUrl = document.getElementById('outputUrl');

const defaultKeybinds = {
  toggleDrawMode: 'Ctrl+Shift+D',
  undo: 'Ctrl+Z',
  redo: 'Ctrl+Y',
  clear: 'E',
  transparent: 'Esc',
  whiteboard: 'W',
  blackboard: 'K',
  copyScreenshot: 'Ctrl+C',
  paste: 'Ctrl+V',
  pen: 'P',
  highlighter: 'H',
  eraser: 'X',
  arrow: 'A',
  line: 'L',
  rectangle: 'R',
  ellipse: 'O',
  red: 'Shift+R',
  green: 'Shift+G',
  blue: 'Shift+B',
  yellow: 'Shift+Y'
};

const keybindLabels = {
  toggleDrawMode: 'Toggle Drawing',
  undo: 'Undo',
  redo: 'Redo',
  clear: 'Clear Drawings',
  transparent: 'Transparent Background',
  whiteboard: 'Whiteboard',
  blackboard: 'Blackboard',
  copyScreenshot: 'Copy Screenshot',
  paste: 'Paste',
  pen: 'Pen Tool',
  highlighter: 'Highlighter Tool',
  eraser: 'Eraser Tool',
  arrow: 'Arrow Tool',
  line: 'Line Tool',
  rectangle: 'Rectangle Tool',
  ellipse: 'Ellipse Tool',
  red: 'Red Color',
  green: 'Green Color',
  blue: 'Blue Color',
  yellow: 'Yellow Color'
};

const state = {
  tool: 'pen',
  color: colorPicker.value,
  size: Number(sizeSlider.value),
  isPassThrough: false,
  background: 'transparent',
  keybinds: { ...defaultKeybinds }
};

const normalizeKey = (event) => {
  const parts = [];

  if (event.ctrlKey) parts.push('Ctrl');
  if (event.altKey) parts.push('Alt');
  if (event.shiftKey) parts.push('Shift');
  if (event.metaKey) parts.push('Meta');

  const keyMap = {
    ' ': 'Space',
    Escape: 'Esc',
    ArrowUp: 'Up',
    ArrowDown: 'Down',
    ArrowLeft: 'Left',
    ArrowRight: 'Right'
  };
  const key = keyMap[event.key] ?? (event.key.length === 1 ? event.key.toUpperCase() : event.key);

  if (!['Control', 'Shift', 'Alt', 'Meta'].includes(event.key)) {
    parts.push(key);
  }

  return parts.join('+');
};

const publishToolState = () => {
  window.telestrator.setToolState({
    tool: state.tool,
    color: state.color,
    size: state.size
  });
};

const syncTargetState = () => {
  publishToolState();
  window.telestrator.setBackground(state.background);
  window.telestrator.setPassThrough(state.isPassThrough);
};

const setActiveTool = (toolName) => {
  state.tool = toolName;
  document.querySelectorAll('.tool').forEach((tool) => tool.classList.toggle('is-active', tool.dataset.tool === toolName));
  publishToolState();
};

const setColor = (color) => {
  state.color = color;
  colorPicker.value = color;
  publishToolState();
};

const setPassThrough = (shouldPassThrough) => {
  state.isPassThrough = shouldPassThrough;
  window.telestrator.setPassThrough(shouldPassThrough);
  modeLabel.textContent = shouldPassThrough ? 'Pass-through mode' : 'Draw mode';
  passThroughButton.textContent = shouldPassThrough ? 'Enable Drawing' : 'Pass Through';
};

const setBackground = (background) => {
  state.background = state.background === background ? 'transparent' : background;
  window.telestrator.setBackground(state.background);
  whiteboardButton.classList.toggle('is-active', state.background === 'whiteboard');
  blackboardButton.classList.toggle('is-active', state.background === 'blackboard');
};

const copyScreenshot = async () => {
  const supportsClipboard = Boolean(navigator.clipboard?.writeText);
  if (supportsClipboard) {
    await navigator.clipboard.writeText('Screenshot copy is reserved for the next capture implementation.');
  }
};

const paste = async () => {
  const supportsClipboard = Boolean(navigator.clipboard?.readText);
  if (supportsClipboard) {
    await navigator.clipboard.readText();
  }
};

const actions = {
  toggleDrawMode: () => setPassThrough(!state.isPassThrough),
  undo: () => window.telestrator.undo(),
  redo: () => window.telestrator.redo(),
  clear: () => window.telestrator.clear(),
  transparent: () => setBackground('transparent'),
  whiteboard: () => setBackground('whiteboard'),
  blackboard: () => setBackground('blackboard'),
  copyScreenshot,
  paste,
  pen: () => setActiveTool('pen'),
  highlighter: () => setActiveTool('highlighter'),
  eraser: () => setActiveTool('eraser'),
  arrow: () => setActiveTool('arrow'),
  line: () => setActiveTool('line'),
  rectangle: () => setActiveTool('rectangle'),
  ellipse: () => setActiveTool('ellipse'),
  red: () => setColor('#e01b24'),
  green: () => setColor('#33d17a'),
  blue: () => setColor('#3584e4'),
  yellow: () => setColor('#f6d32d')
};

const executeShortcut = (shortcut) => {
  const match = Object.entries(state.keybinds).find(([, keybind]) => keybind === shortcut);

  if (!match) {
    return false;
  }

  actions[match[0]]?.();
  return true;
};

const renderKeybinds = () => {
  keybindList.innerHTML = '';

  for (const [action, keybind] of Object.entries(state.keybinds)) {
    const row = document.createElement('div');
    row.className = 'keybind-row';

    const label = document.createElement('span');
    label.textContent = keybindLabels[action] ?? action;

    const button = document.createElement('button');
    button.textContent = keybind;
    button.type = 'button';
    button.addEventListener('click', () => {
      button.textContent = 'Press keys';

      const capture = (event) => {
        event.preventDefault();
        event.stopPropagation();
        state.keybinds[action] = normalizeKey(event);
        window.removeEventListener('keydown', capture, true);
        renderKeybinds();
      };

      window.addEventListener('keydown', capture, true);
    });

    row.append(label, button);
    keybindList.append(row);
  }
};

document.querySelectorAll('.tool').forEach((button) => {
  button.addEventListener('click', () => setActiveTool(button.dataset.tool));
});

colorPicker.addEventListener('input', () => {
  state.color = colorPicker.value;
  publishToolState();
});

sizeSlider.addEventListener('input', () => {
  state.size = Number(sizeSlider.value);
  publishToolState();
});

undoButton.addEventListener('click', () => actions.undo());
redoButton.addEventListener('click', () => actions.redo());
clearButton.addEventListener('click', () => actions.clear());
whiteboardButton.addEventListener('click', () => actions.whiteboard());
blackboardButton.addEventListener('click', () => actions.blackboard());
passThroughButton.addEventListener('click', () => actions.toggleDrawMode());
minimizeButton.addEventListener('click', () => window.telestrator.minimize());
closeButton.addEventListener('click', () => window.telestrator.close());

displaySelect.addEventListener('change', () => {
  window.telestrator.setDisplay(displaySelect.value);
  syncTargetState();
});

resetKeybindsButton.addEventListener('click', () => {
  state.keybinds = { ...defaultKeybinds };
  renderKeybinds();
});

window.addEventListener('keydown', (event) => {
  const shortcut = normalizeKey(event);
  if (executeShortcut(shortcut)) {
    event.preventDefault();
  }
});

window.telestrator.onToolbarToggleDrawMode(() => {
  actions.toggleDrawMode();
});

window.telestrator.onToolbarShortcut((shortcut) => {
  executeShortcut(shortcut);
});

window.telestrator.getOutputInfo().then((info) => {
  if (!info) {
    outputUrl.textContent = 'Output server unavailable';
    return;
  }

  outputUrl.textContent = info.outputUrl;
  outputUrl.href = info.outputUrl;
});

window.telestrator.listDisplays().then(({ displays, selectedDisplayId }) => {
  displaySelect.innerHTML = '';

  const allDisplaysOption = document.createElement('option');
  allDisplaysOption.value = 'all';
  allDisplaysOption.textContent = 'All displays';
  allDisplaysOption.selected = selectedDisplayId === 'all';
  displaySelect.append(allDisplaysOption);

  for (const display of displays) {
    const option = document.createElement('option');
    option.value = display.id;
    option.textContent = display.label;
    option.selected = display.id === selectedDisplayId;
    displaySelect.append(option);
  }
});

renderKeybinds();
publishToolState();
