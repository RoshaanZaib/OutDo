import React from 'react';
import { useAuth } from '../hooks/useAuth.js';
import { 
  Users, 
  CheckSquare, 
  ChevronRight 
} from 'lucide-react';

export default function Dashboard({ projects = [], tasks = [], onSelectProject, setCurrentView }) {
  const { user } = useAuth();
  
  const totalTasks = tasks.length;
  const inProgress = tasks.filter(t => t.column === 'inprogress' || t.column === 'review').length;
  const completed = tasks.filter(t => t.column === 'done').length;
  const now = new Date();
  const overdue = tasks.filter(t => t.dueDate && t.column !== 'done' && new Date(t.dueDate) < now).length;

  const myTasks = tasks.filter(t =>
    t.assignees?.some(m => m._id?.toString() === user._id?.toString()) && t.column !== 'done'
  );

  return (
    <div className="flex-1 overflow-y-auto p-5 select-none space-y-6">
      
      <div className="p-6 bg-slate-900 text-white rounded-2xl relative overflow-hidden shadow-md">
        <div className="relative z-10 space-y-2 max-w-md">
          <h2 className="text-lg font-bold tracking-tight">
            Welcome back, {user?.name}!
          </h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            You have <span className="font-bold text-white">{myTasks.length} pending tasks</span> assigned to you today. Let's check what's next on your whiteboard list!
          </p>
        </div>
        <div className="absolute right-0 bottom-0 top-0 w-1/3 bg-[#3A5A4A]/30 blur-2xl rounded-full translate-x-12" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {[
          { label: 'Total Projects Tasks', val: totalTasks, desc: 'Overall loaded work', color: 'text-[#3E5C61]' },
          { label: 'In Execution', val: inProgress, desc: 'Active development items', color: 'text-amber-750' },
          { label: 'Completed Deliveries', val: completed, desc: 'Fenced task checkpoints', color: 'text-[#2E5040]' },
          { label: 'Requires Attention', val: overdue, desc: 'Overdue task countdown', color: 'text-rose-750' }
        ].map((item, idx) => (
          <div key={idx} className="glass-nordic p-4 rounded-xl border flex flex-col justify-between hover:shadow-xs transition-shadow">
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{item.label}</span>
            <div className="mt-2.5">
              <span className={`text-xl font-bold ${item.color}`}>{item.val}</span>
              <p className="text-[9px] text-gray-400 mt-0.5">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <div className="lg:col-span-2 glass-nordic rounded-xl border p-5 space-y-4 shadow-3xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-[#3A5A4A]/10 text-[#3A5A4A] rounded-lg">
                <CheckSquare size={14} />
              </span>
              <h3 className="text-xs font-bold text-gray-900 tracking-tight">
                My Pending Work ({myTasks.length})
              </h3>
            </div>
            <button 
              onClick={() => setCurrentView('mytasks')}
              className="text-[#3A5A4A] hover:underline text-[10px] font-bold"
            >
              See All My Tasks
            </button>
          </div>

          <div className="divide-y divide-white/20 max-h-72 overflow-y-auto pr-1">
            {myTasks.length === 0 ? (
              <div className="py-12 text-center text-xs text-gray-400">
                Yay! No pending tasks assigned to you.
              </div>
            ) : (
              myTasks.slice(0, 5).map((task) => (
                <div 
                  key={task._id}
                  onClick={() => {
                    onSelectProject(task.project?._id || task.project);
                    setCurrentView('board');
                  }}
                  className="py-3 flex items-center justify-between gap-3 group cursor-pointer hover:bg-white/40 px-2 rounded-lg transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <h4 className="text-xs font-semibold text-gray-900 truncate group-hover:text-[#3A5A4A]">
                      {task.title}
                    </h4>
                    <p className="text-[10px] text-gray-400 mt-0.5 capitalize">
                      Project: <span className="font-medium text-gray-600">{task.project?.name || ''}</span> • Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No date'}
                    </p>
                  </div>
                  <ChevronRight size={14} className="text-gray-300 group-hover:text-gray-600 transition-colors shrink-0" />
                </div>
              ))
            )}
          </div>
        </div>

        <div className="glass-nordic rounded-xl border p-5 space-y-4 shadow-3xs">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-[#3A5A4A]/10 text-[#3A5A4A] rounded-lg">
              <Users size={14} />
            </span>
            <h3 className="text-xs font-bold text-gray-900 tracking-tight">
              Workspaces ({projects.length})
            </h3>
          </div>

          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {projects.length === 0 ? (
              <div className="py-12 text-center text-xs text-gray-400">No workspaces found</div>
            ) : (
              projects.map((proj) => (
                <div 
                  key={proj._id}
                  onClick={() => {
                    onSelectProject(proj._id);
                    setCurrentView('board');
                  }}
                  className="p-3 border border-white/20 hover:border-[#3A5A4A] bg-white/30 rounded-xl cursor-pointer transition-all flex items-center justify-between"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: proj.color || '#3A5A4A' }} />
                    <span className="text-xs font-semibold text-gray-900 truncate">{proj.name}</span>
                  </div>
                  <span className="text-[10px] text-gray-400 font-normal">
                    {proj.members?.length || 1} team members
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}