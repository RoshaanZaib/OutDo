import React from 'react';
import { 
  CheckSquare, 
  RefreshCw, 
  CheckCircle2, 
  Calendar 
} from 'lucide-react';

export default function StatsRow({ tasks = [], project }) {
  const total = tasks.length;
  const inProgress = tasks.filter(t => t.column === 'inprogress').length;
  const completed = tasks.filter(t => t.column === 'done').length;
  
  const now = new Date();
  const withDeadline = tasks.filter(t => t.dueDate && t.column !== 'done' && new Date(t.dueDate) < now).length;

  const cards = [
    {
      id: 'stat-total',
      label: 'Total Tasks',
      value: total,
      icon: CheckSquare,
      colorClass: 'text-[#534AB7]',
      bgClass: 'bg-[#534AB7]/5'
    },
    {
      id: 'stat-progress',
      label: 'In Progress',
      value: inProgress,
      icon: RefreshCw,
      colorClass: 'text-blue-500',
      bgClass: 'bg-blue-500/5'
    },
    {
      id: 'stat-completed',
      label: 'Completed',
      value: completed,
      icon: CheckCircle2,
      colorClass: 'text-emerald-500',
      bgClass: 'bg-emerald-500/5'
    },
    {
      id: 'stat-deadline',
      label: 'Overdue Tasks',
      value: withDeadline,
      icon: Calendar,
      colorClass: 'text-rose-500',
      bgClass: 'bg-rose-500/5'
    }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5 select-none">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div 
            key={card.id}
            id={card.id}
            className="flex items-center gap-3.5 p-4 rounded-xl bg-white border border-gray-100 shadow-2xs hover:shadow-xs transition-shadow"
          >
            <div className={`p-2.5 rounded-lg ${card.bgClass} ${card.colorClass}`}>
              <Icon size={16} />
            </div>
            <div>
              <div className="text-[10px] text-gray-400 font-medium tracking-tight">
                {card.label}
              </div>
              <div className="text-sm font-semibold text-gray-900 mt-0.5">
                {card.value}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
