# All-In-One Telestrator Application Product Plan

Last updated: 2026-05-04

## 1. Purpose

Build a single, cohesive telestrator application that combines the speed and simplicity of Epic Pen with the deeper workflows found in paid sports, coaching, and broadcast tools.

The product should not feel like a collection of disconnected utilities. It should feel like one drawing and annotation system that can work over the desktop, imported video, live video, browser output, and production software.

## 2. Product Thesis

The market has many partial solutions:

- Screen annotation tools are fast but usually stop at drawing over the desktop.
- Sports video tools support review workflows but are often expensive, fragmented, or not useful for live production.
- Broadcast tools are powerful but priced and packaged for professional control rooms.
- OBS workflows are flexible but require several plugins, browser sources, capture tricks, or manual setup.

The opportunity is to build a unified telestrator that starts with an Epic Pen-like experience, then expands into video review, live production, remote tablet control, sports-specific tools, and export workflows.

Core thesis:

> One canvas, many sources, many outputs.

## 3. Reference Products

### Epic Pen

Epic Pen is the strongest usability reference for the core drawing experience. It provides a lightweight screen overlay, pen/highlighter tools, hotkeys, pressure sensitivity, multitouch, screenshots, shapes, text, and whiteboard features in Pro.

What to learn from it:

- Fast activation matters.
- The toolbar must stay simple.
- Hotkeys must be first-class.
- Drawing should work over any app.
- The user should not have to think about capture, layers, or routing.

Limitations to improve on:

- It is proprietary.
- Pro features are subscription-based.
- Screen sharing and OBS capture can miss the overlay unless the user captures the full screen.
- It does not manage video clips, replay, tagging, exports, tracking, or production outputs.

### FingerWorks Telestrator

Useful reference for iPad/touch interaction, live video, clips, stills, NDI workflows, recording, export, and broadcast-style deployment.

What to learn from it:

- Tablet input is a natural telestration surface.
- Live input and output formats matter.
- Coaches and broadcasters both want fast setup and reliable output.

### vMix Telestrator

Useful reference for browser-controlled live telestration. vMix 28 introduced a telestrator input that lets users draw over live video from a browser on the local network.

What to learn from it:

- A browser controller is powerful because any tablet or laptop can become the drawing surface.
- Low-latency preview is critical.
- Production software should receive telestration as a clean input/source.

### Chyron PAINT

Useful reference for high-end replay, illustrated analysis, calibration, tracking, branding automation, and broadcast workflows.

What to learn from it:

- Fast replay workflows are a major differentiator.
- Calibration and tracking turn simple drawings into professional graphics.
- Team branding, sponsor cursors, and visual style presets matter in production.

### Viz Libero, Coach Paint, Metrica Sports

Useful references for sports-specific telestration, pitch/court calibration, player tracking, multi-angle analysis, animated annotations, 3D or perspective graphics, and coaching workflows.

What to learn from them:

- Coaches need more than drawing: clips, timestamps, export, sharing, and teaching workflows.
- Dynamic annotations that follow play movement create professional-looking analysis.
- The product can start without AI tracking but should be designed to add it later.

## 4. Target Users

### Primary Users

- Streamers and creators who want polished live annotation without OBS setup pain.
- Coaches and analysts who want to review footage, mark up clips, and export feedback.
- Educators and presenters who like Epic Pen but want more reliable recording and output.

### Secondary Users

- Small sports programs and universities that cannot justify broadcast-grade systems.
- Local broadcasters and livestream producers using OBS, vMix, NDI, or browser-based workflows.
- Esports analysts who need fast replay and tactical breakdowns.

## 5. Product Principles

1. Instant drawing first.
   The user should be able to press a hotkey and draw immediately.

2. One drawing engine everywhere.
   Desktop overlay, video review, live source output, and remote tablet mode should use the same tools and visual model.

3. Capture-safe by design.
   OBS, Zoom, Teams, browser sources, and recording outputs should receive the ink reliably without workarounds.

4. Progressive complexity.
   Basic drawing should be simple. Advanced sports, production, and tracking tools should be discoverable but not visually noisy.

5. Local-first where possible.
   The app should run without cloud dependency for basic overlay, video import, live output, and export.

6. Workflow presets over configuration sprawl.
   Users should choose modes such as Present, Stream, Coach, Review, or Broadcast instead of hand-wiring sources every time.

## 6. Product Modes

### Overlay Mode

Epic Pen-style drawing over the desktop.

Use cases:

- Presentations
- Screen recordings
- Teaching
- Product demos
- Live commentary

Required capabilities:

- Always-on-top transparent overlay
- Click-through when inactive
- Global hotkeys
- Multi-monitor support
- Pen, highlighter, eraser, laser, shapes, text, spotlight, magnifier
- Whiteboard and blackboard modes
- Screenshot and quick export

### Video Review Mode

Import and analyze video files.

Use cases:

- Coaching feedback
- Gameplay review
- Match analysis
- Training breakdowns
- Clip creation

Required capabilities:

- Import common video formats
- Play, pause, frame step, slow motion
- Loop regions
- Timestamped annotations
- Timeline markers and comments
- Export annotated stills
- Export annotated clips as MP4
- Optional voiceover recording

### Live Production Mode

Send telestration into tools like OBS, vMix, browser scenes, or NDI pipelines.

Use cases:

- Livestreams
- Live sports analysis
- Broadcast-style shows
- Remote production

Required capabilities:

- Transparent output window
- Browser source output at localhost
- Alpha/transparent overlay output
- Clean program output recording
- Stream Deck and keyboard shortcut mapping
- Scene/source presets
- Low-latency preview

### Remote Control Mode

Use a tablet, phone, or second computer as the drawing surface.

Use cases:

- iPad drawing while OBS runs on a PC
- Analyst drawing from a tablet
- Presenter drawing from a touchscreen
- Remote booth/talent workflow

Required capabilities:

- Local network pairing
- Browser-based controller
- Low-latency preview
- Touch and stylus support
- Tool, color, and preset sync
- Optional QR-code connection flow

### Sports Analysis Mode

Sports-specific overlays, templates, and animated annotations.

Use cases:

- Soccer/football tactical analysis
- Basketball spacing
- Hockey lanes
- Baseball/softball instruction
- Esports strategy breakdowns

Required capabilities:

- Team color presets
- Player markers
- Arrows and run paths
- Zones and shaded areas
- Formation tools
- Yard/line tools
- Offside/spacing lines
- Branded cursors/logos
- Sport-specific templates
- Manual object tracking
- Later: automatic tracking and calibration

## 7. MVP Scope

The MVP should be a desktop app that proves the unified workflow:

> Epic Pen, but built for creators, coaches, and production software.

### MVP Must-Haves

- Windows desktop app
- Always-on-top transparent overlay
- Pen, highlighter, eraser, laser/fading ink
- Line, arrow, rectangle, ellipse, text
- Spotlight and magnifier
- Whiteboard and blackboard modes
- Global hotkeys
- Undo, redo, clear
- Multi-monitor support
- Screenshot export
- Transparent output window for OBS capture
- Local browser source output for OBS
- Video import
- Play, pause, frame step
- Draw on paused video
- Export annotated still image
- Export annotated video clip

### MVP Nice-to-Haves

- Touch/stylus pressure sensitivity
- Stream Deck profile
- Local tablet controller
- Loop region
- Voiceover recording
- Saved annotation presets
- Basic team colors

### Out of MVP

- AI player tracking
- Full NDI support
- Multi-angle analysis
- Cloud sharing
- Collaboration
- 3D graphics
- Native OBS plugin
- Mobile native app

## 8. Roadmap

### Phase 1: Foundation

Goal: Make the best Epic Pen-style overlay for creators and presenters.

Deliverables:

- Transparent overlay architecture
- Drawing engine
- Toolbar
- Hotkeys
- Core tools
- Whiteboard modes
- Screenshot/export
- Settings and presets

Success criteria:

- User can install, press one hotkey, draw, clear, and continue working.
- Ink can be captured reliably in screen recording and production workflows.

### Phase 2: Capture-Safe Production Output

Goal: Make OBS/vMix-style production easy and reliable.

Deliverables:

- Transparent output window
- Browser source output
- Local web server
- Output routing presets
- Stream Deck/hotkey API
- Program monitor preview

Success criteria:

- OBS can capture ink without full-screen capture workarounds.
- A user can add a browser source and receive transparent telestration output.

### Phase 3: Video Review Workspace

Goal: Support coaching and analysis for imported footage.

Deliverables:

- Video import and playback
- Frame stepping and slow motion
- Timeline markers
- Timestamped annotations
- Clip region selection
- Annotated image export
- Annotated MP4 export

Success criteria:

- A coach can import a clip, pause, draw, export, and send it without another tool.

### Phase 4: Remote Tablet Controller

Goal: Let tablets and second devices become drawing surfaces.

Deliverables:

- Browser controller
- QR pairing
- Low-latency preview
- Tool sync
- Touch/stylus drawing
- Remote clear/undo/tool selection

Success criteria:

- A user can run the app on a PC and telestrate from an iPad or Android tablet.

### Phase 5: Sports Toolkit

Goal: Add sports-specific features that paid analysis tools provide.

Deliverables:

- Sport templates
- Team palettes
- Player markers
- Tactical zones
- Run paths
- Yard/offside/spacing tools
- Manual tracking
- Branded cursors and logos

Success criteria:

- A sports analyst can create polished clips without manually building graphics from generic shapes.

### Phase 6: Advanced/Broadcast Toolkit

Goal: Move toward professional production workflows.

Deliverables:

- NDI or equivalent live input/output, subject to licensing
- Replay controls
- Multi-angle clips
- AI-assisted calibration
- AI-assisted player/ball tracking
- Perspective graphics
- Style packages
- Sponsor/team branding automation

Success criteria:

- The app becomes viable for small broadcast teams, universities, esports shows, and advanced clubs.

## 9. System Architecture

### Recommended Initial Stack

Option A: Electron first

- Best for rapid iteration.
- Strong for desktop overlays, canvas rendering, local web server, browser controller, and OBS browser output.
- Easier to share drawing UI between desktop and remote controller.

Option B: Tauri/Rust first

- Smaller app footprint and stronger native performance.
- More native work for overlays, capture, and media handling.
- Better long-term if the product becomes performance-heavy.

Recommendation:

Start with Electron for speed and product validation. Move video export, tracking, and performance-sensitive tasks into native modules or companion services as needed.

### Major Components

1. Drawing Engine
   - Canvas/WebGL-based rendering
   - Tool model
   - Stroke model
   - Annotation timeline model
   - Undo/redo history

2. Overlay Shell
   - Always-on-top transparent window
   - Click-through inactive state
   - Multi-monitor bounds
   - Global shortcut integration

3. Output Server
   - Localhost web server
   - Browser source route
   - Remote controller route
   - WebSocket state sync
   - Transparent output rendering

4. Video Engine
   - Local file import
   - Playback
   - Frame stepping
   - Clip region selection
   - Export pipeline via FFmpeg

5. Preset System
   - Tool presets
   - Sports templates
   - Team colors
   - Visual style packages
   - Hotkey profiles

6. Integration Layer
   - OBS browser source
   - Transparent window capture
   - Stream Deck or companion API
   - Future NDI/SRT/SDI support

## 10. Data Model

### Project

Represents a saved workspace.

Fields:

- id
- name
- created_at
- updated_at
- mode
- media_sources
- annotations
- markers
- presets

### Media Source

Represents imported or live video/screen input.

Fields:

- id
- type: screen, video_file, browser, live_input
- uri
- duration
- resolution
- frame_rate
- audio_tracks

### Annotation

Represents one drawable object.

Fields:

- id
- tool_type
- points
- style
- timestamp_start
- timestamp_end
- fade_behavior
- tracking_binding
- metadata

### Marker

Represents a timeline note or segment.

Fields:

- id
- timestamp
- label
- description
- tags
- linked_annotations

### Preset

Represents saved user/team/sport configuration.

Fields:

- id
- name
- type: tool, team, sport, output, hotkey
- config

## 11. User Experience Requirements

### Toolbar

The toolbar should be compact and icon-first.

Required controls:

- Draw
- Highlighter
- Laser
- Eraser
- Arrow
- Line
- Rectangle
- Ellipse
- Text
- Spotlight
- Magnifier
- Clear
- Undo
- Redo
- Mode switcher

Guidelines:

- Hotkeys shown in tooltips.
- Recent tools should be one click away.
- Toolbar should auto-hide or collapse.
- User should be able to pin it to any screen edge.
- Advanced controls should live in panels, not in the main toolbar.

### Modes

Mode switching should feel like changing workspace intent, not changing apps.

Suggested modes:

- Present
- Stream
- Review
- Coach
- Broadcast

Each mode changes defaults:

- Present: overlay and hotkeys
- Stream: transparent output and OBS presets
- Review: video timeline and export
- Coach: sports tools and markers
- Broadcast: live source, remote control, branding

### Export

Minimum export options:

- Screenshot with annotations
- Transparent PNG of annotations
- Annotated MP4 clip
- Project file

Future export options:

- Annotation timeline JSON
- EDL/XML marker export
- GIF/WebM
- Cloud share link

## 12. Business Positioning

### Positioning Statement

An all-in-one telestrator for creators, coaches, educators, and live producers who need fast screen annotation, video review, and production-ready output in one application.

### Differentiation

Against Epic Pen:

- More reliable capture/output.
- Built-in video review and export.
- Remote tablet mode.
- Sports and production workflows.

Against OBS plugins:

- Cleaner setup.
- Works outside OBS.
- Unified video review and production output.

Against sports analysis tools:

- Simpler and cheaper entry point.
- Better live overlay/presentation workflow.
- Creator and educator use cases included.

Against broadcast tools:

- Lower cost.
- Desktop-first and self-serve.
- Good enough for small teams before needing control-room-grade hardware.

## 13. Pricing Hypothesis

Pricing should preserve broad accessibility while funding advanced development.

Possible model:

- Free: basic overlay drawing, screenshots, simple tools.
- Pro: video review, export, advanced shapes, custom presets, remote tablet control.
- Studio: production outputs, OBS/vMix workflows, branding, team presets, Stream Deck/API.
- Sports/Broadcast add-ons: tracking, calibration, NDI, multi-angle, AI features.

Avoid forcing basic presenters into expensive sports/broadcast features.

## 14. Risks

### Technical Risks

- Transparent overlays behave differently across Windows, macOS, and Linux.
- OBS/window capture compatibility is fragile.
- Low-latency remote preview may be difficult without careful encoding choices.
- Video export with annotations can become CPU-heavy.
- Touch and pressure support differs by OS and hardware.

### Product Risks

- Too many modes could make the app feel complicated.
- Sports analysis users may expect AI tracking early.
- Broadcast users may require I/O standards before considering adoption.
- If basic drawing is not excellent, advanced features will not matter.

### Business Risks

- Competing against mature paid tools in sports/broadcast requires focus.
- Free/open-source screen annotation tools create price pressure.
- Professional users may expect support and reliability beyond early-stage capacity.

## 15. Open Decisions

1. Should the first platform be Windows-only or cross-platform from day one?
2. Should the app be open source, open core, or proprietary?
3. Should video review be part of MVP or Phase 2?
4. Should remote tablet control be part of MVP or a fast follow?
5. Which production output is the first priority: transparent window, browser source, or OBS plugin?
6. Should sports templates focus first on one sport or support generic templates?
7. What level of offline/local-first support is required for the first release?

## 16. Recommended Next Steps

1. Build a clickable UI prototype for the overlay toolbar and mode switcher.
2. Prototype transparent overlay drawing on Windows.
3. Prototype OBS-safe browser source output.
4. Prototype video import and annotated still export.
5. Validate with three user workflows:
   - Presenter drawing over slides.
   - Coach annotating a paused clip and exporting.
   - Streamer drawing into OBS without capture tricks.
6. Decide initial stack based on prototype results.
7. Define MVP issue backlog.

## 17. Source References

- Epic Pen: https://epicpen.com/features
- Epic Pen FAQ: https://epicpen.com/faq
- Epic Pen Pro: https://epicpen.com/pro
- FingerWorks Telestrator: https://telestrator.com/
- vMix 28 Telestrator: https://www.vmix.com/news/2025/1/28/22/draw-attention-to-your-productions-with-vmix-28.aspx
- Chyron PAINT: https://help.chyron.com/hc/en-us/articles/23871598734996-01-Introduction
- Viz Libero: https://routing.vizrt.com/products/viz-libero/
- Coach Paint: https://www.coachpaint.com/
- Metrica Sports pricing: https://www.metrica-sports.com/plans/

