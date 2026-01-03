import { motion } from 'framer-motion';
import { housekeepingTasks, rooms } from '@/lib/mock-data';
import { RoomStatusBadge } from '@/components/rooms/RoomStatusBadge';
import { Button } from '@/components/ui/button';
import { Plus, CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Housekeeping() {
  const dirtyRooms = rooms.filter(r => r.status === 'dirty');
  const cleaningRooms = rooms.filter(r => r.status === 'cleaning');

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-bold">Housekeeping</h1>
          <p className="text-muted-foreground">Manage room cleaning tasks and assignments</p>
        </div>
        <Button size="sm" className="gap-2">
          <Plus size={16} />
          Assign Task
        </Button>
      </motion.div>

      {/* Task Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card rounded-xl p-5 shadow-md border border-border/50"
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-status-dirty/10 flex items-center justify-center">
              <AlertTriangle size={24} className="text-status-dirty" />
            </div>
            <div>
              <p className="text-3xl font-bold">{dirtyRooms.length}</p>
              <p className="text-sm text-muted-foreground">Rooms to Clean</p>
            </div>
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="bg-card rounded-xl p-5 shadow-md border border-border/50"
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-status-cleaning/10 flex items-center justify-center">
              <Clock size={24} className="text-status-cleaning" />
            </div>
            <div>
              <p className="text-3xl font-bold">{cleaningRooms.length}</p>
              <p className="text-sm text-muted-foreground">In Progress</p>
            </div>
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card rounded-xl p-5 shadow-md border border-border/50"
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-status-available/10 flex items-center justify-center">
              <CheckCircle size={24} className="text-status-available" />
            </div>
            <div>
              <p className="text-3xl font-bold">8</p>
              <p className="text-sm text-muted-foreground">Completed Today</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Task List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="bg-card rounded-xl shadow-md border border-border/50 overflow-hidden"
      >
        <div className="p-4 border-b border-border">
          <h3 className="font-semibold">Active Tasks</h3>
        </div>
        <div className="divide-y divide-border">
          {housekeepingTasks.map((task, index) => (
            <motion.div
              key={task.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + index * 0.05 }}
              className="p-4 flex items-center justify-between hover:bg-muted/30 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-lg font-semibold text-primary">
                  {task.room.roomNumber}
                </div>
                <div>
                  <p className="font-medium">{task.room.roomType.name}</p>
                  <p className="text-sm text-muted-foreground">Floor {task.room.floor}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm font-medium">{task.assignedTo}</p>
                  <p className="text-xs text-muted-foreground capitalize">{task.status.replace('_', ' ')}</p>
                </div>
                <span className={cn(
                  'px-3 py-1 rounded-full text-xs font-medium',
                  task.priority === 'high' 
                    ? 'bg-status-dirty/15 text-status-dirty' 
                    : task.priority === 'medium'
                    ? 'bg-status-reserved/15 text-status-reserved'
                    : 'bg-muted text-muted-foreground'
                )}>
                  {task.priority}
                </span>
                <RoomStatusBadge status={task.room.status} />
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Rooms Needing Attention */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <h3 className="font-semibold mb-4">Rooms Needing Attention</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          {[...dirtyRooms, ...cleaningRooms].map((room, index) => (
            <motion.div
              key={room.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.35 + index * 0.03 }}
              className={cn(
                'p-4 rounded-lg border text-center cursor-pointer transition-all hover:shadow-md',
                room.status === 'dirty' 
                  ? 'border-status-dirty/30 bg-status-dirty/5 hover:border-status-dirty/50' 
                  : 'border-status-cleaning/30 bg-status-cleaning/5 hover:border-status-cleaning/50'
              )}
            >
              <p className="text-xl font-bold">{room.roomNumber}</p>
              <p className="text-xs text-muted-foreground mb-2">{room.roomType.name}</p>
              <RoomStatusBadge status={room.status} size="sm" />
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
