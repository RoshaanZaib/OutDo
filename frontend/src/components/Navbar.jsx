import React, { useState, useEffect, useRef } from 'react';
import { 
  Bell, 
  Plus, 
  SlidersHorizontal, 
  Menu,
  Check,
  X,
  CheckCheck
} from 'lucide-react';
import { useGetNotificationsQuery, useMarkAsReadMutation, useMarkAllAsReadMutation } from '../features/notificationsApi.js';
import { useAcceptInviteMutation, useDeclineInviteMutation } from '../features/projectsApi.js';
import { getInitials } from '../utils/helpers.js';

export default function Navbar({ 
  project, 
  subView, 
  setSubView, 
  onAddTask, 
  onOpenMobileMenu, 
  onlineUsers = [],
  filterText,
  setFilterText
}) {
  const { data: notifications = [], refetch } = useGetNotificationsQuery(undefined, {
    pollingInterval: 15000,
  });
  const [markAsRead] = useMarkAsReadMutation();
  const [markAllAsRead] = useMarkAllAsReadMutation();
  const [acceptInvite] = useAcceptInviteMutation();
  const [declineInvite] = useDeclineInviteMutation();

  const [showNotifications, setShowNotifications] = useState(false);
  const [loadingId, setLoadingId] = useState(null);
  const dropdownRef = useRef(null);

  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleMarkRead = async (notif) => {
    if (notif.read) return;
    try {
      await markAsRead(notif._id).unwrap();
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAll = async () => {
    try {
      await markAllAsRead().unwrap();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAccept = async (notif) => {
    setLoadingId(notif._id);
    try {
      await acceptInvite(notif.projectId).unwrap();
      await markAsRead(notif._id).unwrap();
      refetch();
    } catch (err) {
      console.error('Accept failed:', err);
    } finally {
      setLoadingId(null);
    }
  };

  const handleDecline = async (notif) => {
    setLoadingId(notif._id);
    try {
      await declineInvite(notif.projectId).unwrap();
      await markAsRead(notif._id).unwrap();
      refetch();
    } catch (err) {
      console.error('Decline failed:', err);
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between w-full h-14 px-4 glass-nordic border-b overflow-visible select-none backdrop-blur-md">
      
      <div className="flex items-center gap-3">
        <button 
          id="btn-mobile-sidebar-toggle"
          onClick={onOpenMobileMenu}
          className="p-1.5 text-gray-500 hover:bg-white/50 rounded-lg md:hidden transition-colors"
        >
          <Menu size={18} />
        </button>

        <div className="flex flex-col">
          <h1 id="navbar-project-title" className="text-xs font-bold text-gray-900 tracking-tight">
            {project ? project.name : 'All My Workspaces'}
          </h1>
          {project?.description && (
            <p className="text-[10px] text-gray-400 font-normal truncate max-w-[150px] md:max-w-xs">
              {project.description}
            </p>
          )}
        </div>
      </div>

      <div className="hidden md:flex items-center gap-1 bg-white/40 p-0.5 rounded-lg border border-white/50 shadow-3xs">
        {[
          { id: 'board', label: 'Board' },
          { id: 'list', label: 'List' },
          { id: 'calendar', label: 'Calendar' }
        ].map((tab) => (
          <button
            key={tab.id}
            id={`tab-navbar-${tab.id}`}
            onClick={() => setSubView(tab.id)}
            className={`px-3 py-1 text-[11px] font-semibold rounded-md transition-all ${
              subView === tab.id
                ? 'bg-white/85 text-gray-950 shadow-xs border border-white/50'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-3">

        {onlineUsers.length > 0 && (
          <div className="hidden sm:flex items-center gap-1 mr-1">
            <span className="text-[10px] text-gray-400 font-medium mr-1.5">Online:</span>
            <div className="flex -space-x-1.5 overflow-hidden">
              {onlineUsers.map((item, idx) => (
                <div
                  key={item.socketId || idx}
                  className="relative group cursor-pointer"
                  title={`${item.name} is active`}
                >
                  <img
                    className="inline-block h-6 w-6 rounded-full ring-2 ring-white object-cover"
                    src={item.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(item.name || '')}&background=534AB7&color=fff&bold=true`}
                    alt={item.name}
                  />
                  <span className="absolute bottom-0 right-0 block h-1.5 w-1.5 rounded-full bg-emerald-400 ring-2 ring-white" />
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="relative hidden lg:block">
          <input
            id="search-navbar"
            type="search"
            placeholder="Search tasks..."
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            className="px-2.5 py-1.5 text-xs border border-gray-100 rounded-lg w-40 focus:outline-none focus:ring-1 focus:ring-[#534AB7] bg-gray-50 focus:bg-white"
          />
        </div>

        <button
          id="btn-navbar-filters"
          onClick={() => setFilterText(filterText ? '' : 'high')}
          className={`p-1.5 text-gray-500 hover:text-gray-900 border rounded-lg transition-colors ${
            filterText === 'high' ? 'bg-amber-50 border-amber-200 text-amber-800' : 'border-gray-100 bg-white'
          }`}
          title="Toggle High Priority Filter"
        >
          <SlidersHorizontal size={15} />
        </button>

        <button
          id="btn-navbar-add-task"
          onClick={() => onAddTask && onAddTask()}
          className="hidden sm:flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-[#3A5A4A] hover:bg-opacity-90 rounded-lg transition-colors shadow-xs"
        >
          <Plus size={14} />
          <span>Add Task</span>
        </button>

        <div className="relative" ref={dropdownRef}>
          <button
            id="btn-navbar-bell"
            onClick={() => {
              setShowNotifications(!showNotifications);
              refetch();
            }}
            className="p-1.5 text-gray-500 hover:text-gray-900 bg-white border border-gray-100 rounded-lg transition-colors relative"
          >
            <Bell size={15} />
            {unreadCount > 0 && (
              <span id="badge-bell" className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white ring-2 ring-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div
              id="dropdown-notifications"
              className="absolute right-0 mt-2 w-80 max-h-[420px] overflow-y-auto glass-nordic border rounded-xl shadow-xl z-30"
            >
              <div className="sticky top-0 px-4 py-2.5 border-b border-white/20 flex items-center justify-between bg-white/80 backdrop-blur-sm">
                <span className="text-xs font-bold text-gray-800">
                  Notifications
                  {unreadCount > 0 && (
                    <span className="ml-1.5 text-rose-500">({unreadCount})</span>
                  )}
                </span>
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAll}
                    className="flex items-center gap-1 text-[10px] font-semibold text-[#3A5A4A] hover:underline"
                  >
                    <CheckCheck size={11} />
                    Mark all read
                  </button>
                )}
              </div>

              <div className="divide-y divide-white/10 py-1">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-xs text-gray-400">
                    No notifications yet
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <div
                      key={notif._id}
                      className={`px-4 py-3 flex flex-col gap-2 transition-colors ${
                        !notif.read ? 'bg-[#3A5A4A]/5' : 'hover:bg-white/40'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        {!notif.read && (
                          <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#3A5A4A] shrink-0" />
                        )}
                        <div className="flex-1">
                          <p className="text-[11px] text-gray-700 leading-relaxed">
                            {notif.message}
                          </p>
                          <div className="flex items-center justify-between mt-1">
                            <span className="text-[9px] text-[#3A5A4A] font-semibold bg-[#3A5A4A]/10 px-1.5 py-0.5 rounded capitalize">
                              {notif.type}
                            </span>
                            <span className="text-[9px] text-gray-400">
                              {new Date(notif.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>

                      {notif.type === 'invite' && !notif.read && (
                        <div className="flex items-center gap-2 ml-3.5">
                          <button
                            onClick={() => handleAccept(notif)}
                            disabled={loadingId === notif._id}
                            className="flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold text-white bg-[#3A5A4A] rounded-lg hover:bg-opacity-90 transition-all disabled:opacity-50"
                          >
                            <Check size={10} />
                            {loadingId === notif._id ? 'Joining...' : 'Accept'}
                          </button>
                          <button
                            onClick={() => handleDecline(notif)}
                            disabled={loadingId === notif._id}
                            className="flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-all disabled:opacity-50"
                          >
                            <X size={10} />
                            Decline
                          </button>
                        </div>
                      )}

                      {notif.type === 'invite' && notif.read && (
                        <p className="ml-3.5 text-[9px] text-gray-400 font-medium italic">
                          Invite responded
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}