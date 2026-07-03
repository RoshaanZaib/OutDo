import React from 'react';
import { Plus } from 'lucide-react';

export default function ColumnHeader({ columnId, title, color, count, onAddTask }) {
  return (
    <div className="flex items-center justify-between mb-3.5 select-none px-1">
      <div className="flex items-center gap-2">
        <span 
          className="w-2.5 h-2.5 rounded-full block" 
          style={{ backgroundColor: color }}
        />
        <h2 className="text-xs font-bold text-gray-800 tracking-tight">
          {title}
        </h2>
        <span className="text-[10px] bg-gray-100 text-gray-400 font-semibold px-2 py-0.5 rounded-full">
          {count}
        </span>
      </div>

      <button 
        id={`btn-col-add-${columnId}`}
        onClick={() => onAddTask && onAddTask(columnId)}
        className="p-1 hover:bg-gray-100 text-gray-400 hover:text-gray-900 rounded transition-colors"
        title={`Add task to ${title}`}
      >
        <Plus size={14} />
      </button>
    </div>
  );
}
