import React, { useState, useEffect } from 'react';
import { Provider } from 'react-redux';
import { store } from './app/store.js';
import { useAuth } from './hooks/useAuth.js';
import { useSocket } from './hooks/useSocket.js';
import { 
  useGetProjectsQuery, 
  useCreateProjectMutation 
} from './features/projectsApi.js';
import { 
  useGetTasksQuery,
  useGetAllMyTasksQuery,
  useCreateTaskMutation 
} from './features/tasksApi.js';

import Sidebar from './components/Sidebar.jsx';
import Navbar from './components/Navbar.jsx';
import CardModal from './components/CardModal.jsx';
import MobileNav from './components/MobileNav.jsx';
import MobileDrawer from './components/MobileDrawer.jsx';
import FAB from './components/FAB.jsx';

import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Board from './pages/Board.jsx';

import { 
  X, 
  CheckSquare, 
  Calendar, 
  BarChart2,
} from 'lucide-react';

function ProtectedLayout() {
  const { user } = useAuth();
  
  const [currentView, setCurrentView] = useState('dashboard');
  const [subView, setSubView] = useState('board');

  const { data: projects = [], isLoading: loadingProjects } = useGetProjectsQuery();
  const [selectedProjectId, setSelectedProjectId] = useState(null);

  useEffect(() => {
    if (projects.length > 0 && !selectedProjectId) {
      setSelectedProjectId(projects[0]._id);
    }
  }, [projects, selectedProjectId]);

  const activeProject = projects.find(p => p._id === selectedProjectId);

  const { data: tasks = [], refetch: refetchTasks } = useGetTasksQuery(selectedProjectId, { skip: !selectedProjectId });

  const { data: allTasks = [], refetch: refetchAllTasks } = useGetAllMyTasksQuery();

  const { socket, onlineUsers } = useSocket(selectedProjectId, user);

  useEffect(() => {
    if (!socket) return;
    socket.on('task:created', () => { refetchTasks(); refetchAllTasks(); });
    socket.on('task:updated', () => { refetchTasks(); refetchAllTasks(); });
    socket.on('task:deleted', () => { refetchTasks(); refetchAllTasks(); });
    socket.on('task:moved',   () => { refetchTasks(); refetchAllTasks(); });
    socket.on('comment:added', () => refetchTasks());
    return () => {
      socket.off('task:created');
      socket.off('task:updated');
      socket.off('task:deleted');
      socket.off('task:moved');
      socket.off('comment:added');
    };
  }, [socket, refetchTasks, refetchAllTasks]);

  const [selectedTask, setSelectedTask] = useState(null);
  const [showAddTask, setShowAddTask] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskPriority, setTaskPriority] = useState('medium');
  const [taskColumn, setTaskColumn] = useState('todo');
  const [taskTag, setTaskTag] = useState('Feature');
  const [taskDueDate, setTaskDueDate] = useState('');

  const [createTask] = useCreateTaskMutation();

  const handleCreateTaskSubmit = async (e) => {
    e.preventDefault();
    if (!taskTitle.trim() || !selectedProjectId) return;
    try {
      await createTask({
        title: taskTitle.trim(),
        description: taskDesc.trim(),
        project: selectedProjectId,
        column: taskColumn,
        priority: taskPriority,
        tags: [taskTag],
        dueDate: taskDueDate || null
      }).unwrap();
      setTaskTitle('');
      setTaskDesc('');
      setTaskPriority('medium');
      setTaskColumn('todo');
      setTaskTag('Feature');
      setTaskDueDate('');
      setShowAddTask(false);
      refetchTasks();
      refetchAllTasks();
    } catch (err) {
      alert(err?.data?.message || 'Failed to create task');
    }
  };

  const [filterText, setFilterText] = useState('');

  return (
    <div id="application-layout" className="flex h-screen bg-nordic-dawn overflow-hidden font-sans text-xs">
      
      <Sidebar 
        currentView={currentView}
        setCurrentView={setCurrentView}
        selectedProjectId={selectedProjectId}
        setSelectedProjectId={setSelectedProjectId}
      />

      <MobileDrawer
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        currentView={currentView}
        setCurrentView={setCurrentView}
        selectedProjectId={selectedProjectId}
        setSelectedProjectId={setSelectedProjectId}
      />

      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        <Navbar 
          project={activeProject}
          subView={subView}
          setSubView={setSubView}
          onAddTask={() => {
            setTaskColumn('todo');
            setShowAddTask(true);
          }}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          onlineUsers={onlineUsers}
          filterText={filterText}
          setFilterText={setFilterText}
        />

        <div className="flex-1 overflow-y-auto pb-16 md:pb-0">
          
          {currentView === 'dashboard' && (
            <Dashboard 
              projects={projects}
              tasks={allTasks} // ✅ all projects' tasks
              onSelectProject={(id) => {
                setSelectedProjectId(id);
                setCurrentView('board');
              }}
              setCurrentView={setCurrentView}
            />
          )}

          {currentView === 'board' && (
            <Board 
              project={activeProject}
              filterText={filterText}
              onTaskClick={(t) => setSelectedTask(t)}
              onAddTask={(colId) => {
                setTaskColumn(colId || 'todo');
                setShowAddTask(true);
              }}
              subView={subView}
              setSubView={setSubView}
            />
          )}

          {currentView === 'mytasks' && (
            <div className="p-5 space-y-4">
              <div className="flex items-center gap-2">
                <span className="p-1.5 bg-[#3A5A4A]/10 text-[#3A5A4A] rounded-lg">
                  <CheckSquare size={16} />
                </span>
                <h2 className="text-sm font-bold text-gray-900 tracking-tight">Tasks Assigned to Me</h2>
              </div>
              <div className="glass-nordic border rounded-2xl overflow-hidden shadow-2xs p-4">
                <div className="space-y-3">
                  {allTasks.filter(t => 
                    t.assignees?.some(m => m._id?.toString() === user._id?.toString())
                  ).length === 0 ? (
                    <p className="text-xs text-gray-400 text-center py-10">
                      No tasks assigned to you across any workspace.
                    </p>
                  ) : (
                    allTasks
                      .filter(t => t.assignees?.some(m => m._id?.toString() === user._id?.toString()))
                      .map((t) => (
                        <div 
                          key={t._id} 
                          onClick={() => {
                            setSelectedProjectId(t.project._id || t.project);
                            setSelectedTask(t);
                          }}
                          className="p-3 border border-white/20 rounded-xl hover:border-[#3A5A4A] cursor-pointer transition-colors bg-white/30 hover:bg-white/50"
                        >
                          <h4 className="text-xs font-semibold text-gray-800 capitalize">{t.title}</h4>
                          <p className="text-[10px] text-gray-400 mt-1 leading-normal">
                            Project: <span className="font-semibold text-gray-600">{t.project?.name || 'Unknown'}</span> • Col: <span className="font-semibold">{t.column}</span> • Due: {t.dueDate ? new Date(t.dueDate).toLocaleDateString() : 'None'}
                          </p>
                        </div>
                      ))
                  )}
                </div>
              </div>
            </div>
          )}

          {currentView === 'calendar' && (
            <div className="p-5 space-y-4">
              <div className="flex items-center gap-2">
                <span className="p-1.5 bg-blue-50 text-blue-750 rounded-lg">
                  <Calendar size={16} />
                </span>
                <h2 className="text-sm font-bold text-gray-900 tracking-tight">Calendar Deadlines Agenda</h2>
              </div>
              <div className="glass-nordic border rounded-2xl p-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {allTasks.filter(t => t.dueDate).length === 0 ? (
                    <p className="text-xs text-gray-400 text-center col-span-full py-16">
                      No upcoming deadlines across any workspace.
                    </p>
                  ) : (
                    allTasks.filter(t => t.dueDate).map((task) => (
                      <div 
                        key={task._id} 
                        onClick={() => setSelectedTask(task)}
                        className="p-4 border border-white/20 rounded-xl hover:border-[#3A5A4A] cursor-pointer bg-white/30 hover:bg-white/50 transition-all flex flex-col justify-between"
                      >
                        <div>
                          <span className="text-[9px] text-[#3A5A4A] font-bold bg-[#3A5A4A]/10 px-2 py-0.5 rounded uppercase">
                            Due: {new Date(task.dueDate).toLocaleDateString()}
                          </span>
                          <h4 className="text-xs font-bold text-gray-900 mt-2.5 capitalize">{task.title}</h4>
                          <p className="text-[10px] text-gray-400 mt-1">
                            {task.project?.name || ''}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {currentView === 'analytics' && (
            <div className="p-5 space-y-5 select-none">
              <div className="flex items-center gap-2">
                <span className="p-1.5 bg-[#3A5A4A]/10 text-[#3A5A4A] rounded-lg">
                  <BarChart2 size={16} />
                </span>
                <h2 className="text-sm font-bold text-gray-900 tracking-tight">Workspace Analytics & Progression</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="glass-nordic p-5 rounded-2xl border space-y-3 shadow-2xs">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">Column Distribution</span>
                  <div className="space-y-2 pt-2.5">
                    {['todo', 'inprogress', 'review', 'done'].map((columnId) => {
                      const colCount = tasks.filter(t => t.column === columnId).length;
                      const percent = tasks.length > 0 ? Math.round((colCount / tasks.length) * 100) : 0;
                      return (
                        <div key={columnId} className="space-y-1 text-xs">
                          <div className="flex items-center justify-between text-[11px] text-gray-700 capitalize">
                            <span className="font-semibold">{columnId}</span>
                            <span>{colCount} Tasks ({percent}%)</span>
                          </div>
                          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div className="h-full bg-[#3A5A4A] rounded-full" style={{ width: `${percent}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>

        <MobileNav 
          currentView={currentView}
          setCurrentView={setCurrentView}
        />

        <FAB onClick={() => {
          setTaskColumn('todo');
          setShowAddTask(true);
        }} />

      </div>

      {selectedTask && (
        <CardModal 
          task={selectedTask}
          onClose={() => {
            setSelectedTask(null);
            refetchTasks();
            refetchAllTasks();
          }}
          onRefreshTasks={() => { refetchTasks(); refetchAllTasks(); }}
        />
      )}

      {showAddTask && (
        <div id="add-task-dialog-backdrop" className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-3 select-none">
          <div id="add-task-dialog-container" className="bg-white border border-gray-105 rounded-2xl w-full max-w-sm shadow-xl p-5 space-y-4">
            
            <div className="flex items-center justify-between border-b border-gray-100 pb-2.5">
              <h3 className="text-xs font-bold text-gray-900">Add New Task Card</h3>
              <button onClick={() => setShowAddTask(false)} className="p-1 hover:bg-gray-100 rounded text-gray-400 hover:text-gray-900">
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleCreateTaskSubmit} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block">Task Title</label>
                <input
                  id="input-new-task-title"
                  type="text"
                  placeholder="e.g. Design Landing Page layout"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-gray-50 border border-gray-100 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#3A5A4A] focus:bg-white"
                  required
                  autoFocus
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block">Description</label>
                <textarea
                  id="input-new-task-desc"
                  rows={2}
                  placeholder="Elaborate details..."
                  value={taskDesc}
                  onChange={(e) => setTaskDesc(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-gray-50 border border-gray-100 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#3A5A4A] focus:bg-white resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block">Priority</label>
                  <select
                    value={taskPriority}
                    onChange={(e) => setTaskPriority(e.target.value)}
                    className="w-full px-2 py-1.5 text-xs bg-gray-50 border border-gray-100 rounded-lg focus:outline-none"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block">Tag Label</label>
                  <select
                    value={taskTag}
                    onChange={(e) => setTaskTag(e.target.value)}
                    className="w-full px-2 py-1.5 text-xs bg-gray-50 border border-gray-100 rounded-lg focus:outline-none"
                  >
                    <option value="Feature">Feature</option>
                    <option value="Bug">Bug</option>
                    <option value="Design">Design</option>
                    <option value="Deploy">Deploy</option>
                    <option value="Code">Code</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block">Due Date</label>
                <input
                  type="date"
                  value={taskDueDate}
                  onChange={(e) => setTaskDueDate(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-gray-50 border border-gray-100 rounded-lg focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2.5">
                <button
                  type="button"
                  onClick={() => setShowAddTask(false)}
                  className="px-3.5 py-1.5 text-xs text-gray-500 hover:bg-gray-100 rounded-lg font-medium"
                >
                  Cancel
                </button>
                <button
                  id="btn-submit-new-task"
                  type="submit"
                  className="px-4 py-1.5 text-xs font-bold text-white bg-[#3A5A4A] hover:bg-opacity-90 rounded-lg transition-transform duration-100 active:scale-95"
                >
                  Add Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}

function AppContent() {
  const { isAuthenticated } = useAuth();
  const [authView, setAuthView] = useState('login');

  if (isAuthenticated) {
    return <ProtectedLayout />;
  }

  return (
    <>
      {authView === 'login' ? (
        <Login onRegisterNavigate={() => setAuthView('register')} />
      ) : (
        <Register onLoginNavigate={() => setAuthView('login')} />
      )}
    </>
  );
}