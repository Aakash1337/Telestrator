# Telestrator

Product planning workspace for an all-in-one telestrator application.

The current plan is documented in [docs/product-plan.md](docs/product-plan.md).

## MVP App

This repository now includes an Electron-based MVP scaffold with:

- A transparent, frameless, always-on-top desktop overlay.
- A separate floating toolbar that remains clickable when the overlay passes clicks through.
- The toolbar owns the taskbar entry and closes the whole app.
- Drawing over the actual screen with pen, highlighter, laser, eraser, line, arrow, rectangle, and ellipse tools.
- Undo, clear, color, and stroke-size controls.
- Transparent, whiteboard, and blackboard background modes.
- Main toolbar buttons for whiteboard and blackboard modes. Clicking the active mode returns to transparent.
- Settings for selecting a non-primary display or all displays when you want to telestrate outside the primary monitor.
- One overlay window per physical display. Each display keeps its own drawing state while hidden.
- Customizable keybinds in Settings.
- Local browser output for OBS-style transparent telestration mirroring.

## Hotkeys

- `Ctrl+Shift+D`: toggle draw mode and pass-through mode.
- `Ctrl+Shift+Z`: undo last drawing.
- `Ctrl+Z`: undo last drawing.
- `Ctrl+Y`: redo.
- `E`: clear drawings.
- `W`: whiteboard.
- `K`: blackboard.
- `Esc`: transparent background.
- `Ctrl+C`: reserved for screenshot copy.
- `Ctrl+V`: reserved for paste.
- `Ctrl+Shift+H`: hide/show the overlay window.

Pass-through mode uses true OS-level click-through on the full-screen drawing overlay, while the separate toolbar window remains clickable. Use the toolbar button or `Ctrl+Shift+D` to return to drawing mode. Drawing shortcuts are released while pass-through is active so apps underneath can receive keys such as `E`, `Ctrl+C`, and `Ctrl+V`.

Secondary monitor and all-display support is available in the toolbar's Settings section. The primary display remains the default. All Displays uses one overlay per monitor rather than stretching one overlay across the full desktop.

## Run

```powershell
npm.cmd install
npm.cmd start
```

The app displays the local OBS/browser output URL in the right panel.

## Verify

```powershell
npm.cmd test
```
