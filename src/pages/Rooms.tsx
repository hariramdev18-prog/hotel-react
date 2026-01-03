import { motion } from 'framer-motion';
import { RoomGrid } from '@/components/rooms/RoomGrid';
import { Button } from '@/components/ui/button';
import { Plus, Download, RefreshCw } from 'lucide-react';

export default function Rooms() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-bold">Room Management</h1>
          <p className="text-muted-foreground">Monitor and manage all hotel rooms</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-2">
            <RefreshCw size={16} />
            Refresh
          </Button>
          <Button variant="outline" size="sm" className="gap-2">
            <Download size={16} />
            Export
          </Button>
          <Button size="sm" className="gap-2">
            <Plus size={16} />
            Add Room
          </Button>
        </div>
      </motion.div>

      {/* Room Grid */}
      <RoomGrid />
    </div>
  );
}
