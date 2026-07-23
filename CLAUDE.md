# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Spectralis Landing is the landing page for **Spectralis**, a company that performs audio signal analysis of various kinds. It is deployed on **Render**.

## Structure

A single-page static site, no build step and no dependencies:

- `index.html` — all page content and sections (hero, capabilities, how-it-works, demos/projects, CTA, footer).
- `styles.css` — all styling. Design tokens (colors, radius, spacing) live in the `:root` block; the palette is a sober dark theme with teal/sky/violet accents.
- `script.js` — the animated hero waveform (canvas) plus the footer year. Vanilla JS, no libraries; respects `prefers-reduced-motion` and pauses when off-screen.
- `render.yaml` — Render static-site config (no build command, publishes repo root).

## Working on it

- Preview locally with any static server, e.g. `python3 -m http.server` then open http://localhost:8000. There is no build/lint/test tooling.
- **Demo links:** the project cards in `index.html` (`<a ... data-project>`) have placeholder `href="#"`. Replace them with the real Render project URLs.
- Keep it **fully static** — no backend, no framework, no bundler — so Render can serve it directly.

## Deployment

Served on Render as a static site from the repo root (`staticPublishPath: .`), per `render.yaml`.
