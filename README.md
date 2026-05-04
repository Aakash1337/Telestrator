# Telestrator

Product planning workspace for an all-in-one telestrator application.

The current plan is documented in [docs/product-plan.md](docs/product-plan.md).

## MVP App

This repository now includes an Electron-based MVP scaffold with:

- A transparent, frameless, always-on-top desktop overlay.
- Drawing over the actual screen with pen, highlighter, laser, eraser, line, arrow, rectangle, and ellipse tools.
- Undo, clear, color, and stroke-size controls.
- Whiteboard and transparent overlay modes.
- Local browser output for OBS-style transparent telestration mirroring.

## Hotkeys

- `Ctrl+Shift+D`: toggle draw mode and pass-through mode.
- `Ctrl+Shift+C`: clear drawings.
- `Ctrl+Shift+Z`: undo last drawing.
- `Ctrl+Shift+H`: hide/show the overlay window.

Pass-through mode lets clicks reach the apps underneath the overlay. Use `Ctrl+Shift+D` to return to drawing mode.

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
