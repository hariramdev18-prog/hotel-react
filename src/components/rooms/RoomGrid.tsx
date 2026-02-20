import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  RefreshCw,
  Edit,
  Trash2,
  BedDouble,
  Users,
  IndianRupee,
  Wifi,
  Wind,
  Droplets,
  Car,
  Phone,
  RollerCoaster,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import { RoomCard } from "./RoomCard";
import { roomAPI } from "@/services/api";

const STATUSES = [
  { value: "available", label: "Available", color: "bg-green-500" },
  { value: "checked_in", label: "Checked In", color: "bg-blue-500" },
  { value: "reserved", label: "Reserved", color: "bg-yellow-500" },
  { value: "dirty", label: "Dirty", color: "bg-red-500" },
  { value: "cleaning", label: "Cleaning", color: "bg-purple-500" },
  { value: "maintenance", label: "Maintenance", color: "bg-gray-500" },
];

export function RoomGrid() {
  const { hasPermission, user } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [roomTypes, setRoomTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [statusDistribution, setStatusDistribution] = useState([]);

  const [formData, setFormData] = useState({
    room_number: "",
    floor: "1",
    room_type_id: "",
    status: "available",
  });

  const canEdit = hasPermission("rooms.edit");
  const canCreate = hasPermission("rooms.create");
  const canDelete = hasPermission("rooms.delete");

  useEffect(() => {
    fetchRoomTypes();
    fetchRooms();
  }, []);

  const fetchRoomTypes = async () => {
    try {
      const response = await roomAPI.getRoomTypes();
      const resdata = await response.data;
      const { data } = resdata;

      setRoomTypes(data);

      // Set default room_type_id only if we don't have one
      if (data.length > 0 && !formData.room_type_id) {
        setFormData((prev) => ({
          ...prev,
          room_type_id: String(data[0].id),
        }));
      }
    } catch (err) {
      toast.error("Failed to fetch room types");
      console.error(err);
    }
  };

  const fetchRooms = async () => {
    setLoading(true);
    try {
      const response = await roomAPI.getAll();
      const resdata = await response.data;
      const { data } = resdata;

      console.log("Rooms", data);

      // Calculate status distribution
      const distribution = STATUSES.map((status) => {
        const count = data.filter(
          (room) => room.status === status.value,
        ).length;
        return {
          value: status.value,
          label: status.label,
          color: status.color,
          count: count,
        };
      }).filter((item) => item.count > 0); // Only show statuses that have rooms
      console.log(distribution);

      setRooms(data || []);
      setStatusDistribution(distribution);
      console.log("Status distribution:", distribution);
    } catch (error) {
      toast.error("Failed to fetch rooms");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate that room_type_id is selected
    if (!formData.room_type_id) {
      toast.error("Please select a room type");
      return;
    }

    try {
      const url = editingRoom
        ? `http://localhost:8000/api/admin/rooms/${editingRoom.id}`
        : "http://localhost:8000/api/admin/rooms";

      const method = editingRoom ? "PUT" : "POST";

      const payload = {
        ...formData,
        room_type_id: parseInt(formData.room_type_id),
        floor: formData.floor,
      };

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (data.success) {
        toast.success(editingRoom ? "Room updated!" : "Room created!");
        fetchRooms();
        setIsDialogOpen(false);
        resetForm();
      } else {
        toast.error(data.message || "Operation failed");
        if (data.errors) {
          console.error("Validation errors:", data.errors);
        }
      }
    } catch (error) {
      console.error("Submit error:", error);
      toast.error(`Something went wrong: ${error.message}`);
    }
  };

  const handleDelete = async (roomId) => {
    try {
      const response = await fetch(
        `http://localhost:8000/api/admin/rooms/${roomId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
          },
        },
      );

      const data = await response.json();

      if (data.success) {
        toast.success("Room deleted!");
        fetchRooms();
      } else {
        toast.error(data.message || "Delete failed");
      }
    } catch (error) {
      toast.error("Failed to delete room");
    }
  };

  const openEditDialog = (room) => {
    setEditingRoom(room);
    setFormData({
      room_number: room.room_number,
      floor: String(room.floor),
      room_type_id: String(room.room_type_id),
      status: room.status,
    });
    setIsDialogOpen(true);
  };

  const resetForm = () => {
    setEditingRoom(null);
    setFormData({
      room_number: "",
      floor: "1",
      room_type_id: roomTypes[0]?.id ? String(roomTypes[0].id) : "",
      status: "available",
    });
  };

  const filteredRooms =
    filterStatus === "all"
      ? rooms
      : rooms.filter((room) => room.status === filterStatus);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <RefreshCw className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Room Management</h1>
          <p className="text-muted-foreground">
            Manage all hotel rooms (Total: {rooms.length} rooms)
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={fetchRooms}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={resetForm}>
                <Plus className="h-4 w-4 mr-2" />
                Add Room
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {editingRoom ? "Edit Room" : "Add New Room"}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label>Room Number</Label>
                  <Input
                    value={formData.room_number}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        room_number: e.target.value,
                      })
                    }
                    placeholder="e.g., 101"
                    required
                  />
                </div>
                <div>
                  <Label>Floor</Label>
                  <Select
                    value={formData.floor}
                    onValueChange={(val) =>
                      setFormData({ ...formData, floor: val })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[1, 2, 3, 4, 5].map((f) => (
                        <SelectItem key={f} value={f.toString()}>
                          Floor {f}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Room Type</Label>
                  {roomTypes.length === 0 ? (
                    <div className="text-sm text-muted-foreground p-2">
                      Loading room types...
                    </div>
                  ) : (
                    <Select
                      value={formData.room_type_id}
                      onValueChange={(val) =>
                        setFormData({
                          ...formData,
                          room_type_id: val,
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select room type" />
                      </SelectTrigger>
                      <SelectContent>
                        {roomTypes.map((type) => (
                          <SelectItem key={type.id} value={String(type.id)}>
                            {type.name} - ₹{type.price_per_night} (
                            {type.capacity} guests)
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>
                <div>
                  <Label>Status</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(val) =>
                      setFormData({ ...formData, status: val })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUSES.map((status) => (
                        <SelectItem key={status.value} value={status.value}>
                          {status.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsDialogOpen(false)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1"
                    disabled={roomTypes.length === 0}
                  >
                    {editingRoom ? "Update" : "Create"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Status Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <Card
          className="cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => setFilterStatus("all")}
        >
          <CardContent className="p-4 text-center">
            <div className="w-3 h-3 rounded-full bg-gray-400 mx-auto mb-2" />
            <p className="text-2xl font-bold">{rooms.length}</p>
            <p className="text-xs text-muted-foreground">All Rooms</p>
          </CardContent>
        </Card>
        {statusDistribution.map((item, index) => (
          <motion.div
            key={item.value}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <Card
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => setFilterStatus(item.value)}
            >
              <CardContent className="p-4 text-center">
                <div
                  className={cn(
                    "w-3 h-3 rounded-full mx-auto mb-2",
                    item.color,
                  )}
                />
                <p className="text-2xl font-bold">{item.count}</p>
                <p className="text-xs text-muted-foreground capitalize">
                  {item.label}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        <Button
          variant={filterStatus === "all" ? "default" : "outline"}
          onClick={() => setFilterStatus("all")}
          size="sm"
        >
          All
        </Button>
        {STATUSES.map((status) => (
          <Button
            key={status.value}
            variant={filterStatus === status.value ? "default" : "outline"}
            onClick={() => setFilterStatus(status.value)}
            size="sm"
          >
            {status.label}
          </Button>
        ))}
      </div>

      {/* Rooms Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredRooms.map((room, index) => (
          <RoomCard
            key={room.id}
            room={room}
            onDelete={handleDelete}
            onClick={() => openEditDialog(room)}
            canDelete={canDelete}
            canEdit={canEdit}
          />
        ))}
      </div>

      {filteredRooms.length === 0 && (
        <div className="text-center py-12">
          <BedDouble className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <p className="text-lg text-muted-foreground">No rooms found</p>
        </div>
      )}
    </div>
  );
}
