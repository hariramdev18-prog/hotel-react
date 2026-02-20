import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TabsContent } from "@/components/ui/tabs";
import {
  CreditCard,
  AlertCircle,
  Loader2,
  Smartphone,
  Wallet,
  Building,
  Globe,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import PaymentGatewayDialog from "./PaymentGatewayDialog";

const PAYMENT_METHODS = [
  { value: "cash", label: "Cash", icon: "💵" },
  { value: "online", label: "Online Payment (Gateway)", icon: "🌐" },
];

export default function PaymentTab({
  bookingForm,
  setBookingForm,
  totalAmount,
  pendingAmount,
  numberOfNights,
  localRoomTypes,
  roomTypes,
  errors,
  loading,
  setSelectedTab,
  handleSubmit,
}) {
  const [showPaymentGateway, setShowPaymentGateway] = useState(false);
  const [tempBookingId, setTempBookingId] = useState(null);

  const roomTypesArray =
    Array.isArray(localRoomTypes) && localRoomTypes.length > 0
      ? localRoomTypes
      : Array.isArray(roomTypes)
        ? roomTypes
        : [];

  const selectedRoomType = roomTypesArray.find(
    (rt) => rt.id === bookingForm.room_type_id,
  );

  const handlePaymentMethodChange = (value) => {
    setBookingForm({ ...bookingForm, payment_method: value });

    // If online payment selected, reset paid amount (will be handled by gateway)
    if (value === "online") {
      setBookingForm({ ...bookingForm, payment_method: value, paid_amount: 0 });
    }
  };

  const handleProceedWithOnlinePayment = () => {
    // First create the booking, then show payment gateway
    // This requires modifying handleSubmit to return booking ID
    setShowPaymentGateway(true);
  };

  return (
    <>
      <TabsContent value="payment" className="space-y-6 mt-6">
        <div className="min-h-[200px]">
          {/* Booking Summary */}
          <div className="p-6 rounded-xl bg-gradient-to-br from-blue-50 via-slate-50 to-white border-2 border-blue-100 shadow-sm">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-800 mb-4">
                Booking Summary
              </h3>

              <div className="space-y-3">
                <div className="flex justify-between items-center py-2 border-b border-slate-200">
                  <span className="text-sm text-slate-600">Room Type</span>
                  <span className="font-medium text-slate-800">
                    {selectedRoomType?.name || "—"}
                  </span>
                </div>

                <div className="flex justify-between items-center py-2 border-b border-slate-200">
                  <span className="text-sm text-slate-600">
                    Number of Rooms
                  </span>
                  <span className="font-medium text-slate-800">
                    {bookingForm.room_ids.length}
                  </span>
                </div>

                <div className="flex justify-between items-center py-2 border-b border-slate-200">
                  <span className="text-sm text-slate-600">
                    Number of Nights
                  </span>
                  <span className="font-medium text-slate-800">
                    {numberOfNights}
                  </span>
                </div>

                <div className="flex justify-between items-center py-2 border-b border-slate-200">
                  <span className="text-sm text-slate-600">
                    Price per Night
                  </span>
                  <span className="font-medium text-slate-800">
                    ₹
                    {(
                      selectedRoomType?.price_per_night ||
                      selectedRoomType?.base_price ||
                      selectedRoomType?.price ||
                      0
                    ).toLocaleString()}
                  </span>
                </div>

                <div className="flex justify-between items-center py-3 border-t-2 border-slate-300 mt-2">
                  <span className="font-semibold text-base text-slate-800">
                    Total Amount
                  </span>
                  <span className="font-bold text-2xl text-blue-600">
                    ₹{totalAmount.toLocaleString()}
                  </span>
                </div>

                <div className="flex justify-between items-center py-2">
                  <span className="font-medium text-slate-700">
                    Amount Paid
                  </span>
                  <span className="font-bold text-xl text-green-600">
                    ₹{(bookingForm.paid_amount || 0).toLocaleString()}
                  </span>
                </div>

                <div className="flex justify-between items-center py-2 bg-orange-50 -mx-6 px-6 rounded-lg">
                  <span className="font-medium text-orange-700">
                    Pending Amount
                  </span>
                  <span className="font-bold text-xl text-orange-600">
                    ₹{pendingAmount.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Payment Method Selection */}
          <div className="mt-6 space-y-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium flex items-center gap-2">
                <CreditCard size={16} className="text-slate-500" />
                Payment Method <span className="text-red-500">*</span>
              </Label>
              <Select
                value={bookingForm.payment_method}
                onValueChange={handlePaymentMethodChange}
              >
                <SelectTrigger
                  className={`h-11 ${
                    errors.payment_method ? "border-red-500" : ""
                  }`}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PAYMENT_METHODS.map((method) => (
                    <SelectItem key={method.value} value={method.value}>
                      <div className="flex items-center gap-2">
                        <span>{method.icon}</span>
                        <span>{method.label}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.payment_method && (
                <p className="text-xs text-red-600 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {errors.payment_method}
                </p>
              )}
            </div>

            {/* Cash Payment - Amount Input */}
            {bookingForm.payment_method === "cash" && (
              <div className="space-y-2">
                <Label className="text-sm font-medium flex items-center gap-2">
                  <CreditCard size={16} className="text-slate-500" />
                  Cash Amount <span className="text-red-500">*</span>
                </Label>
                <Input
                  type="number"
                  placeholder="0"
                  min="0"
                  max={totalAmount}
                  value={bookingForm.paid_amount || ""}
                  onChange={(e) =>
                    setBookingForm({
                      ...bookingForm,
                      paid_amount: parseFloat(e.target.value) || 0,
                    })
                  }
                  className={`h-11 ${errors.paid_amount ? "border-red-500" : ""}`}
                />
                {errors.paid_amount && (
                  <p className="text-xs text-red-600 flex items-center gap-1">
                    <AlertCircle size={12} />
                    {errors.paid_amount}
                  </p>
                )}
                <p className="text-xs text-slate-500">
                  Partial payments allowed. Remaining can be paid later.
                </p>
              </div>
            )}

            {/* Online Payment - Gateway Info */}
            {bookingForm.payment_method === "online" && (
              <div className="space-y-4">
                <Alert className="bg-blue-50 border-blue-200">
                  <Globe className="text-blue-600" size={18} />
                  <AlertDescription className="ml-2 text-blue-800">
                    <p className="font-semibold mb-2">Secure Online Payment</p>
                    <p className="text-sm mb-3">
                      You can pay using multiple payment options:
                    </p>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="flex items-center gap-2">
                        <Smartphone size={14} />
                        <span>UPI (GPay, PhonePe, Paytm)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CreditCard size={14} />
                        <span>Credit/Debit Cards</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Wallet size={14} />
                        <span>Digital Wallets</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Building size={14} />
                        <span>Net Banking</span>
                      </div>
                    </div>
                  </AlertDescription>
                </Alert>

                {/* Payment Gateway Options Preview */}
                <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                  <p className="text-sm font-semibold text-slate-700 mb-3">
                    Available Payment Gateways:
                  </p>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    <div className="flex flex-col items-center p-3 bg-white rounded border border-slate-200">
                      <span className="text-2xl mb-1">💳</span>
                      <span className="text-xs font-medium">Razorpay</span>
                    </div>
                    <div className="flex flex-col items-center p-3 bg-white rounded border border-slate-200">
                      <span className="text-2xl mb-1">📱</span>
                      <span className="text-xs font-medium">PhonePe</span>
                    </div>
                    <div className="flex flex-col items-center p-3 bg-white rounded border border-slate-200">
                      <span className="text-2xl mb-1">💰</span>
                      <span className="text-xs font-medium">Paytm</span>
                    </div>
                    <div className="flex flex-col items-center p-3 bg-white rounded border border-slate-200">
                      <span className="text-2xl mb-1">💠</span>
                      <span className="text-xs font-medium">Stripe</span>
                    </div>
                    <div className="flex flex-col items-center p-3 bg-white rounded border border-slate-200">
                      <span className="text-2xl mb-1">🅿️</span>
                      <span className="text-xs font-medium">PayPal</span>
                    </div>
                  </div>
                </div>

                <Alert className="bg-green-50 border-green-200">
                  <AlertCircle className="text-green-600" size={18} />
                  <AlertDescription className="ml-2 text-green-800 text-sm">
                    Payment gateway will open after booking confirmation. You
                    can pay the full amount or any partial amount.
                  </AlertDescription>
                </Alert>
              </div>
            )}
          </div>

          {/* General Info */}
          <Alert className="bg-blue-50/50 border-l-4 border-l-blue-500 mt-6">
            <AlertCircle className="text-blue-600" size={18} />
            <AlertDescription className="ml-2 text-blue-800">
              Review all details carefully before confirming the booking.
              {bookingForm.payment_method === "cash" &&
                " Partial payments are allowed."}
              {bookingForm.payment_method === "online" &&
                " You'll be redirected to payment gateway."}
            </AlertDescription>
          </Alert>
        </div>

        {/* Navigation Buttons */}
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
            ) : bookingForm.payment_method === "online" ? (
              "Proceed to Payment"
            ) : (
              "Confirm Booking"
            )}
          </Button>
        </div>
      </TabsContent>

      {/* Payment Gateway Dialog */}
      {tempBookingId && (
        <PaymentGatewayDialog
          open={showPaymentGateway}
          onOpenChange={setShowPaymentGateway}
          bookingId={tempBookingId}
          totalAmount={totalAmount}
          paidAmount={bookingForm.paid_amount || 0}
          onSuccess={() => {
            // Handle successful payment
            setShowPaymentGateway(false);
            // Call parent onSuccess
          }}
        />
      )}
    </>
  );
}
