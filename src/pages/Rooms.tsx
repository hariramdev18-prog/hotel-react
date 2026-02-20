import { motion } from "framer-motion";
import { RoomGrid } from "@/components/rooms/RoomGrid";
import { Button } from "@/components/ui/button";
import { Plus, Download, RefreshCw } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

export default function Rooms() {
  const { user } = useAuth();

  const canCreate = user.role === "admin";
  return (
    <div className="space-y-6">
      {/* Page Header */}

      {/* Room Grid */}
      <RoomGrid />
    </div>
  );
}
