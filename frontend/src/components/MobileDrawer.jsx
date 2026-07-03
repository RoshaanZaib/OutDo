import React, { useState } from 'react';
import { useGetProjectsQuery, useCreateProjectMutation } from '../features/projectsApi.js';
import { useAuth } from '../hooks/useAuth.js';
import { 
  X, 
  Plus, 
  FolderKanban, 
  LayoutDashboard, 
  CheckSquare, 
  Calendar, 
  BarChart2, 
  LogOut 
} from 'lucide-react';

export default function MobileDrawer({ isOpen, onClose, currentView, setCurrentView, selectedProjectId, setSelectedProjectId }) {
  const { user, logout } = useAuth();
  const { data: projects = [], isLoading } = useGetProjectsQuery();
  const [createProject] = useCreateProjectMutation();
  const [showAddProject, setShowAddProject] = useState(false);
  const [newProjName, setNewProjName] = useState('');

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newProjName.trim()) return;
    try {
      await createProject({ name: newProjName.trim() }).unwrap();
      setNewProjName('');
      setShowAddProject(false);
    } catch (err) {
      alert(err?.data?.message || 'Failed to create');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-40 md:hidden flex select-none">
      <div 
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
      />

      <div className="relative flex flex-col w-[230px] h-full bg-white shadow-xl animate-in slide-in-from-left duration-200">
        
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
          <div className="flex items-center gap-1.5 text-[#534AB7]">
            <FolderKanban size={16} />
            <span className="font-semibold text-xs text-gray-900">TaskPulse</span>
          </div>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-900">
            <X size={15} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-4">
          <div>
            <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-1">
              Main Nav
            </span>
            <div className="space-y-0.5">
              {[
                { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
                { id: 'mytasks', label: 'My Tasks', icon: CheckSquare },
                { id: 'calendar', label: 'Calendar', icon: Calendar },
                { id: 'analytics', label: 'Analytics', icon: BarChart2 }
              ].map((item) => {
                const Icon = item.icon;
                const isActive = currentView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setCurrentView(item.id);
                      onClose();
                    }}
                    className={`flex items-center gap-2.5 w-full px-2.5 py-2 text-xs font-medium rounded-lg ${
                      isActive ? 'bg-[#534AB7]/5 text-[#534AB7]' : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <Icon size={14} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5 px-1">
              <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block">
                Projects
              </span>
              <button onClick={() => setShowAddProject(!showAddProject)} className="text-gray-400 hover:text-[#534AB7]">
                <Plus size={12} />
              </button>
            </div>

            {showAddProject && (
              <form onSubmit={handleCreate} className="p-2 bg-gray-50 rounded-lg mb-2">
                <input
                  type="text"
                  placeholder="Proj Name"
                  value={newProjName}
                  onChange={(e) => setNewProjName(e.target.value)}
                  className="w-full text-xs p-1 border rounded bg-white"
                  required
                  autoFocus
                />
              </form>
            )}

            <div className="space-y-0.5 max-h-40 overflow-y-auto">
              {projects.map((proj) => {
                const isSelected = selectedProjectId === proj._id;
                return (
                  <button
                    key={proj._id}
                    onClick={() => {
                      setSelectedProjectId(proj._id);
                      setCurrentView('board');
                      onClose();
                    }}
                    className={`flex items-center gap-2 w-full px-2.5 py-1.5 text-xs font-medium rounded-lg text-left truncate ${
                      isSelected && currentView === 'board' ? 'bg-[#534AB7]/5 text-[#534AB7]' : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: proj.color || '#534AB7' }} />
                    <span className="truncate">{proj.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </nav>

        <div className="p-3 border-t border-gray-100 bg-gray-50">
          <div className="flex items-center justify-between gap-1">
            <div className="flex items-center gap-2 truncate">
              <img 
                src={user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || '')}&background=534AB7&color=fff&bold=true`} 
                alt={user?.name}
                className="w-6 h-6 rounded-full object-cover shrink-0"
              />
              <span className="text-xs font-semibold text-gray-900 truncate">{user?.name}</span>
            </div>
            <button onClick={logout} className="p-1 text-gray-400 hover:text-red-500 rounded">
              <LogOut size={13} />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
