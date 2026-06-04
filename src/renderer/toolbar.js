const COLOR_PALETTE = [
  '#22c55e', '#16a34a', '#15803d', '#0f5132',
  '#3b82f6', '#2563eb', '#1d4ed8', '#1e3a8a',
  '#ef4444', '#dc2626', '#b91c1c', '#7f1d1d',
  '#ec4899', '#db2777', '#be185d', '#831843',
  '#facc15', '#eab308', '#ca8a04', '#854d0e',
  '#f97316', '#ea580c', '#c2410c', '#7c2d12',
  '#ffffff', '#e5e7eb', '#9ca3af', '#374151',
  '#000000', '#111111', '#22d3ee', '#a855f7'
];

const defaultKeybinds = {
  toggleDrawMode: 'Ctrl+Shift+D',
  toggleFading: 'Ctrl+Shift+F',
  selectPen: 'Ctrl+Shift+3',
  selectShape: 'Ctrl+Shift+L',
  toggleWhiteboardPanel: 'Ctrl+Shift+W',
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
  toggleFading: 'Toggle Fading Ink',
  selectPen: 'Select Pen',
  selectShape: 'Select Shape',
  toggleWhiteboardPanel: 'Toggle Board',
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

const root = document.querySelector('.root');
const panel = document.getElementById('panel');
const toolbar = document.getElementById('toolbar');
const flyoutHost = document.getElementById('flyoutHost');
const tooltip = document.getElementById('tooltip');
const tooltipLabel = document.getElementById('tooltipLabel');
const tooltipHotkey = document.getElementById('tooltipHotkey');
const sizeDot = document.getElementById('sizeDot');
const currentColorSwatch = document.getElementById('currentColorSwatch');
const colorPicker = document.getElementById('colorPicker');
const colorGrid = document.getElementById('colorGrid');
const displaySelect = document.getElementById('displaySelect');
const keybindList = document.getElementById('keybindList');
const resetKeybindsButton = document.getElementById('resetKeybindsButton');
const minimizeButton = document.getElementById('minimizeButton');
const closeButton = document.getElementById('closeButton');
const outputUrl = document.getElementById('outputUrl');
const modeLabel = document.getElementById('modeLabel');

const state = {
  tool: 'pen',
  penTool: 'pen',
  shapeTool: 'line',
  color: '#22c55e',
  size: 6,
  isPassThrough: false,
  background: 'transparent',
  fading: false,
  keybinds: { ...defaultKeybinds }
};

let openFlyoutName = null;
let interactiveRegionFrame = null;

const getElementRect = (element) => {
  const rect = element.getBoundingClientRect();

  return {
    x: Math.floor(rect.left),
    y: Math.floor(rect.top),
    width: Math.ceil(rect.width),
    height: Math.ceil(rect.height)
  };
};

const publishInteractiveRegions = () => {
  if (!window.telestrator?.setInteractiveRegions || !panel) return;

  const regions = [getElementRect(panel)];

  document.querySelectorAll('.flyout.is-open').forEach((flyout) => {
    regions.push(getElementRect(flyout));
  });

  if (tooltip?.classList.contains('is-visible')) {
    regions.push(getElementRect(tooltip));
  }

  window.telestrator.setInteractiveRegions(regions);
};

const scheduleInteractiveRegionUpdate = () => {
  if (interactiveRegionFrame) {
    cancelAnimationFrame(interactiveRegionFrame);
  }

  interactiveRegionFrame = requestAnimationFrame(() => {
    interactiveRegionFrame = null;
    publishInteractiveRegions();
    setTimeout(publishInteractiveRegions, 80);
  });
};

/* ------------------------- IPC helpers ------------------------- */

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

/* ------------------------- Tool selection ------------------------- */

const setActiveTool = (toolName) => {
  state.tool = toolName;

  if (toolName === 'pen' || toolName === 'highlighter') {
    state.penTool = toolName;
  }

  if (['line', 'arrow', 'rectangle', 'ellipse'].includes(toolName)) {
    state.shapeTool = toolName;
  }

  refreshActiveStates();
  publishToolState();
};

const refreshActiveStates = () => {
  document.querySelectorAll('.tool-btn').forEach((button) => {
    const action = button.dataset.action;
    let isActive = false;

    switch (action) {
      case 'select-pen':
        isActive = state.tool === state.penTool;
        break;
      case 'select-shape':
        isActive = state.tool === state.shapeTool;
        break;
      case 'select-eraser':
        isActive = state.tool === 'eraser';
        break;
      case 'toggle-ink-visible':
        isActive = true;
        break;
      case 'toggle-pass-through':
        isActive = state.isPassThrough;
        break;
      case 'toggle-fading':
        isActive = state.fading;
        break;
      case 'toggle-whiteboard':
        isActive = state.background !== 'transparent';
        break;
      default:
        isActive = false;
    }

    button.classList.toggle('is-active', isActive);
  });

  document.querySelectorAll('#flyout-pen .flyout-btn').forEach((button) => {
    button.classList.toggle('is-active', button.dataset.pen === state.penTool);
  });

  document.querySelectorAll('#flyout-shape .flyout-btn').forEach((button) => {
    button.classList.toggle('is-active', button.dataset.shape === state.shapeTool);
  });

  document.querySelectorAll('#flyout-board .flyout-btn').forEach((button) => {
    button.classList.toggle('is-active', button.dataset.board === state.background);
  });

  document.querySelectorAll('#flyout-size .flyout-btn').forEach((button) => {
    button.classList.toggle('is-active', Number(button.dataset.size) === state.size);
  });

  if (sizeDot) {
    const visualDot = Math.max(6, Math.min(state.size, 20));
    sizeDot.style.width = `${visualDot}px`;
    sizeDot.style.height = `${visualDot}px`;
  }

  if (currentColorSwatch) {
    currentColorSwatch.style.background = state.color;
  }

  document.querySelectorAll('#colorGrid .color-swatch').forEach((swatch) => {
    swatch.classList.toggle('is-active', swatch.dataset.color?.toLowerCase() === state.color.toLowerCase());
  });
};

/* ------------------------- Color palette ------------------------- */

const buildColorGrid = () => {
  if (!colorGrid) return;

  colorGrid.innerHTML = '';
  for (const hex of COLOR_PALETTE) {
    const swatch = document.createElement('button');
    swatch.type = 'button';
    swatch.className = 'color-swatch';
    swatch.dataset.color = hex;
    swatch.style.background = hex;
    swatch.title = hex;
    swatch.addEventListener('click', () => {
      setColor(hex);
      closeAllFlyouts();
    });
    colorGrid.append(swatch);
  }
};

const setColor = (color) => {
  state.color = color;
  if (colorPicker) colorPicker.value = color;
  refreshActiveStates();
  publishToolState();
};

/* ------------------------- Background / size / fading ------------------------- */

const setBackground = (background) => {
  if (background === 'transparent') {
    state.background = 'transparent';
  } else {
    state.background = state.background === background ? 'transparent' : background;
  }
  window.telestrator.setBackground(state.background);
  refreshActiveStates();
};

const setSize = (size) => {
  state.size = Number(size);
  refreshActiveStates();
  publishToolState();
};

const setPassThrough = (shouldPassThrough) => {
  state.isPassThrough = shouldPassThrough;
  window.telestrator.setPassThrough(shouldPassThrough);
  if (modeLabel) {
    modeLabel.textContent = shouldPassThrough ? 'Cursor mode' : 'Draw mode';
  }
  refreshActiveStates();
};

const setFading = (enabled) => {
  state.fading = enabled;
  if (enabled) {
    setActiveTool('laser');
  } else if (state.tool === 'laser') {
    setActiveTool(state.penTool);
  }
  refreshActiveStates();
};

/* ------------------------- Flyouts ------------------------- */

const positionFlyout = (flyoutEl, anchorAction) => {
  const anchor = document.querySelector(`.tool-btn[data-action="${anchorAction}"]`);
  if (!anchor) return;

  const anchorRect = anchor.getBoundingClientRect();
  flyoutEl.style.top = '0px';

  const flyoutRect = flyoutEl.getBoundingClientRect();
  const isRightDocked = root?.classList.contains('is-right-docked');
  const left = isRightDocked
    ? Math.round(anchorRect.left - flyoutRect.width - 4)
    : Math.round(anchorRect.right + 4);
  flyoutEl.style.left = `${Math.max(4, left)}px`;

  const viewportHeight = window.innerHeight;
  let top = Math.round(anchorRect.top - 4);
  if (top + flyoutRect.height > viewportHeight - 4) {
    top = Math.max(4, viewportHeight - flyoutRect.height - 4);
  }
  flyoutEl.style.top = `${Math.max(4, top)}px`;
};

const openFlyout = (name) => {
  closeAllFlyouts({ keepName: name });

  const flyoutEl = document.querySelector(`.flyout[data-flyout-name="${name}"]`);
  if (!flyoutEl) return;

  const anchor = flyoutEl.dataset.anchor;
  flyoutEl.classList.add('is-open');
  positionFlyout(flyoutEl, anchor);
  openFlyoutName = name;
  window.telestrator.setExpanded(true);
  scheduleInteractiveRegionUpdate();
};

const closeAllFlyouts = ({ keepName = null } = {}) => {
  document.querySelectorAll('.flyout.is-open').forEach((flyout) => {
    if (flyout.dataset.flyoutName === keepName) return;
    flyout.classList.remove('is-open');
  });

  if (!keepName) {
    openFlyoutName = null;
    window.telestrator.setExpanded(false);
    scheduleInteractiveRegionUpdate();
  }
};

const toggleFlyout = (name) => {
  if (openFlyoutName === name) {
    closeAllFlyouts();
    return;
  }
  openFlyout(name);
};

/* ------------------------- Tooltip ------------------------- */

let tooltipTimer = null;
let tooltipExpanded = false;

const showTooltip = (target) => {
  const label = target.dataset.tip;
  if (!label) return;

  tooltipLabel.textContent = label;
  tooltipHotkey.textContent = target.dataset.hotkey ? `(${target.dataset.hotkey})` : '';

  if (!openFlyoutName) {
    window.telestrator.setExpanded(true);
    tooltipExpanded = true;
  }

  tooltip.classList.add('is-visible');
  const rect = target.getBoundingClientRect();
  const tipRect = tooltip.getBoundingClientRect();
  const isRightDocked = root?.classList.contains('is-right-docked');
  const left = isRightDocked
    ? Math.round(rect.left - tipRect.width - 6)
    : Math.round(rect.right + 6);
  const top = Math.round(rect.top + rect.height / 2 - tipRect.height / 2);
  tooltip.style.left = `${Math.max(4, left)}px`;
  tooltip.style.top = `${Math.max(2, top)}px`;
  scheduleInteractiveRegionUpdate();
};

const hideTooltip = () => {
  tooltip.classList.remove('is-visible');
  if (tooltipExpanded && !openFlyoutName) {
    window.telestrator.setExpanded(false);
  }
  tooltipExpanded = false;
  scheduleInteractiveRegionUpdate();
};

const attachTooltipHandlers = (root) => {
  root.querySelectorAll('[data-tip]').forEach((element) => {
    element.addEventListener('mouseenter', () => {
      clearTimeout(tooltipTimer);
      tooltipTimer = setTimeout(() => showTooltip(element), 350);
    });
    element.addEventListener('mouseleave', () => {
      clearTimeout(tooltipTimer);
      hideTooltip();
    });
    element.addEventListener('mousedown', () => {
      clearTimeout(tooltipTimer);
      hideTooltip();
    });
  });
};

/* ------------------------- Action handlers ------------------------- */

const screenshotPlaceholder = async () => {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText('Screenshot copy is reserved for the next capture implementation.');
  }
};

const paste = async () => {
  if (navigator.clipboard?.readText) {
    await navigator.clipboard.readText();
  }
};

const actions = {
  toggleDrawMode: () => setPassThrough(!state.isPassThrough),
  toggleFading: () => setFading(!state.fading),
  selectPen: () => setActiveTool(state.penTool),
  selectShape: () => setActiveTool(state.shapeTool),
  toggleWhiteboardPanel: () => setBackground(state.background === 'transparent' ? 'whiteboard' : 'transparent'),
  undo: () => window.telestrator.undo(),
  redo: () => window.telestrator.redo(),
  clear: () => window.telestrator.clear(),
  transparent: () => setBackground('transparent'),
  whiteboard: () => setBackground('whiteboard'),
  blackboard: () => setBackground('blackboard'),
  copyScreenshot: screenshotPlaceholder,
  paste,
  pen: () => setActiveTool('pen'),
  highlighter: () => setActiveTool('highlighter'),
  eraser: () => setActiveTool('eraser'),
  arrow: () => setActiveTool('arrow'),
  line: () => setActiveTool('line'),
  rectangle: () => setActiveTool('rectangle'),
  ellipse: () => setActiveTool('ellipse'),
  red: () => setColor('#ef4444'),
  green: () => setColor('#22c55e'),
  blue: () => setColor('#3b82f6'),
  yellow: () => setColor('#facc15')
};

const executeShortcut = (shortcut) => {
  const match = Object.entries(state.keybinds).find(([, keybind]) => keybind === shortcut);
  if (!match) return false;
  actions[match[0]]?.();
  return true;
};

/* ------------------------- Toolbar button wiring ------------------------- */

const handleToolbarClick = (event) => {
  const button = event.target.closest('.tool-btn, .flyout-btn');
  if (!button) return;

  const action = button.dataset.action;
  switch (action) {
    case 'toggle-ink-visible':
      break;
    case 'toggle-pass-through':
      setPassThrough(!state.isPassThrough);
      break;
    case 'toggle-fading':
      setFading(!state.fading);
      toggleFlyout('fading');
      break;
    case 'select-pen':
      setActiveTool(state.penTool);
      toggleFlyout('pen');
      break;
    case 'set-pen-tool':
      setActiveTool(button.dataset.pen);
      closeAllFlyouts();
      break;
    case 'select-shape':
      setActiveTool(state.shapeTool);
      toggleFlyout('shape');
      break;
    case 'set-shape':
      setActiveTool(button.dataset.shape);
      closeAllFlyouts();
      break;
    case 'select-eraser':
      setActiveTool('eraser');
      break;
    case 'select-size':
      toggleFlyout('size');
      break;
    case 'set-size':
      setSize(button.dataset.size);
      closeAllFlyouts();
      break;
    case 'undo':
      window.telestrator.undo();
      break;
    case 'clear':
      window.telestrator.clear();
      break;
    case 'toggle-whiteboard':
      toggleFlyout('board');
      break;
    case 'set-board':
      setBackground(button.dataset.board);
      closeAllFlyouts();
      break;
    case 'screenshot':
      screenshotPlaceholder();
      break;
    case 'open-menu':
      toggleFlyout('menu');
      break;
    case 'open-color':
      toggleFlyout('color');
      break;
    case 'set-fade':
      setFading(true);
      closeAllFlyouts();
      break;
    default:
      break;
  }
};

/* ------------------------- Keybind UI (drawer) ------------------------- */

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

const renderKeybinds = () => {
  if (!keybindList) return;
  keybindList.innerHTML = '';

  for (const [action, keybind] of Object.entries(state.keybinds)) {
    const row = document.createElement('div');
    row.className = 'keybind-row';

    const label = document.createElement('span');
    label.textContent = keybindLabels[action] ?? action;

    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = keybind;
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

/* ------------------------- Wire up ------------------------- */

document.addEventListener('click', (event) => {
  const inside = event.target.closest('.tool-btn, .flyout-btn, .flyout, .logo, .window-actions, .color-swatch, .custom-color, select, button');
  if (!inside) {
    closeAllFlyouts();
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && openFlyoutName) {
    closeAllFlyouts();
    event.preventDefault();
    return;
  }

  const shortcut = normalizeKey(event);
  if (executeShortcut(shortcut)) {
    event.preventDefault();
  }
});

toolbar.addEventListener('click', handleToolbarClick);
flyoutHost.addEventListener('click', handleToolbarClick);

if (colorPicker) {
  colorPicker.addEventListener('input', () => setColor(colorPicker.value));
}

if (resetKeybindsButton) {
  resetKeybindsButton.addEventListener('click', () => {
    state.keybinds = { ...defaultKeybinds };
    renderKeybinds();
  });
}

if (minimizeButton) {
  minimizeButton.addEventListener('click', () => window.telestrator.minimize());
}

if (closeButton) {
  closeButton.addEventListener('click', () => window.telestrator.close());
}

if (displaySelect) {
  displaySelect.addEventListener('change', () => {
    window.telestrator.setDisplay(displaySelect.value);
    syncTargetState();
  });
}

const appLogo = document.getElementById('appLogo');
if (appLogo) {
  appLogo.addEventListener('dblclick', () => {
    panel.classList.toggle('show-window-actions');
  });
}

window.telestrator.onToolbarToggleDrawMode(() => actions.toggleDrawMode());
window.telestrator.onToolbarShortcut((shortcut) => executeShortcut(shortcut));
window.telestrator.onToolbarDockSide((side) => {
  root?.classList.toggle('is-right-docked', side === 'right');
  if (openFlyoutName) {
    const flyoutEl = document.querySelector(`.flyout[data-flyout-name="${openFlyoutName}"]`);
    if (flyoutEl) positionFlyout(flyoutEl, flyoutEl.dataset.anchor);
  }
  scheduleInteractiveRegionUpdate();
});

window.telestrator.getOutputInfo().then((info) => {
  if (!outputUrl) return;
  if (!info) {
    outputUrl.textContent = 'Output server unavailable';
    return;
  }
  outputUrl.textContent = info.outputUrl;
  outputUrl.href = info.outputUrl;
});

window.telestrator.listDisplays().then(({ displays, selectedDisplayId }) => {
  if (!displaySelect) return;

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

window.addEventListener('resize', scheduleInteractiveRegionUpdate);

buildColorGrid();
attachTooltipHandlers(document);
renderKeybinds();
refreshActiveStates();
publishToolState();
scheduleInteractiveRegionUpdate();
