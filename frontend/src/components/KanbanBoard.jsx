import React from 'react';
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  useDroppable,
  rectIntersection,
} from '@dnd-kit/core';
import { COLUMNS } from '../utils/constants.js';
import ColumnHeader from './ColumnHeader.jsx';
import TaskCard from './TaskCard.jsx';

function ColumnDropZone({ columnId, children, onAddTask, col, taskCount }) {
  const { setNodeRef, isOver } = useDroppable({
    id: columnId,
  });

  return (
    <div
      ref={setNodeRef}
      className={`flex flex-col glass-nordic p-3 rounded-2xl border min-h-[300px] w-full transition-all ${isOver ? 'border-[#3A5A4A] bg-[#3A5A4A]/5' : ''}`}
    >
      <ColumnHeader
        columnId={col.id}
        title={col.title}
        color={col.color}
        count={taskCount}
        onAddTask={onAddTask}
      />

      <div className="flex-1 overflow-y-auto space-y-2.5 min-h-[200px]">
        {children}
      </div>
    </div>
  );
}

export default function KanbanBoard({ tasks = [], onTaskClick, onAddTask, onMoveTask }) {
  const [activeId, setActiveId] = React.useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 10,
      },
    })
  );

  const handleDragStart = (event) => {
    setActiveId(event.active.id);
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    const isColumn = COLUMNS.some(col => col.id === overId);

    const draggedTask = tasks.find(t => t._id === activeId);

    if (!draggedTask) return;

    let destinationColumn = draggedTask.column;
    let targetOrder = draggedTask.order;

    if (isColumn) {
      destinationColumn = overId;
      const colTasks = tasks.filter(t => t.column === overId);
      targetOrder = colTasks.length;
    } else {
      const targetTask = tasks.find(t => t._id === overId);
      if (targetTask) {
        destinationColumn = targetTask.column;
        targetOrder = targetTask.order;
      }
    }

    if (draggedTask.column !== destinationColumn || draggedTask.order !== targetOrder) {
      onMoveTask && onMoveTask({
        id: draggedTask._id,
        column: destinationColumn,
        order: targetOrder,
      });
    }
  };

  const activeTask = tasks.find(t => t._id === activeId);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={rectIntersection}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 overflow-x-auto select-none py-1 min-h-[500px]">
        {COLUMNS.map((col) => {
          const colTasks = tasks
            .filter((t) => t.column === col.id)
            .sort((a, b) => (a.order || 0) - (b.order || 0));

          return (
            <ColumnDropZone
              key={col.id}
              columnId={col.id}
              onAddTask={onAddTask}
              col={col}
              taskCount={colTasks.length}
            >
              {colTasks.length === 0 ? (
                <div className="h-28 flex items-center justify-center border border-dashed border-white/30 rounded-xl text-[10px] text-gray-400 font-medium">
                  Drop tasks here
                </div>
              ) : (
                colTasks.map((task) => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    onClick={onTaskClick}
                  />
                ))
              )}
            </ColumnDropZone>
          );
        })}
      </div>

      <DragOverlay>
        {activeTask ? (
          <div className="opacity-90 rotate-1 scale-105 shadow-2xl">
            <TaskCard task={activeTask} onClick={() => {}} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}