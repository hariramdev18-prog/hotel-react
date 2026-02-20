import React, { useState, useEffect } from "react";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  CreditCard,
  Smartphone,
  Wallet,
  Building,
  Loader2,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { paymentAPI } from "@/services/api";

// Payment Gateway Icons
const PaymentIcon = ({ gateway }) => {
  const icons = {
    razorpay: "💳",
    phonepe: "📱",
    paytm: "💰",
    gpay: "🟢",
    paypal: "🅿️",
    stripe: "💠",
  };
  return <span className="text-2xl">{icons[gateway] || "💳"}</span>;
};

// UPI Apps Component
const UPIApps = ({ onSelectApp, selectedApp }) => {
  const upiApps = [
    { id: "gpay", name: "Google Pay", color: "bg-blue-500", icon: "🟢" },
    { id: "phonepe", name: "PhonePe", color: "bg-purple-600", icon: "📱" },
    { id: "paytm", name: "Paytm", color: "bg-blue-400", icon: "💰" },
    { id: "bhim", name: "BHIM", color: "bg-orange-500", icon: "🏦" },
    { id: "amazonpay", name: "Amazon Pay", color: "bg-yellow-500", icon: "🛒" },
  ];

  return (
    <div className="grid grid-cols-5 gap-3">
      {upiApps.map((app) => (
        <button
          key={app.id}
          onClick={() => onSelectApp(app.id)}
          className={`flex flex-col items-center justify-center p-3 rounded-lg border-2 transition-all ${
            selectedApp === app.id
              ? "border-blue-500 bg-blue-50 scale-105"
              : "border-slate-200 hover:border-slate-300"
          }`}
        >
          <span className="text-3xl mb-1">{app.icon}</span>
          <span className="text-xs font-medium text-slate-700">{app.name}</span>
        </button>
      ))}
    </div>
  );
};

// QR Code Display Component
const QRCodeDisplay = ({ upiLink, amount }) => {
  const [qrCode, setQrCode] = useState("");

  useEffect(() => {
    if (upiLink) {
      // Generate QR code using a library or API
      // For demo, using a QR code API
      const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(upiLink)}`;
      setQrCode(qrUrl);
    }
  }, [upiLink]);

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-slate-50 rounded-lg">
      {qrCode && (
        <>
          <img src={qrCode} alt="UPI QR Code" className="w-48 h-48 mb-4" />
          <p className="text-sm text-slate-600 text-center mb-2">
            Scan this QR code with any UPI app
          </p>
          <p className="text-lg font-bold text-slate-800">
            ₹{amount.toLocaleString()}
          </p>
        </>
      )}
    </div>
  );
};

// Main Payment Gateway Component
export default function PaymentGatewayDialog({
  open,
  onOpenChange,
  bookingId,
  totalAmount,
  paidAmount,
  onSuccess,
}) {
  const [loading, setLoading] = useState(false);
  const [paymentGateway, setPaymentGateway] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [amount, setAmount] = useState("");
  const [selectedUpiApp, setSelectedUpiApp] = useState("");
  const [paymentData, setPaymentData] = useState(null);
  const [paymentStatus, setPaymentStatus] = useState("idle"); // idle, processing, success, failed
  const [upiId, setUpiId] = useState("");

  const pendingAmount = totalAmount - paidAmount;

  useEffect(() => {
    if (open) {
      setAmount(pendingAmount.toString());
    }
  }, [open, pendingAmount]);

  const paymentGateways = [
    {
      id: "razorpay",
      name: "Razorpay",
      description: "UPI, Cards, Wallets, Net Banking",
      methods: ["upi", "card", "wallet", "netbanking"],
      icon: "💳",
    },
    {
      id: "phonepe",
      name: "PhonePe",
      description: "UPI & PhonePe Wallet",
      methods: ["upi", "wallet"],
      icon: "📱",
    },
    {
      id: "paytm",
      name: "Paytm",
      description: "UPI, Cards & Paytm Wallet",
      methods: ["upi", "card", "wallet"],
      icon: "💰",
    },
    {
      id: "stripe",
      name: "Stripe",
      description: "International Cards",
      methods: ["card"],
      icon: "💠",
    },
    {
      id: "paypal",
      name: "PayPal",
      description: "PayPal Balance & Cards",
      methods: ["paypal"],
      icon: "🅿️",
    },
  ];

  const paymentMethodOptions = [
    { id: "upi", name: "UPI", icon: <Smartphone size={20} /> },
    { id: "card", name: "Credit/Debit Card", icon: <CreditCard size={20} /> },
    { id: "wallet", name: "Wallet", icon: <Wallet size={20} /> },
    { id: "netbanking", name: "Net Banking", icon: <Building size={20} /> },
  ];

  const initializePayment = async () => {
    if (!paymentGateway || !paymentMethod || !amount) {
      toast.error("Please fill all required fields");
      return;
    }

    if (parseFloat(amount) > pendingAmount) {
      toast.error("Amount cannot exceed pending balance");
      return;
    }

    setLoading(true);
    setPaymentStatus("processing");

    try {
      const response = await paymentAPI.initializePayment({
        booking_id: bookingId,
        amount: parseFloat(amount),
        payment_gateway: paymentGateway,
        payment_method_type: paymentMethod,
      });

      const data = response.data.data;
      setPaymentData(data);

      // Handle different payment gateways
      switch (paymentGateway) {
        case "razorpay":
          handleRazorpay(data);
          break;
        case "stripe":
          handleStripe(data);
          break;
        case "paypal":
          handlePaypal(data);
          break;
        case "phonepe":
          handlePhonePe(data);
          break;
        case "paytm":
          handlePaytm(data);
          break;
      }
    } catch (error) {
      console.error("Payment initialization failed:", error);
      toast.error(
        error.response?.data?.message || "Payment initialization failed",
      );
      setPaymentStatus("failed");
    } finally {
      setLoading(false);
    }
  };

  const handleRazorpay = (data) => {
    const options = {
      key: data.gateway_data.key,
      amount: data.gateway_data.amount * 100,
      currency: data.gateway_data.currency,
      name: "Hotel Booking",
      description: `Payment for Booking #${bookingId}`,
      order_id: data.gateway_data.order_id,
      prefill: data.gateway_data.prefill,
      theme: {
        color: "#3399cc",
      },
      handler: async function (response) {
        await verifyPayment({
          payment_id: data.payment_id,
          gateway: "razorpay",
          gateway_payment_id: response.razorpay_payment_id,
          gateway_signature: response.razorpay_signature,
          razorpay_order_id: response.razorpay_order_id,
        });
      },
      modal: {
        ondismiss: function () {
          setPaymentStatus("idle");
          toast.info("Payment cancelled");
        },
      },
    };

    // Load Razorpay script and open checkout
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => {
      const rzp = new window.Razorpay(options);
      rzp.open();
    };
    document.body.appendChild(script);
  };

  const handleStripe = async (data) => {
    // Load Stripe.js
    const stripe = await loadStripe(data.gateway_data.publishable_key);

    // Show Stripe payment form
    toast.info("Redirecting to Stripe...");

    // You would typically redirect to a Stripe checkout page or use Elements
    // For demo purposes, we'll simulate success
    setTimeout(() => {
      verifyPayment({
        payment_id: data.payment_id,
        gateway: "stripe",
        gateway_payment_id: data.gateway_data.payment_intent_id,
      });
    }, 2000);
  };

  const handlePaypal = (data) => {
    // Redirect to PayPal approval URL
    window.location.href = data.gateway_data.approval_url;
  };

  const handlePhonePe = (data) => {
    // Create form and submit to PhonePe
    const form = document.createElement("form");
    form.method = "POST";
    form.action = data.gateway_data.payment_url;

    const payloadInput = document.createElement("input");
    payloadInput.type = "hidden";
    payloadInput.name = "request";
    payloadInput.value = data.gateway_data.payload;
    form.appendChild(payloadInput);

    const checksumInput = document.createElement("input");
    checksumInput.type = "hidden";
    checksumInput.name = "checksum";
    checksumInput.value = data.gateway_data.checksum;
    form.appendChild(checksumInput);

    document.body.appendChild(form);
    form.submit();
  };

  const handlePaytm = (data) => {
    // Create form and submit to Paytm
    const form = document.createElement("form");
    form.method = "POST";
    form.action = data.gateway_data.payment_url;

    Object.entries(data.gateway_data.params).forEach(([key, value]) => {
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = key;
      input.value = value;
      form.appendChild(input);
    });

    const checksumInput = document.createElement("input");
    checksumInput.type = "hidden";
    checksumInput.name = "CHECKSUMHASH";
    checksumInput.value = data.gateway_data.checksum;
    form.appendChild(checksumInput);

    document.body.appendChild(form);
    form.submit();
  };

  const verifyPayment = async (verificationData) => {
    try {
      const response = await paymentAPI.verifyPayment(verificationData);

      setPaymentStatus("success");
      toast.success("Payment successful!");

      setTimeout(() => {
        onOpenChange(false);
        onSuccess?.();
      }, 2000);
    } catch (error) {
      setPaymentStatus("failed");
      toast.error("Payment verification failed");
    }
  };

  const handleUpiPayment = () => {
    if (paymentData?.gateway_data?.upi_link) {
      if (selectedUpiApp) {
        // Open UPI app with payment link
        window.location.href = paymentData.gateway_data.upi_link;
      } else if (upiId) {
        // Manual UPI ID payment
        toast.info("Please complete payment in your UPI app");
      }
    }
  };

  const selectedGateway = paymentGateways.find((g) => g.id === paymentGateway);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">
            Payment Gateway
          </DialogTitle>
          <DialogDescription>Complete your payment securely</DialogDescription>
        </DialogHeader>

        {/* Payment Summary */}
        <div className="p-4 bg-gradient-to-br from-blue-50 to-slate-50 rounded-lg border-2 border-blue-100">
          <div className="flex justify-between items-center mb-2">
            <span className="text-slate-600">Total Amount</span>
            <span className="font-bold text-lg">
              ₹{totalAmount.toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-slate-600">Paid Amount</span>
            <span className="font-semibold text-green-600">
              ₹{paidAmount.toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between items-center pt-2 border-t-2 border-blue-200">
            <span className="font-semibold text-slate-700">Pending Amount</span>
            <span className="font-bold text-xl text-orange-600">
              ₹{pendingAmount.toLocaleString()}
            </span>
          </div>
        </div>

        {paymentStatus === "idle" && (
          <>
            {/* Amount Input */}
            <div className="space-y-2">
              <Label>Payment Amount *</Label>
              <Input
                type="number"
                placeholder="Enter amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                max={pendingAmount}
                min="1"
                className="text-lg font-semibold"
              />
              <p className="text-xs text-slate-500">
                Maximum: ₹{pendingAmount.toLocaleString()}
              </p>
            </div>

            {/* Payment Gateway Selection */}
            <div className="space-y-3">
              <Label>Select Payment Gateway *</Label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {paymentGateways.map((gateway) => (
                  <button
                    key={gateway.id}
                    onClick={() => {
                      setPaymentGateway(gateway.id);
                      setPaymentMethod(""); // Reset method when gateway changes
                    }}
                    className={`p-4 rounded-lg border-2 transition-all text-left ${
                      paymentGateway === gateway.id
                        ? "border-blue-500 bg-blue-50 shadow-md scale-105"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-2xl">{gateway.icon}</span>
                      <span className="font-semibold text-slate-800">
                        {gateway.name}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      {gateway.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Payment Method Selection */}
            {selectedGateway && (
              <div className="space-y-3">
                <Label>Payment Method *</Label>
                <div className="grid grid-cols-2 gap-3">
                  {paymentMethodOptions
                    .filter((method) =>
                      selectedGateway.methods.includes(method.id),
                    )
                    .map((method) => (
                      <button
                        key={method.id}
                        onClick={() => setPaymentMethod(method.id)}
                        className={`p-3 rounded-lg border-2 transition-all flex items-center gap-3 ${
                          paymentMethod === method.id
                            ? "border-blue-500 bg-blue-50"
                            : "border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        {method.icon}
                        <span className="font-medium">{method.name}</span>
                      </button>
                    ))}
                </div>
              </div>
            )}

            {/* UPI Specific Options */}
            {paymentMethod === "upi" && (
              <div className="space-y-4">
                <div>
                  <Label className="mb-2 block">Choose UPI App</Label>
                  <UPIApps
                    selectedApp={selectedUpiApp}
                    onSelectApp={setSelectedUpiApp}
                  />
                </div>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-300"></div>
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-white px-2 text-slate-500">Or</span>
                  </div>
                </div>

                <div>
                  <Label>Enter UPI ID</Label>
                  <Input
                    type="text"
                    placeholder="yourname@upi"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    className="mt-2"
                  />
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              <Button
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={initializePayment}
                disabled={
                  loading || !paymentGateway || !paymentMethod || !amount
                }
                className="flex-1"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  `Pay ₹${amount ? parseFloat(amount).toLocaleString() : "0"}`
                )}
              </Button>
            </div>
          </>
        )}

        {/* Processing State */}
        {paymentStatus === "processing" && (
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 className="h-16 w-16 animate-spin text-blue-500 mb-4" />
            <p className="text-lg font-semibold text-slate-700">
              Processing Payment...
            </p>
            <p className="text-sm text-slate-500 mt-2">
              Please complete the payment
            </p>
          </div>
        )}

        {/* Success State */}
        {paymentStatus === "success" && (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <CheckCircle2 className="h-10 w-10 text-green-600" />
            </div>
            <p className="text-lg font-semibold text-slate-700">
              Payment Successful!
            </p>
            <p className="text-sm text-slate-500 mt-2">
              ₹{amount} paid successfully
            </p>
          </div>
        )}

        {/* Failed State */}
        {paymentStatus === "failed" && (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <XCircle className="h-10 w-10 text-red-600" />
            </div>
            <p className="text-lg font-semibold text-slate-700">
              Payment Failed
            </p>
            <p className="text-sm text-slate-500 mt-2">Please try again</p>
            <Button
              onClick={() => setPaymentStatus("idle")}
              className="mt-4"
              variant="outline"
            >
              Try Again
            </Button>
          </div>
        )}

        {/* Security Notice */}
        <Alert className="bg-blue-50 border-blue-200">
          <AlertCircle className="text-blue-600" size={16} />
          <AlertDescription className="ml-2 text-blue-800 text-xs">
            Your payment information is secure and encrypted. We never store
            your card details.
          </AlertDescription>
        </Alert>
      </DialogContent>
    </Dialog>
  );
}
