# Todo App with Claude AI

A browser-based todo list app with AI-powered task breakdown, built with vanilla HTML/CSS/JS and a Node.js backend.

## Features

- Add, complete, and delete todos
- Set priority levels (low / medium / high) with color coding
- Set deadlines with overdue detection
- **AI task breakdown** — click any todo to have Claude split it into 3-5 actionable steps
- Works without an API key (falls back to mock responses)

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. (Optional) Set your Claude API key

```bash
export ANTHROPIC_API_KEY=your_api_key_here
```

Without a key, the app still works using mock AI responses.

### 3. Start the server

```bash
node server.js
```

### 4. Open in browser

```
http://localhost:3000
```

## Tech Stack

- **Frontend**: HTML, CSS, JavaScript (no framework)
- **Backend**: Node.js (`http` module, no Express)
- **AI**: [Anthropic Claude API](https://www.anthropic.com) (`claude-opus-4-6`)

## Project Structure

```
todo-app/
├── index.html      # App layout
├── style.css       # Dark theme + priority colors
├── app.js          # UI logic + localStorage
└── server.js       # Backend + Claude API integration
```
