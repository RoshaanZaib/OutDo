import React, { useState } from 'react';
import KanbanBoard from '../components/KanbanBoard.jsx';
import StatsRow from '../components/StatsRow.jsx';
import { useGetTasksQuery, useMoveTaskMutation } from '../features/tasksApi.js';
import { useInviteMemberMutation } from '../features/projectsApi.js';
import { TAG_COLORS, PRIORITY_COLORS } from '../utils/constants.js';
import { formatDate, getProgressPercentage } from '../utils/helpers.js';
import { 
  Users, 
  UserPlus, 
  Calendar, 
  CheckSquare,
} from 'lucide-react';

export default function Board({ 
  project, 
  filterText = '', 
  onTaskClick, 
  onAddTask,
  subView,
  setSubView
}) {
  const { data: tasks = [] } = useGetTasksQuery(project?._id, { skip: !project?._id });
  const [moveTask] = useMoveTaskMutation();
  const [inviteMember] = useInviteMemberMutation();

  const [inviteEmail, setInviteEmail] = useState('');
  const [showInviteBox, setShowInviteBox] = useState(false);
  const [inviteStatus, setInviteStatus] = useState('');
  const [mobileFilter, setMobileFilter] = useState('all');

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    setInviteStatus('Inviting...');
    try {
      await inviteMember({ id: project._id, email: inviteEmail.trim() }).unwrap();
      setInviteStatus('User added to workspace successfully!');
      setInviteEmail('');
      setTimeout(() => {
        setShowInviteBox(false);
        setInviteStatus('');
      }, 2000);
    } catch (err) {
      setInviteStatus(err?.data?.message || 'Verification or registration failed');
    }
  };

  const handleMove = async ({ id, column, order }) => {
    try {
      await moveTask({ id, column, order, projectId: project._id }).unwrap();
    } catch (err) {
      console.error('Move failed:', err);
    }
  };

  const filteredTasks = tasks.filter((t) => {
    if (!filterText) return true;
    const lowerS = filterText.toLowerCase();
    const matchesTitle = t.title?.toLowerCase().includes(lowerS);
    const matchesDesc = t.description?.toLowerCase().includes(lowerS);
    const matchesPriority = t.priority?.toLowerCase() === lowerS;
    const matchesTags = t.tags?.some(tag => tag.toLowerCase() === lowerS);
    return matchesTitle || matchesDesc || matchesPriority || matchesTags;
  });

  const mobileFilteredTasks = filteredTasks.filter((t) => {
    if (mobileFilter === 'all') return true;
    if (mobileFilter === 'todo') return t.column === 'todo';
    if (mobileFilter === 'active') return t.column === 'inprogress' || t.column === 'review';
    if (mobileFilter === 'done') return t.column === 'done';
    return true;
  });

  return (
    <div className="flex-1 overflow-y-auto p-4 select-none space-y-4">

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-nordic p-4 rounded-2xl border shadow-3xs">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 p-2 bg-[#3A5A4A]/10 rounded-xl text-[#3A5A4A] shrink-0">
            <Users size={16} />
          </div>
          <div>
            <div className="text-xs font-bold text-gray-900 tracking-tight">
              Workspace Team ({project?.members?.length || 1} members)
            </div>
            <div className="flex items-center gap-1 mt-1.5">
              <div className="flex -space-x-1.5 overflow-hidden">
                {project?.members && project.members.map((member) => (
                  <img
                    key={member._id}
                    className="inline-block h-5 w-5 rounded-full ring-2 ring-white object-cover"
                    src={member.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(member.name || '')}&background=3A5A4A&color=fff&bold=true`}
                    alt={member.name}
                    title={`${member.name} (${member.email})`}
                  />
                ))}
              </div>
              <button
                id="btn-trigger-invite-member"
                onClick={() => setShowInviteBox(!showInviteBox)}
                className="w-5 h-5 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-400 hover:text-[#3A5A4A] hover:border-[#3A5A4A] transition-all ml-1.5"
                title="Add member"
              >
                <UserPlus size={10} />
              </button>
            </div>
          </div>
        </div>

        {showInviteBox && (
          <form onSubmit={handleInvite} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 border bg-gray-50/50 p-2.5 rounded-xl border-gray-100">
            <input
              id="input-invite-email"
              type="email"
              placeholder="user@company.com"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              className="px-3 py-1.5 text-xs bg-white border border-gray-100 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#3A5A4A] w-full sm:w-48"
              required
            />
            <button
              id="btn-submit-invite-member"
              type="submit"
              className="px-3 py-1.5 text-xs font-semibold text-white bg-[#3A5A4A] hover:bg-opacity-90 rounded-lg shrink-0"
            >
              Add User
            </button>
            {inviteStatus && (
              <span className="text-[9px] text-[#3A5A4A] font-semibold ml-1 shrink-0">{inviteStatus}</span>
            )}
          </form>
        )}
      </div>

      <StatsRow tasks={tasks} project={project} />

      <div className="hidden md:block">

        {subView === 'board' && (
          <KanbanBoard
            tasks={filteredTasks}
            onTaskClick={onTaskClick}
            onAddTask={onAddTask}
            onMoveTask={handleMove}
          />
        )}

        {subView === 'list' && (
          <div className="glass-nordic border rounded-2xl overflow-hidden shadow-2xs">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-white/45 border-b border-white/20 text-gray-400 font-bold uppercase tracking-wider text-[10px]">
                  <th className="px-5 py-3">Task Title</th>
                  <th className="px-5 py-3">Priority</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Due Date</th>
                  <th className="px-5 py-3">Team Assigned</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filteredTasks.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-gray-400">No tasks matched search filter criteria.</td>
                  </tr>
                ) : (
                  filteredTasks.map((t) => (
                    <tr
                      key={t._id}
                      onClick={() => onTaskClick(t)}
                      className="hover:bg-white/40 cursor-pointer transition-colors"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex flex-col">
                          <span className="font-semibold text-gray-900 capitalize text-xs">{t.title}</span>
                          <span className="text-[10px] text-gray-400 truncate max-w-xs">{t.description || 'No description'}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className="px-2 py-0.5 text-[9px] font-semibold rounded-full uppercase"
                          style={{
                            backgroundColor: PRIORITY_COLORS[t.priority]?.bg || '#F3F4F6',
                            color: PRIORITY_COLORS[t.priority]?.text || '#374151'
                          }}
                        >
                          {t.priority}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-gray-700 capitalize">{t.column}</td>
                      <td className="px-5 py-3.5 text-gray-500">{t.dueDate ? formatDate(t.dueDate) : 'No due date'}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex -space-x-1 overflow-hidden">
                          {t.assignees && t.assignees.map((mem) => (
                            <img
                              key={mem._id}
                              src={mem.avatar}
                              alt={mem.name}
                              className="w-5 h-5 rounded-full object-cover ring-1 ring-white"
                            />
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {subView === 'calendar' && (
          <div className="glass-nordic border rounded-2xl p-5 shadow-2xs space-y-4">
            <div className="flex items-center gap-2 border-b border-white/20 pb-3">
              <Calendar size={16} className="text-[#3A5A4A]" />
              <h3 className="text-xs font-bold text-gray-900 uppercase tracking-tight">Task Deadlines Grid</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredTasks.filter(t => t.dueDate).length === 0 ? (
                <div className="col-span-full py-12 text-center text-xs text-gray-400">
                  No tasks with set deadlines mapped inside this project yet.
                </div>
              ) : (
                filteredTasks.filter(t => t.dueDate).map((task) => (
                  <div
                    key={task._id}
                    onClick={() => onTaskClick(task)}
                    className="p-4 border border-white/20 rounded-xl hover:border-[#3A5A4A] cursor-pointer bg-white/30 hover:bg-white/50 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <span className="text-[9px] text-[#3A5A4A] font-bold bg-[#3A5A4A]/10 px-2 py-0.5 rounded uppercase">
                        Due: {formatDate(task.dueDate)}
                      </span>
                      <h4 className="text-xs font-bold text-gray-900 mt-2.5 capitalize">{task.title}</h4>
                      <p className="text-[10px] text-gray-400 mt-1 line-clamp-1">{task.description}</p>
                    </div>
                    <div className="flex items-center justify-between border-t border-gray-50 pt-2.5 mt-3.5">
                      <span className="text-[10px] font-semibold text-gray-500 capitalize">{task.column}</span>
                      <span className="text-[10px] text-rose-800 font-bold uppercase text-[9px]">{task.priority} Priority</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

      </div>

      <div className="block md:hidden space-y-3.5">

        <div className="flex items-center gap-1.5 overflow-x-auto py-1 scrollbar-none border-b border-gray-100 select-none">
          {[
            { id: 'all', label: 'All Tasks' },
            { id: 'todo', label: 'To Do' },
            { id: 'active', label: 'Active Work' },
            { id: 'done', label: 'Completed' }
          ].map((opt) => (
            <button
              key={opt.id}
              onClick={() => setMobileFilter(opt.id)}
              className={`px-3 py-1.5 text-[11px] font-bold rounded-full transition-all shrink-0 ${
                mobileFilter === opt.id
                  ? 'bg-[#3A5A4A] text-white'
                  : 'bg-gray-50 text-gray-500 border border-gray-100'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="space-y-3 pb-12">
          {mobileFilteredTasks.length === 0 ? (
            <div className="py-16 text-center text-xs text-gray-400">
              No tasks matched mobile view selections.
            </div>
          ) : (
            mobileFilteredTasks.map((t) => {
              const subPct = getProgressPercentage(t.checklist);
              return (
                <div
                  key={t._id}
                  onClick={() => onTaskClick(t)}
                  className="bg-white border border-gray-100 rounded-xl p-4 shadow-3xs hover:border-[#3A5A4A] cursor-pointer flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {t.tags && t.tags.slice(0, 1).map((tag) => {
                        const col = TAG_COLORS[tag] || { bg: '#F3F4F6', text: '#374151' };
                        return (
                          <span
                            key={tag}
                            className="text-[9px] font-bold px-1.5 py-0.5 rounded"
                            style={{ backgroundColor: col.bg, color: col.text }}
                          >
                            {tag}
                          </span>
                        );
                      })}
                      <span
                        className="text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase"
                        style={{
                          backgroundColor: PRIORITY_COLORS[t.priority]?.bg || '#F3F4F6',
                          color: PRIORITY_COLORS[t.priority]?.text || '#374151'
                        }}
                      >
                        {t.priority}
                      </span>
                    </div>
                    <span className="text-[9px] bg-slate-900/5 text-slate-800 font-bold uppercase tracking-tight px-2 py-0.5 rounded">
                      {t.column}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-gray-900 capitalize">{t.title}</h4>
                    {t.description && (
                      <p className="text-[10px] text-gray-400 mt-0.5 line-clamp-1">{t.description}</p>
                    )}
                  </div>

                  {t.checklist && t.checklist.length > 0 && (
                    <div className="space-y-1">
                      <div className="h-1 bg-gray-50 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#3A5A4A]"
                          style={{ width: `${subPct}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between border-t border-gray-50 pt-2 text-[10px] text-gray-400">
                    <span className="font-semibold text-gray-550 block">Till: {t.dueDate ? formatDate(t.dueDate) : 'No due date'}</span>
                    <div className="flex -space-x-1 overflow-hidden shrink-0">
                      {t.assignees && t.assignees.map((ass) => (
                        <img
                          key={ass._id}
                          src={ass.avatar}
                          alt={ass.name}
                          className="w-4 h-4 rounded-full object-cover ring-1 ring-white"
                        />
                      ))}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

      </div>
    </div>
  );
}