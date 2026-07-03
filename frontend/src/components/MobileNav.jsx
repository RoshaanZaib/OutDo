import React from 'react';
import { 
  FolderIcon, 
  CheckSquare, 
  Calendar, 
  BarChart2, 
  UserCircle 
} from 'lucide-react';

export default function MobileNav({ currentView, setCurrentView }) {
  const items = [
    { id: 'board', label: 'Board', icon: FolderIcon },
    { id: 'mytasks', label: 'Tasks', icon: CheckSquare },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'analytics', label: 'Analytics', icon: BarChart2 },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 h-14 bg-white border-t border-gray-150 flex items-center justify-around px-3 z-30 select-none">
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = currentView === item.id;
        return (
          <button
            key={item.id}
            id={`tab-mobile-nav-${item.id}`}
            onClick={() => setCurrentView(item.id)}
            className={`flex flex-col items-center justify-center gap-0.5 text-[9px] font-medium transition-colors ${
              isActive ? 'text-[#534AB7]' : 'text-gray-400'
            }`}
          >
            <Icon size={18} className={isActive ? 'text-[#534AB7]' : 'text-gray-400'} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
