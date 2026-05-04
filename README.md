# Telestrator

Product planning workspace for an all-in-one telestrator application.

The current plan is documented in [docs/product-plan.md](docs/product-plan.md).

## MVP App

This repository now includes an Electron-based MVP scaffold with:

- Drawing canvas with pen, highlighter, laser, eraser, line, arrow, rectangle, and ellipse tools.
- Undo, clear, color, and stroke-size controls.
- Whiteboard and blackboard stage modes.
- Local browser output for OBS-style transparent telestration mirroring.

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
