import { useState, useEffect, useCallback, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Loader2,
  UserPlus,
  CheckCircle2,
  AlertCircle,
  User,
  Calendar,
  CreditCard,
  Phone,
  Mail,
  FileText,
  BedDouble,
  Users,
  MapPin,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { roomAPI, guestAPI, bookingAPI } from "@/services/api";
import PaymentGatewayDialog from "../PaymentGatewayDialog";

// Types
interface GuestForm {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  id_proof_type: string;
  id_proof_number: string;
  address: string;
  city: string;
}

interface BookingForm {
  check_in_date: string;
  check_out_date: string;
  room_type_id: number;
  room_ids: number[];
  number_of_guests: number;
  payment_method: string;
  paid_amount: number;
}

interface BookingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  roomTypes: any[];
  onSuccess?: () => void;
  trigger?: React.ReactNode;
}

interface StepCompletion {
  guest: boolean;
  room: boolean;
  payment: boolean;
}

type TabValue = "guest" | "room" | "payment";

// Constants
const ID_PROOF_PATTERNS: Record<string, RegExp> = {
  aadhaar: /^\d{12}$/,
  passport: /^[A-Z]\d{7}$/,
  driving_license: /^[A-Z]{2}\d{13}$/,
  voter_id: /^[A-Z]{3}\d{7}$/,
};

const ID_PROOF_OPTIONS = [
  { value: "aadhaar", label: "Aadhaar Card" },
  { value: "passport", label: "Passport" },
  { value: "driving_license", label: "Driving License" },
  { value: "voter_id", label: "Voter ID" },
];

const PAYMENT_METHODS = [
  { value: "cash", label: "Cash" },
  { value: "upi", label: "UPI" },
  { value: "card", label: "Credit/Debit Card" },
  { value: "online", label: "Online Transfer" },
];

const GUEST_OPTIONS = [1, 2, 3, 4, 5, 6];

const INITIAL_GUEST_FORM: GuestForm = {
  first_name: "",
  last_name: "",
  phone: "",
  email: "",
  id_proof_type: "",
  id_proof_number: "",
  address: "",
  city: "",
};

const INITIAL_BOOKING_FORM: BookingForm = {
  check_in_date: new Date().toISOString().split("T")[0],
  check_out_date: "",
  room_type_id: 0,
  room_ids: [],
  number_of_guests: 1,
  payment_method: "cash",
  paid_amount: 0,
};

const INITIAL_STEP_COMPLETION: StepCompletion = {
  guest: false,
  room: false,
  payment: false,
};

// Utility Functions
const validateEmail = (email: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

const validatePhone = (phone: string): boolean => {
  return /^\d{10}$/.test(phone.replace(/\s/g, ""));
};

const validateIdFormat = (type: string, number: string): boolean => {
  const pattern = ID_PROOF_PATTERNS[type];
  return pattern ? pattern.test(number) : false;
};

const calculateNights = (checkIn: string, checkOut: string): number => {
  if (!checkOut || !checkIn) return 0;
  const nights = Math.ceil(
    (new Date(checkOut).getTime() - new Date(checkIn).getTime()) /
      (1000 * 60 * 60 * 24),
  );
  return Math.max(0, nights);
};

// Main Component
export default function BookingDialog({
  open,
  onOpenChange,
  roomTypes,
  onSuccess,
  trigger,
}: BookingDialogProps) {
  const [loading, setLoading] = useState(false);
  const [availableRooms, setAvailableRooms] = useState<any[]>([]);
  const [localRoomTypes, setLocalRoomTypes] = useState<any[]>([]);
  const [loadingRooms, setLoadingRooms] = useState(false);
  const [loadingRoomTypes, setLoadingRoomTypes] = useState(false);
  const [selectedTab, setSelectedTab] = useState<TabValue>("guest");
  const [idValidation, setIdValidation] = useState({
    isValid: false,
    message: "",
  });
  const [validatingId, setValidatingId] = useState(false);
  const [completedSteps, setCompletedSteps] = useState<StepCompletion>(
    INITIAL_STEP_COMPLETION,
  );
  const [guestForm, setGuestForm] = useState<GuestForm>(INITIAL_GUEST_FORM);
  const [bookingForm, setBookingForm] =
    useState<BookingForm>(INITIAL_BOOKING_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentGuestId, setCurrentGuestId] = useState(null);

  // Fetch room types from API
  const fetchRoomTypes = useCallback(async () => {
    setLoadingRoomTypes(true);
    try {
      const response = await roomAPI.getRoomTypes();
      const types = response.data.room_types || response.data || [];
      setLocalRoomTypes(types);
    } catch (error) {
      console.error("Failed to load room types:", error);
      toast.error("Failed to load room types");
      setLocalRoomTypes([]);
    } finally {
      setLoadingRoomTypes(false);
    }
  }, []);

  useEffect(() => {
    if (open) {
      if (Array.isArray(roomTypes) && roomTypes.length > 0) {
        setLocalRoomTypes(roomTypes);
      } else {
        fetchRoomTypes();
      }
    }
  }, [open, roomTypes, fetchRoomTypes]);

  // Computed Values
  const totalAmount = useMemo(() => {
    if (!bookingForm.room_type_id || bookingForm.room_ids.length === 0) {
      return 0;
    }

    const roomTypesArray =
      Array.isArray(localRoomTypes) && localRoomTypes.length > 0
        ? localRoomTypes
        : Array.isArray(roomTypes)
          ? roomTypes
          : [];

    const roomType = roomTypesArray.find(
      (rt) => rt.id === bookingForm.room_type_id,
    );

    if (!roomType) return 0;

    const nights = calculateNights(
      bookingForm.check_in_date,
      bookingForm.check_out_date,
    );

    // Handle multiple possible property names for price
    const pricePerNight =
      roomType.price_per_night || roomType.base_price || roomType.price || 0;
    const calculatedTotal =
      pricePerNight * bookingForm.room_ids.length * nights;

    return calculatedTotal;
  }, [
    bookingForm.room_type_id,
    bookingForm.room_ids,
    bookingForm.check_in_date,
    bookingForm.check_out_date,
    localRoomTypes,
    roomTypes,
  ]);

  const pendingAmount = useMemo(() => {
    const pending = Math.max(0, totalAmount - (bookingForm.paid_amount || 0));
    return pending;
  }, [totalAmount, bookingForm.paid_amount]);

  const numberOfNights = useMemo(() => {
    return calculateNights(
      bookingForm.check_in_date,
      bookingForm.check_out_date,
    );
  }, [bookingForm.check_in_date, bookingForm.check_out_date]);

  // Load available rooms
  const loadAvailableRooms = useCallback(async () => {
    const { room_type_id, check_in_date, check_out_date } = bookingForm;

    if (!room_type_id || !check_in_date || !check_out_date) {
      setAvailableRooms([]);
      return;
    }

    setLoadingRooms(true);

    try {
      const response = await bookingAPI.availableRooms({
        room_type_id,
        check_in_date,
        check_out_date,
      });

      const data = response.data;
      const rooms = data?.data ?? data?.rooms ?? data?.available_rooms ?? [];

      setAvailableRooms(rooms);

      if (rooms.length === 0) {
        toast.info("No available rooms for selected dates");
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load available rooms";

      console.error("Error loading rooms:", err);
      toast.error(message);
      setAvailableRooms([]);
    } finally {
      setLoadingRooms(false);
    }
  }, [
    bookingForm.room_type_id,
    bookingForm.check_in_date,
    bookingForm.check_out_date,
  ]);

  // Validation Functions
  const validateIdProof = useCallback(async (type: string, number: string) => {
    if (!type || !number || number.length < 4) {
      setIdValidation({ isValid: false, message: "" });
      return;
    }

    setValidatingId(true);
    try {
      const isValid = validateIdFormat(type, number);
      setIdValidation({
        isValid,
        message: isValid ? "ID format is valid" : "Invalid ID format",
      });
    } catch (error) {
      setIdValidation({
        isValid: false,
        message: "Unable to validate ID",
      });
    } finally {
      setValidatingId(false);
    }
  }, []);

  const validateGuestDetails = useCallback((): boolean => {
    const newErrors: Record<string, string> = {};

    if (!guestForm.first_name.trim()) {
      newErrors.first_name = "First name is required";
    }
    if (!guestForm.last_name.trim()) {
      newErrors.last_name = "Last name is required";
    }
    if (!guestForm.phone.trim() || !validatePhone(guestForm.phone)) {
      newErrors.phone = "Valid 10-digit phone number required";
    }
    if (guestForm.email && !validateEmail(guestForm.email)) {
      newErrors.email = "Invalid email format";
    }
    if (!guestForm.id_proof_type) {
      newErrors.id_proof_type = "ID proof type is required";
    }
    if (!guestForm.id_proof_number.trim()) {
      newErrors.id_proof_number = "ID proof number is required";
    }
    if (!idValidation.isValid) {
      newErrors.id_validation = "Please verify ID proof";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [guestForm, idValidation.isValid]);

  const validateRoomSelection = useCallback((): boolean => {
    const newErrors: Record<string, string> = {};

    if (!bookingForm.check_in_date) {
      newErrors.check_in_date = "Check-in date is required";
    }
    if (!bookingForm.check_out_date) {
      newErrors.check_out_date = "Check-out date is required";
    }
    if (
      bookingForm.check_out_date &&
      bookingForm.check_in_date &&
      new Date(bookingForm.check_out_date) <=
        new Date(bookingForm.check_in_date)
    ) {
      newErrors.check_out_date = "Check-out must be after check-in";
    }
    if (!bookingForm.room_type_id) {
      newErrors.room_type_id = "Room type is required";
    }
    if (bookingForm.room_ids.length === 0) {
      newErrors.room_ids = "Please select at least one room";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [bookingForm]);

  const validatePayment = useCallback((): boolean => {
    const newErrors: Record<string, string> = {};

    if (!bookingForm.payment_method) {
      newErrors.payment_method = "Payment method is required";
    }
    if (bookingForm.paid_amount < 0) {
      newErrors.paid_amount = "Invalid amount";
    }
    if (bookingForm.paid_amount > totalAmount) {
      newErrors.paid_amount = "Paid amount cannot exceed total amount";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [bookingForm.payment_method, bookingForm.paid_amount, totalAmount]);

  // Event Handlers
  const handleNext = useCallback(async () => {
    setErrors({});

    if (selectedTab === "guest") {
      if (validateGuestDetails()) {
        try {
          setIsSubmitting(true);
          const response = await guestAPI.create(guestForm);
          const guestId =
            response.data.data?.id ||
            response.data.id ||
            response.data.guest_id;

          setCurrentGuestId(guestId);
          setCompletedSteps((prev) => ({ ...prev, guest: true }));
          setSelectedTab("room");
          toast.success("Guest details saved");
        } catch (error: any) {
          if (error.response?.status === 422) {
            setErrors(error.response.data.errors || {});
            toast.error("Please fix the validation errors");
          } else {
            toast.error("Failed to create guest. Please try again.");
          }
        } finally {
          setIsSubmitting(false);
        }
      }
    } else if (selectedTab === "room") {
      if (validateRoomSelection()) {
        setCompletedSteps((prev) => ({ ...prev, room: true }));
        setSelectedTab("payment");
      }
    }
  }, [selectedTab, validateGuestDetails, validateRoomSelection, guestForm]);

  const handleSubmit = useCallback(async () => {
    if (!validatePayment()) return;

    setLoading(true);
    try {
      const payload = {
        guest_id: currentGuestId,
        check_in_date: bookingForm.check_in_date,
        check_out_date: bookingForm.check_out_date,
        room_type_id: bookingForm.room_type_id,
        room_ids: bookingForm.room_ids,
        number_of_guests: Number(bookingForm.number_of_guests),
        payment_method: bookingForm.payment_method,
        paid_amount: Number(bookingForm.paid_amount),
      };

      const response = await bookingAPI.create(payload);
      const data = response.data;

      toast.success(data.message || "Booking created successfully!");
      onOpenChange(false);
      resetForms();
      onSuccess?.();
    } catch (error: any) {
      console.error("Booking error:", error);
      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Failed to create booking",
      );
    } finally {
      setLoading(false);
    }
  }, [validatePayment, currentGuestId, bookingForm, onOpenChange, onSuccess]);

  const handleRoomToggle = useCallback((roomId: number) => {
    setBookingForm((prev) => ({
      ...prev,
      room_ids: prev.room_ids.includes(roomId)
        ? prev.room_ids.filter((id) => id !== roomId)
        : [...prev.room_ids, roomId],
    }));
  }, []);

  const resetForms = useCallback(() => {
    setGuestForm(INITIAL_GUEST_FORM);
    setBookingForm(INITIAL_BOOKING_FORM);
    setAvailableRooms([]);
    setSelectedTab("guest");
    setCompletedSteps(INITIAL_STEP_COMPLETION);
    setIdValidation({ isValid: false, message: "" });
    setErrors({});
    setCurrentGuestId(null);
  }, []);

  // Effects
  useEffect(() => {
    if (guestForm.id_proof_type && guestForm.id_proof_number) {
      const debounce = setTimeout(() => {
        validateIdProof(guestForm.id_proof_type, guestForm.id_proof_number);
      }, 500);
      return () => clearTimeout(debounce);
    }
  }, [guestForm.id_proof_type, guestForm.id_proof_number, validateIdProof]);

  useEffect(() => {
    if (
      bookingForm.room_type_id &&
      bookingForm.check_in_date &&
      bookingForm.check_out_date
    ) {
      loadAvailableRooms();
    }
  }, [
    bookingForm.room_type_id,
    bookingForm.check_in_date,
    bookingForm.check_out_date,
    loadAvailableRooms,
  ]);

  // Render Functions
  const renderProgressIndicator = () => (
    <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-slate-50 to-slate-100 rounded-lg border border-slate-200">
      <div className="flex items-center gap-3">
        <div
          className={`flex items-center justify-center w-8 h-8 rounded-full ${
            completedSteps.guest
              ? "bg-green-500"
              : selectedTab === "guest"
                ? "bg-blue-500"
                : "bg-slate-300"
          }`}
        >
          {completedSteps.guest ? (
            <CheckCircle2 className="text-white" size={18} />
          ) : (
            <span className="text-white text-sm font-semibold">1</span>
          )}
        </div>
        <span
          className={`font-medium text-sm ${
            completedSteps.guest
              ? "text-green-700"
              : selectedTab === "guest"
                ? "text-blue-700"
                : "text-slate-500"
          }`}
        >
          Guest
        </span>
      </div>

      <div className="h-0.5 flex-1 bg-slate-300 mx-4" />

      <div className="flex items-center gap-3">
        <div
          className={`flex items-center justify-center w-8 h-8 rounded-full ${
            completedSteps.room
              ? "bg-green-500"
              : selectedTab === "room"
                ? "bg-blue-500"
                : "bg-slate-300"
          }`}
        >
          {completedSteps.room ? (
            <CheckCircle2 className="text-white" size={18} />
          ) : (
            <span className="text-white text-sm font-semibold">2</span>
          )}
        </div>
        <span
          className={`font-medium text-sm ${
            completedSteps.room
              ? "text-green-700"
              : selectedTab === "room"
                ? "text-blue-700"
                : "text-slate-500"
          }`}
        >
          Room
        </span>
      </div>

      <div className="h-0.5 flex-1 bg-slate-300 mx-4" />

      <div className="flex items-center gap-3">
        <div
          className={`flex items-center justify-center w-8 h-8 rounded-full ${
            completedSteps.payment
              ? "bg-green-500"
              : selectedTab === "payment"
                ? "bg-blue-500"
                : "bg-slate-300"
          }`}
        >
          {completedSteps.payment ? (
            <CheckCircle2 className="text-white" size={18} />
          ) : (
            <span className="text-white text-sm font-semibold">3</span>
          )}
        </div>
        <span
          className={`font-medium text-sm ${
            completedSteps.payment
              ? "text-green-700"
              : selectedTab === "payment"
                ? "text-blue-700"
                : "text-slate-500"
          }`}
        >
          Payment
        </span>
      </div>
    </div>
  );

  const renderGuestTab = () => (
    <TabsContent value="guest" className="space-y-6 mt-6">
      <div className="space-y-5">
        {/* Basic Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-2">
            <Label className="text-sm font-medium flex items-center gap-2">
              <User size={16} className="text-slate-500" />
              First Name <span className="text-red-500">*</span>
            </Label>
            <Input
              placeholder="Enter first name"
              value={guestForm.first_name}
              onChange={(e) =>
                setGuestForm({ ...guestForm, first_name: e.target.value })
              }
              className={`h-11 ${errors.first_name ? "border-red-500" : ""}`}
            />
            {errors.first_name && (
              <p className="text-xs text-red-600 flex items-center gap-1">
                <AlertCircle size={12} /> {errors.first_name}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium flex items-center gap-2">
              <User size={16} className="text-slate-500" />
              Last Name <span className="text-red-500">*</span>
            </Label>
            <Input
              placeholder="Enter last name"
              value={guestForm.last_name}
              onChange={(e) =>
                setGuestForm({ ...guestForm, last_name: e.target.value })
              }
              className={`h-11 ${errors.last_name ? "border-red-500" : ""}`}
            />
            {errors.last_name && (
              <p className="text-xs text-red-600 flex items-center gap-1">
                <AlertCircle size={12} /> {errors.last_name}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium flex items-center gap-2">
              <Phone size={16} className="text-slate-500" />
              Phone Number <span className="text-red-500">*</span>
            </Label>
            <Input
              placeholder="10-digit mobile number"
              value={guestForm.phone}
              onChange={(e) =>
                setGuestForm({ ...guestForm, phone: e.target.value })
              }
              className={`h-11 ${errors.phone ? "border-red-500" : ""}`}
            />
            {errors.phone && (
              <p className="text-xs text-red-600 flex items-center gap-1">
                <AlertCircle size={12} /> {errors.phone}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium flex items-center gap-2">
              <Mail size={16} className="text-slate-500" />
              Email <span className="text-slate-400 text-xs">(Optional)</span>
            </Label>
            <Input
              type="email"
              placeholder="guest@example.com"
              value={guestForm.email}
              onChange={(e) =>
                setGuestForm({ ...guestForm, email: e.target.value })
              }
              className={`h-11 ${errors.email ? "border-red-500" : ""}`}
            />
            {errors.email && (
              <p className="text-xs text-red-600 flex items-center gap-1">
                <AlertCircle size={12} /> {errors.email}
              </p>
            )}
          </div>
        </div>

        {/* ID Proof */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-2">
            <Label className="text-sm font-medium flex items-center gap-2">
              <FileText size={16} className="text-slate-500" />
              ID Proof Type <span className="text-red-500">*</span>
            </Label>
            <Select
              value={guestForm.id_proof_type}
              onValueChange={(value) =>
                setGuestForm({ ...guestForm, id_proof_type: value })
              }
            >
              <SelectTrigger
                className={`h-11 ${errors.id_proof_type ? "border-red-500" : ""}`}
              >
                <SelectValue placeholder="Select ID type" />
              </SelectTrigger>
              <SelectContent>
                {ID_PROOF_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.id_proof_type && (
              <p className="text-xs text-red-600 flex items-center gap-1">
                <AlertCircle size={12} /> {errors.id_proof_type}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium flex items-center gap-2">
              <FileText size={16} className="text-slate-500" />
              ID Proof Number <span className="text-red-500">*</span>
            </Label>
            <div className="relative">
              <Input
                placeholder="Enter ID number"
                value={guestForm.id_proof_number}
                onChange={(e) =>
                  setGuestForm({
                    ...guestForm,
                    id_proof_number: e.target.value,
                  })
                }
                className={`h-11 pr-10 ${
                  errors.id_proof_number ? "border-red-500" : ""
                }`}
              />
              {validatingId && (
                <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-slate-400" />
              )}
            </div>
            {errors.id_proof_number && (
              <p className="text-xs text-red-600 flex items-center gap-1">
                <AlertCircle size={12} /> {errors.id_proof_number}
              </p>
            )}
          </div>
        </div>

        {/* Address */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-2">
            <Label className="text-sm font-medium flex items-center gap-2">
              <MapPin size={16} className="text-slate-500" />
              Address <span className="text-slate-400 text-xs">(Optional)</span>
            </Label>
            <Input
              placeholder="Enter address"
              value={guestForm.address}
              onChange={(e) =>
                setGuestForm({ ...guestForm, address: e.target.value })
              }
              className="h-11"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium flex items-center gap-2">
              <MapPin size={16} className="text-slate-500" />
              City <span className="text-slate-400 text-xs">(Optional)</span>
            </Label>
            <Input
              placeholder="Enter city"
              value={guestForm.city}
              onChange={(e) =>
                setGuestForm({ ...guestForm, city: e.target.value })
              }
              className="h-11"
            />
          </div>
        </div>

        {/* Validation Alert */}
        {guestForm.id_proof_type &&
          guestForm.id_proof_number &&
          !validatingId && (
            <Alert
              className={`border-l-4 ${
                idValidation.isValid
                  ? "border-l-green-500 bg-green-50/50"
                  : "border-l-red-500 bg-red-50/50"
              }`}
            >
              <AlertCircle
                className={
                  idValidation.isValid ? "text-green-600" : "text-red-600"
                }
                size={18}
              />
              <AlertDescription
                className={`ml-2 ${
                  idValidation.isValid ? "text-green-800" : "text-red-800"
                }`}
              >
                {idValidation.message}
              </AlertDescription>
            </Alert>
          )}
      </div>

      <div className="flex justify-end pt-4 border-t">
        <Button
          onClick={handleNext}
          disabled={isSubmitting}
          className="px-8 h-11 font-medium"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            "Next: Room Selection"
          )}
        </Button>
      </div>
    </TabsContent>
  );

  const renderRoomTab = () => (
    <TabsContent value="room" className="space-y-6 mt-6">
      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-2">
            <Label className="text-sm font-medium flex items-center gap-2">
              <Calendar size={16} className="text-slate-500" />
              Check-in Date <span className="text-red-500">*</span>
            </Label>
            <Input
              type="date"
              value={bookingForm.check_in_date}
              min={new Date().toISOString().split("T")[0]}
              onChange={(e) =>
                setBookingForm({
                  ...bookingForm,
                  check_in_date: e.target.value,
                  room_ids: [],
                })
              }
              className={`h-11 ${errors.check_in_date ? "border-red-500" : ""}`}
            />
            {errors.check_in_date && (
              <p className="text-xs text-red-600 flex items-center gap-1">
                <AlertCircle size={12} />
                {errors.check_in_date}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium flex items-center gap-2">
              <Calendar size={16} className="text-slate-500" />
              Check-out Date <span className="text-red-500">*</span>
            </Label>
            <Input
              type="date"
              value={bookingForm.check_out_date}
              min={bookingForm.check_in_date}
              onChange={(e) =>
                setBookingForm({
                  ...bookingForm,
                  check_out_date: e.target.value,
                  room_ids: [],
                })
              }
              className={`h-11 ${
                errors.check_out_date ? "border-red-500" : ""
              }`}
            />
            {errors.check_out_date && (
              <p className="text-xs text-red-600 flex items-center gap-1">
                <AlertCircle size={12} />
                {errors.check_out_date}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium flex items-center gap-2">
            <BedDouble size={16} className="text-slate-500" />
            Room Type <span className="text-red-500">*</span>
          </Label>
          {loadingRoomTypes ? (
            <div className="flex items-center gap-2 p-4 border rounded-lg bg-slate-50">
              <Loader2 className="h-4 w-4 animate-spin text-slate-500" />
              <span className="text-sm text-slate-600">
                Loading room types...
              </span>
            </div>
          ) : localRoomTypes.length === 0 ? (
            <Alert className="border-l-4 border-l-orange-500 bg-orange-50/50">
              <AlertCircle className="text-orange-600" size={18} />
              <AlertDescription className="ml-2 text-orange-800">
                No room types available. Please create room types first.
              </AlertDescription>
            </Alert>
          ) : (
            <Select
              value={bookingForm.room_type_id.toString()}
              onValueChange={(value) =>
                setBookingForm({
                  ...bookingForm,
                  room_type_id: parseInt(value),
                  room_ids: [],
                })
              }
            >
              <SelectTrigger
                className={`h-11 ${
                  errors.room_type_id ? "border-red-500" : ""
                }`}
              >
                <SelectValue placeholder="Select room type" />
              </SelectTrigger>
              <SelectContent>
                {(Array.isArray(localRoomTypes) && localRoomTypes.length > 0
                  ? localRoomTypes
                  : Array.isArray(roomTypes)
                    ? roomTypes
                    : []
                ).map((type: any) => (
                  <SelectItem key={type.id} value={type.id.toString()}>
                    {type.name} - ₹{type.price_per_night || type.price}/night
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          {errors.room_type_id && (
            <p className="text-xs text-red-600 flex items-center gap-1">
              <AlertCircle size={12} />
              {errors.room_type_id}
            </p>
          )}
        </div>

        {loadingRooms && (
          <div className="flex items-center justify-center gap-2 p-6 border rounded-lg bg-slate-50">
            <Loader2 className="h-5 w-5 animate-spin text-slate-500" />
            <span className="text-sm text-slate-600">
              Loading available rooms...
            </span>
          </div>
        )}

        {!loadingRooms && availableRooms.length > 0 && (
          <div className="space-y-2">
            <Label className="text-sm font-medium flex items-center gap-2">
              <BedDouble size={16} className="text-slate-500" />
              Available Rooms ({availableRooms.length}){" "}
              <span className="text-red-500">*</span>
            </Label>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3 max-h-64 overflow-y-auto p-4 bg-slate-50/50 rounded-lg border">
              {availableRooms.map((room: any) => (
                <button
                  key={room.id}
                  type="button"
                  className={`p-4 rounded-lg border-2 transition-all text-center h-24 flex flex-col justify-center ${
                    bookingForm.room_ids.includes(room.id)
                      ? "border-blue-500 bg-blue-50 shadow-md scale-105"
                      : "border-slate-200 hover:border-blue-300 hover:bg-blue-50/30 hover:scale-102"
                  }`}
                  onClick={() => handleRoomToggle(room.id)}
                >
                  <p className="font-bold text-base text-slate-800">
                    {room.room_number}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {room.room_type?.name}
                  </p>
                </button>
              ))}
            </div>
            {errors.room_ids && (
              <p className="text-xs text-red-600 flex items-center gap-1">
                <AlertCircle size={12} />
                {errors.room_ids}
              </p>
            )}
            <p className="text-sm text-slate-600 font-medium">
              Selected: {bookingForm.room_ids.length} room(s)
            </p>
          </div>
        )}

        {!loadingRooms &&
          availableRooms.length === 0 &&
          bookingForm.check_out_date && (
            <Alert className="border-l-4 border-l-blue-500 bg-blue-50/50">
              <AlertCircle className="text-blue-600" size={18} />
              <AlertDescription className="ml-2 text-blue-800">
                No rooms available for the selected dates. Try different dates
                or room type.
              </AlertDescription>
            </Alert>
          )}

        <div className="space-y-2">
          <Label className="text-sm font-medium flex items-center gap-2">
            <Users size={16} className="text-slate-500" />
            Number of Guests <span className="text-red-500">*</span>
          </Label>
          <Select
            value={bookingForm.number_of_guests.toString()}
            onValueChange={(value) =>
              setBookingForm({
                ...bookingForm,
                number_of_guests: parseInt(value),
              })
            }
          >
            <SelectTrigger className="h-11">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {GUEST_OPTIONS.map((n) => (
                <SelectItem key={n} value={n.toString()}>
                  {n} {n === 1 ? "Guest" : "Guests"}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex justify-between pt-4 border-t">
        <Button
          type="button"
          variant="outline"
          onClick={() => setSelectedTab("guest")}
          className="h-11"
        >
          Back
        </Button>
        <Button onClick={handleNext} className="px-8 h-11 font-medium">
          Next: Payment
        </Button>
      </div>
    </TabsContent>
  );

  const renderPaymentTab = () => {
    const roomTypesArray =
      Array.isArray(localRoomTypes) && localRoomTypes.length > 0
        ? localRoomTypes
        : Array.isArray(roomTypes)
          ? roomTypes
          : [];
    const selectedRoomType = roomTypesArray.find(
      (rt) => rt.id === bookingForm.room_type_id,
    );

    return (
      <TabsContent value="payment" className="space-y-6 mt-6">
        {/* Booking Summary */}
        <div className="p-4 bg-gradient-to-br from-slate-50 to-blue-50 rounded-lg border border-slate-200">
          <h3 className="font-semibold text-lg mb-3">Booking Summary</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600">Guest</span>
              <span className="font-medium">
                {guestForm.first_name} {guestForm.last_name}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Check-in</span>
              <span className="font-medium">
                {new Date(bookingForm.check_in_date).toLocaleDateString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Check-out</span>
              <span className="font-medium">
                {new Date(bookingForm.check_out_date).toLocaleDateString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Nights</span>
              <span className="font-medium">{numberOfNights}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Rooms</span>
              <span className="font-medium">{bookingForm.room_ids.length}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-slate-300">
              <span className="font-semibold">Total Amount</span>
              <span className="text-lg font-bold text-blue-600">
                ₹{totalAmount.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Payment Details */}
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="payment_method" className="flex items-center gap-2">
              <CreditCard size={16} />
              Payment Method *
            </Label>
            <Select
              value={bookingForm.payment_method}
              onValueChange={(value) =>
                setBookingForm((prev) => ({ ...prev, payment_method: value }))
              }
            >
              <SelectTrigger
                className={errors.payment_method ? "border-red-500" : ""}
              >
                <SelectValue placeholder="Select payment method" />
              </SelectTrigger>
              <SelectContent>
                {PAYMENT_METHODS.map((method) => (
                  <SelectItem key={method.value} value={method.value}>
                    {method.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.payment_method && (
              <p className="text-sm text-red-500">{errors.payment_method}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="paid_amount">Paid Amount *</Label>
            <Input
              id="paid_amount"
              type="number"
              value={bookingForm.paid_amount}
              onChange={(e) =>
                setBookingForm((prev) => ({
                  ...prev,
                  paid_amount: parseFloat(e.target.value) || 0,
                }))
              }
              min="0"
              max={totalAmount}
              placeholder="Enter amount"
              className={errors.paid_amount ? "border-red-500" : ""}
            />
            {errors.paid_amount && (
              <p className="text-sm text-red-500">{errors.paid_amount}</p>
            )}
          </div>

          {pendingAmount > 0 && (
            <Alert className="bg-orange-50 border-orange-200">
              <AlertCircle className="text-orange-600" size={16} />
              <AlertDescription className="ml-2 text-orange-800">
                Pending Amount: ₹{pendingAmount.toLocaleString()}
              </AlertDescription>
            </Alert>
          )}

          {/* Payment Gateway Button - Only show for online payment methods */}
          {(bookingForm.payment_method === "upi" ||
            bookingForm.payment_method === "card" ||
            bookingForm.payment_method === "online") &&
            pendingAmount > 0 && (
              <Button
                type="button"
                variant="outline"
                onClick={() => setPaymentGatewayOpen(true)}
                className="w-full"
              >
                <CreditCard className="mr-2 h-4 w-4" />
                Pay via Payment Gateway
              </Button>
            )}
        </div>

        <div className="flex justify-between pt-4 border-t">
          <Button
            type="button"
            variant="outline"
            onClick={() => setSelectedTab("room")}
            className="h-11"
          >
            Back
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={loading || bookingForm.room_ids.length === 0}
            className="px-8 h-11 font-medium"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating Booking...
              </>
            ) : (
              "Confirm Booking"
            )}
          </Button>
        </div>

        {/* Payment Gateway Dialog */}
        {/* {currentBookingId && (
          <PaymentGatewayDialog
            open={paymentGatewayOpen}
            onOpenChange={setPaymentGatewayOpen}
            bookingId={currentBookingId}
            totalAmount={totalAmount}
            paidAmount={bookingForm.paid_amount}
            onSuccess={handlePaymentSuccess}
          />
        )} */}
      </TabsContent>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <UserPlus size={22} />
            New Walk-in Booking
          </DialogTitle>
          <DialogDescription>
            Complete all steps to create a new booking
          </DialogDescription>
        </DialogHeader>

        {renderProgressIndicator()}

        <Tabs
          value={selectedTab}
          className="flex-1 overflow-hidden flex flex-col"
        >
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger
              value="guest"
              disabled={!completedSteps.guest && selectedTab !== "guest"}
            >
              Guest
            </TabsTrigger>
            <TabsTrigger value="room" disabled={!completedSteps.guest}>
              Room
            </TabsTrigger>
            <TabsTrigger value="payment" disabled={!completedSteps.room}>
              Payment
            </TabsTrigger>
          </TabsList>

          <div className="flex-1 overflow-y-auto px-1 pb-2">
            {renderGuestTab()}
            {renderRoomTab()}
            {renderPaymentTab()}
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
