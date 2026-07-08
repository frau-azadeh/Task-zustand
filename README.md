# 🚀 Advanced Kanban Task Management Platform

A professional-grade, high-performance Kanban task management system featuring smooth drag-and-drop interactions, advanced filtering, and real-time analytics.

## ✨ Features

- 📋 **Kanban Board**: Intuitive workflow with **To Do**, **In Progress**, and **Done** columns.
- 🖱️ **Seamless Drag & Drop**: Fluid card movement powered by `@dnd-kit`.
- 🎯 **Priority Management**: Visual color-coding for different priority levels (Low / Medium / High / Urgent).
- 🏷️ **Custom Tags**: Organize tasks with customizable labels and colors.
- 📅 **Smart Deadlines**: Intelligent date display (Today / Tomorrow / Overdue).
- ✅ **In-Card Checklists**: Track sub-tasks with integrated progress bars within each card.
- 🔍 **Advanced Filtering**: Powerful search and filtering by priority, tags, due date, and text.
- 💾 **Auto-Save**: Persistent data storage using `localStorage`.
- 📊 **Real-time Analytics**: Instant dashboard showing completed tasks, in-progress tasks, delays, and overall progress percentage.
- 🎨 **Fluid Animations**: Polished UI transitions for all interactions to ensure a premium user experience.

## 🛠️ Tech Stack

| Technology       | Version | Purpose            |
| ---------------- | ------- | ------------------ |
| **React**        | 18      | UI Framework       |
| **TypeScript**   | 5       | Type Safety        |
| **Zustand**      | 4       | State Management   |
| **@dnd-kit**     | 6/8     | Drag & Drop Engine |
| **Tailwind CSS** | 3       | Styling & Layout   |
| **Vite**         | 5       | Build Tool         |
| **date-fns**     | 3       | Date Manipulation  |

## 🚀 Getting Started

### Prerequisites

Ensure you have [Node.js](https://nodejs.org/) installed.

### Installation & Development

```bash
# Install dependencies
npm install

# Start the development server
npm run dev

# Build for production
npm run build

# Preview the production build
npm run preview
```

## 📁 Project Structure

```text
src/
├── components/
│   ├── Board/          # Main Kanban Board + DnD Context provider
│   ├── Card/           # Draggable Task Card component
│   ├── Column/          # Droppable Kanban Column component
│   ├── Filter/         # Advanced Filter bar
│   ├── Modal/          # Add/Edit Task Modals
│   └── UI/             # Reusable UI components (Header, StatsBar, etc.)
├── store/              # Zustand store logic + custom selectors
├── types/              # Global TypeScript interfaces/types
├── utils/              # Helper functions (date formatting, etc.)
└── index.css           # Global styles & Tailwind directives
```

## 🎮 How to Use

1.  **Add a Task**: Click the "+ New Task" button in the header or the "+ Add Task" button at the bottom of any column.
2.  **Move Tasks**: Simply drag a card and drop it into a different column to update its status.
3.  **Edit Tasks**: Click on a card or use the "Edit" icon to modify details, tags, or checklists.
4.  **Filter Results**: Use the filter bar at the top to quickly narrow down tasks by priority, tags, or deadlines.
5.  **Delete Task**: Click the trash icon to remove a task (includes a confirmation prompt).

## 🔗 Live Demo

👉 [Task Website on Vercel](https://task-zustand-lgtf.vercel.app/)

## 🤝 Contributing

Contributions are welcome! To contribute:

Fork the repository.
Create a new branch: git checkout -b feature/my-feature.
Commit your changes: git commit -m "Add my feature".
Push to the branch: git push origin feature/my-feature.
Submit a pull request.

Author : Azadeh Sharifi Soltani
