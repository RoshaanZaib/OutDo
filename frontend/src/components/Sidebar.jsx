import React, { useState } from 'react';
import { useGetProjectsQuery, useCreateProjectMutation } from '../features/projectsApi.js';
import { useGetTasksQuery } from '../features/tasksApi.js';
import { useAuth } from '../hooks/useAuth.js';
import { 
  FolderKanban, 
  LayoutDashboard, 
  CheckSquare, 
  Calendar, 
  BarChart2, 
  Settings, 
  Plus, 
  LogOut,
  FolderDot
} from 'lucide-react';

export default function Sidebar({ currentView, setCurrentView, selectedProjectId, setSelectedProjectId }) {
  const { user, logout } = useAuth();
  const { data: projects = [], isLoading } = useGetProjectsQuery();
  const [createProject] = useCreateProjectMutation();

  const [showAddProject, setShowAddProject] = useState(false);
  const [newProjName, setNewProjName] = useState('');
  const [newProjColor, setNewProjColor] = useState('#3A5A4A');
  const [newProjDesc, setNewProjDesc] = useState('');

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!newProjName.trim()) return;
    try {
      await createProject({
        name: newProjName,
        description: newProjDesc,
        color: newProjColor
      }).unwrap();
      setNewProjName('');
      setNewProjDesc('');
      setNewProjColor('#3A5A4A');
      setShowAddProject(false);
    } catch (err) {
      alert(err?.data?.message || 'Failed to create project');
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'mytasks', label: 'My Tasks', icon: CheckSquare, badge: true },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'analytics', label: 'Analytics', icon: BarChart2 },
  ];

  return (
    <aside id="sidebar-container" className="hidden md:flex flex-col w-[220px] h-screen glass-nordic border-r border-white/20 flex-shrink-0 select-none backdrop-blur-md">
      <div className="flex items-center gap-2.5 px-5 py-5 border-b border-white/20">
        <div className="p-1.5 bg-[#3A5A4A]/10 text-[#3A5A4A] rounded-lg">
          <FolderKanban size={18} />
        </div>
        <span className="font-semibold text-gray-900 tracking-tight text-sm">
          OutDo
        </span>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="px-3 mb-2 text-[10px] font-bold tracking-wider text-gray-400 uppercase">
          Navigation
        </div>
        
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              id={`nav-item-${item.id}`}
              onClick={() => {
                setCurrentView(item.id);
                // clear project focus if selecting core tabs if requested, or keep it
              }}
              className={`flex items-center justify-between w-full px-3 py-2 text-xs font-medium rounded-lg transition-colors ${
                isActive 
                  ? 'bg-[#3A5A4A]/5 text-[#3A5A4A]' 
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Icon size={15} className={isActive ? 'text-[#3A5A4A]' : 'text-gray-400'} />
                <span>{item.label}</span>
              </div>
            </button>
          );
        })}

        <div className="pt-6">
          <div className="flex items-center justify-between px-3 mb-2">
            <span className="text-[10px] font-bold tracking-wider text-gray-400 uppercase">
              Projects
            </span>
            <button 
              id="btn-sidebar-new-project"
              onClick={() => setShowAddProject(true)}
              className="p-1 text-gray-400 hover:text-[#3A5A4A] rounded-md transition-colors"
               title="New Project"
            >
              <Plus size={14} />
            </button>
          </div>

          <div className="space-y-0.5">
            {isLoading ? (
              <div className="px-3 text-[11px] text-gray-400">Loading projects...</div>
            ) : projects.length === 0 ? (
              <div className="px-3 text-[11px] text-gray-400">No projects yet.</div>
            ) : (
              projects.map((proj) => {
                const isSelected = selectedProjectId === proj._id;
                return (
                  <button
                    key={proj._id}
                    id={`project-item-${proj._id}`}
                    onClick={() => {
                      setSelectedProjectId(proj._id);
                      setCurrentView('board'); // open board view of this project
                    }}
                    className={`flex items-center justify-between w-full px-3 py-1.5 text-xs font-medium rounded-lg transition-colors truncate ${
                      isSelected && currentView === 'board'
                        ? 'bg-[#3A5A4A]/5 text-[#3A5A4A]'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <div 
                        className="w-2 h-2 rounded-full flex-shrink-0" 
                        style={{ backgroundColor: proj.color || '#3A5A4A' }} 
                      />
                      <span className="truncate">{proj.name}</span>
                    </div>
                    {proj.members && (
                      <span className="text-[10px] text-gray-400 font-normal">
                        {proj.members.length}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      </nav>

      {showAddProject && (
        <div className="p-3 mx-3 mb-3 border border-white/20 rounded-xl bg-white/45 backdrop-blur-xs">
          <form onSubmit={handleCreateProject} className="space-y-2">
            <input
              type="text"
              placeholder="Project Name"
              value={newProjName}
              onChange={(e) => setNewProjName(e.target.value)}
              className="w-full p-1.5 text-xs bg-white/60 border border-white/40 rounded focus:outline-none focus:ring-1 focus:ring-[#3A5A4A] focus:bg-white/95"
              autoFocus
              required
            />
            <input
              type="text"
              placeholder="Description (Optional)"
              value={newProjDesc}
              onChange={(e) => setNewProjDesc(e.target.value)}
              className="w-full p-1.5 text-xs bg-white/60 border border-white/40 rounded focus:outline-none focus:ring-1 focus:ring-[#3A5A4A] focus:bg-white/95"
            />
            <div className="flex items-center justify-between gap-1">
              <span className="text-[10px] text-gray-500 font-medium">Color:</span>
              <div className="flex gap-1">
                {['#3A5A4A', '#8B483B', '#7C674F', '#2E5040', '#3F5A6B'].map((col) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() => setNewProjColor(col)}
                    className={`w-3.5 h-3.5 rounded-full border ${newProjColor === col ? 'border-gray-950 scale-110' : 'border-transparent'}`}
                    style={{ backgroundColor: col }}
                  />
                ))}
              </div>
            </div>
            <div className="flex gap-1 pt-1 justify-end">
              <button
                type="button"
                onClick={() => setShowAddProject(false)}
                className="px-2 py-1 text-[10px] text-gray-500 rounded bg-transparent hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-2 py-1 text-[10px] text-white rounded bg-[#3A5A4A] hover:bg-opacity-90 animate-none"
              >
                Create
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="p-3 border-t border-white/20 bg-white/20 backdrop-blur-xs">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 truncate">
            <img 
              src={user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || '')}&background=3A5A4A&color=fff&bold=true`} 
              alt={user?.name}
              className="w-7 h-7 rounded-full object-cover border border-gray-200"
            />
            <div className="truncate">
              <div className="text-xs font-semibold text-gray-900 truncate">{user?.name}</div>
              <div className="text-[10px] text-gray-400 truncate">{user?.email}</div>
            </div>
          </div>
          <button 
            id="btn-sidebar-logout"
            onClick={logout}
            className="p-1.5 text-gray-400 hover:text-red-500 rounded-md transition-colors"
            title="Log Out"
          >
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </aside>
  );
}
