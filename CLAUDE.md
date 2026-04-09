# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project: Todo App with Claude AI

A browser-based todo list app with a Node.js backend that integrates the Claude API for AI task breakdown.

## Running the App

Start the backend server (must stay running):
```bash
cd "C:/Users/aiseon/Desktop/学习/claude code/todo-app"
node server.js
```

Then open http://localhost:3000 in the browser. The server also serves the static frontend files.

## Architecture

**Frontend** (pure HTML/CSS/JS, no framework):
- `index.html` — layout and structure
- `style.css` — dark theme, priority color system
- `app.js` — all UI logic, localStorage persistence, fetch calls to backend

**Backend** (`server.js`):
- Raw Node.js `http` module, no Express
- `POST /api/breakdown` — calls Claude API or returns mock data if no API key
- Also serves static files (index.html, style.css, app.js)

## Claude API Integration

- Uses `@anthropic-ai/sdk` (CommonJS, `require`)
- API key read from `process.env.ANTHROPIC_API_KEY`
- Falls back to `mockClaudeResponse()` if key is missing — app stays fully functional without a real key
- Model: `claude-opus-4-6`

## Key Conventions

- Todos stored in `localStorage` as JSON array
- Each todo: `{ id, text, done, priority, deadline }`
- Priority levels: `low` / `medium` / `high` — drive CSS color classes `priority-low/medium/high`
- Deadline display logic lives in `deadlineText()` in app.js
- Sorting: high priority first, completed items last
