import { TaskCard } from './TaskCard';
import type { TaskStatus, TaskWire } from '@shared/types/api';
import { Droppable, Draggable } from 'react-beautiful-dnd';
import type {
  DroppableProvided,
  DroppableStateSnapshot,
  DraggableProvided,
  DraggableStateSnapshot,
} from 'react-beautiful-dnd';

interface TaskColumnProps {
  title: string;
  status: TaskStatus;
  count?: number;
  tasks: TaskWire[];
  canDragTask: (t: TaskWire) => boolean;
}

export const TaskColumn: React.FC<TaskColumnProps> = ({
  title,
  status,
  count = 0,
  tasks,
  canDragTask,
}: TaskColumnProps) => {
  return (
    <section className={`card flex min-h-[200px] flex-col`}>
      <header className="flex items-center justify-between border-b px-3 py-2">
        <h2 className="text-sm font-semibold text-gray-800">{title}</h2>
        <span className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-700">{count}</span>
      </header>
      <Droppable
        droppableId={status}
        isDropDisabled={false}
        isCombineEnabled={false}
        ignoreContainerClipping={false}
        direction="vertical"
      >
        {(dropProvided: DroppableProvided, dropSnapshot: DroppableStateSnapshot) => (
          <div
            ref={dropProvided.innerRef}
            {...dropProvided.droppableProps}
            className={`flex-1 p-3 flex flex-col gap-2 ${dropSnapshot.isDraggingOver ? 'ring-2 ring-primary-500' : ''}`}
          >
            {tasks.map((task, taskIndex) => (
              <Draggable
                draggableId={task.taskId}
                index={taskIndex}
                key={task.taskId}
                isDragDisabled={canDragTask ? !canDragTask(task) : false}
              >
                {(dragProvided: DraggableProvided, dragSnapshot: DraggableStateSnapshot) => (
                  <div
                    ref={dragProvided.innerRef}
                    {...dragProvided.draggableProps}
                    {...dragProvided.dragHandleProps}
                    className={`transition ${dragSnapshot.isDragging ? 'opacity-80' : ''}`}
                    style={dragProvided.draggableProps.style as React.CSSProperties}
                  >
                    <TaskCard task={task} />
                  </div>
                )}
              </Draggable>
            ))}
            {dropProvided.placeholder}
          </div>
        )}
      </Droppable>
    </section>
  );
};
