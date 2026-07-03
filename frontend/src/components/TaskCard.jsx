import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { useAuth } from '../hooks/useAuth.js';
import { formatDate, getProgressPercentage } from '../utils/helpers.js';
import { TAG_COLORS, PRIORITY_COLORS } from '../utils/constants.js';
import { Calendar, CheckSquare, MessageSquare } from 'lucide-react';

export default function TaskCard({ task, onClick }) {
  const { user } = useAuth();
  const [isDragging, setIsDragging] = React.useState(false);
  
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging: isDraggingKit
  } = useDraggable({ 
    id: task._id,
    data: { task }
  });

  const style = {
    transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
    opacity: isDraggingKit ? 0.6 : (task.column === 'done' ? 0.6 : 1),
    zIndex: isDraggingKit ? 1000 : 'auto',
  };

  const pct = getProgressPercentage(task.checklist);
  const isDone = task.column === 'done';

  const handleClick = (e) => {
    if (!isDraggingKit) {
      onClick && onClick(task);
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      id={`task-card-${task._id}`}
      className="bg-white/75 backdrop-blur-xs border border-white/50 rounded-xl p-3.5 hover:bg-white/95 hover:shadow-md transition-all cursor-grab active:cursor-grabbing select-none relative group mb-2 flex flex-col gap-3"
      onClick={handleClick}
      {...attributes}
      {...listeners}
    >

      <div className="flex flex-wrap items-center gap-1.5 max-w-[80%]">
        {task.tags && task.tags.map((tag) => {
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

        {task.priority && (
          <span 
            className="text-[9px] font-semibold px-1.5 py-0.5 rounded-full"
            style={{ 
              backgroundColor: PRIORITY_COLORS[task.priority]?.bg || '#F3F4F6', 
              color: PRIORITY_COLORS[task.priority]?.text || '#374151' 
            }}
          >
            {PRIORITY_COLORS[task.priority]?.label || task.priority}
          </span>
        )}
      </div>

      <div>
        <h3 id={`task-title-${task._id}`} className={`text-xs font-semibold text-gray-900 leading-snug tracking-tight ${isDone ? 'line-through text-gray-400' : ''}`}>
          {task.title}
        </h3>
        {task.description && (
          <p className="text-[10px] text-gray-400 mt-1 line-clamp-2 leading-relaxed">
            {task.description}
          </p>
        )}
      </div>

      {task.checklist && task.checklist.length > 0 && (
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[9px] text-gray-400 font-medium">
            <span className="flex items-center gap-1">
              <CheckSquare size={10} />
              <span>
                {task.checklist.filter(item => item.done).length}/{task.checklist.length} subtasks
              </span>
            </span>
            <span>{pct}%</span>
          </div>
          <div className="h-1 bg-gray-100 rounded-full overflow-hidden">
            <div 
              className="h-full bg-[#3A5A4A] transition-all duration-300 rounded-full" 
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      )}

      <div className="flex items-center justify-between border-t border-gray-50 pt-2.5 mt-1">
        <div className="flex items-center gap-1 text-[9px] text-gray-400 font-medium">
          <Calendar size={11} />
          <span className={task.dueDate && new Date(task.dueDate) < new Date() && !isDone ? "text-rose-500 font-semibold" : ""}>
            {task.dueDate ? formatDate(task.dueDate) : 'No due date'}
          </span>
        </div>

        <div className="flex -space-x-1 overflow-hidden">
          {task.assignees && task.assignees.map((member) => (
            <img
              key={member._id}
              className="inline-block h-5 w-5 rounded-full ring-1 ring-white object-cover"
              src={member.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(member.name || '')}&background=534AB7&color=fff&bold=true`}
              alt={member.name}
              title={member.name}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
