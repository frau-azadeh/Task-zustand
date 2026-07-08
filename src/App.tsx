import { Header } from './components/UI/Header';
import { Board } from './components/Board/Board';
import { useState } from 'react';
import { TaskModal } from './components/Modal/TaskModal';

function App() {
  const [showNewTask, setShowNewTask] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-surface-100 via-surface-50 to-indigo-50/30">
      {/* Subtle background decoration */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-brand-200/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-200/20 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-amber-100/10 rounded-full blur-3xl" />
      </div>

      <div className="relative">
        <Header onNewTask={() => setShowNewTask(true)} />
        <main>
          <Board />
        </main>
      </div>

      {showNewTask && (
        <TaskModal onClose={() => setShowNewTask(false)} />
      )}
    </div>
  );
}

export default App;
