# FocusAgent — Task & Reminder Assistant

FocusAgent is a local-first, single-user task manager with smart quick-add parsing, browser notifications, and zero backend dependencies. Everything runs in your browser using IndexedDB-compatible storage (localStorage) so data never leaves your device.

## Features
- ✅ Full task CRUD with title, notes, due date/time, priority, completion state
- ⚡ Natural-language quick-add (`"tomorrow 9am file taxes high priority"`)
- 🔔 Browser Notification API reminders (tab must stay open)
- 🔎 Search and filter by status, due window, priority
- 💾 Import/export tasks as JSON backups
- 🎨 Responsive, accessible UI built with React, TypeScript, Vite, Tailwind CSS

## Getting Started

```bash
npm install
npm run dev
# open http://localhost:5173
```

### Production Build

```bash
npm run build
npm run preview
```

## Notifications
- Browser notifications require explicit permission; use the “Enable reminders” button.
- Reminders fire only while the app remains open (desktop or PWA-style pinned tab).
- To test quickly: set a task due time a minute in the future after granting permission.

## Import / Export
- Export copies current tasks to the clipboard and the JSON buffer.
- Import expects an array of tasks created by this app—paste JSON into the buffer and click **Import JSON**.
- Always keep backups private; they contain all task details and timestamps.

## Tech Stack
- React + TypeScript (Vite)
- Tailwind CSS + @tailwindcss/forms
- Local persistence via `localStorage`
- No backend services required; deployable to Vercel or any static host.
