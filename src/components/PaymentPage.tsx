import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, CreditCard, Smartphone, Building2, Calendar, Clock, MapPin, Armchair } from "lucide-react";

interface PaymentPageProps {
  movieTitle: string;
  moviePoster: string;
  theaterName: string;
  showDate: string;
  showTime: string;
  selectedSeats: string[];
  totalAmount: number;
  pricePerSeat: number;
  isProcessing: boolean;
  onPayment: () => void;
  onBack: () => void;
}

type PaymentMethod = "debit" | "credit" | "upi";

const formatTime = (timeString: string) => {
  const [hours, minutes] = timeString.split(":");
  const hour = parseInt(hours, 10);
  const ampm = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 || 12;
  return `${hour12}:${minutes} ${ampm}`;
};

const PaymentPage = ({
  movieTitle,
  moviePoster,
  theaterName,
  showDate,
  showTime,
  selectedSeats,
  totalAmount,
  pricePerSeat,
  isProcessing,
  onPayment,
  onBack,
}: PaymentPageProps) => {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("upi");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardName, setCardName] = useState("");
  const [upiId, setUpiId] = useState("");

  const handleCardNumberChange = (value: string) => {
    const formatted = value.replace(/\D/g, "").replace(/(\d{4})/g, "$1 ").trim();
    setCardNumber(formatted.slice(0, 19));
  };

  const handleExpiryChange = (value: string) => {
    const cleaned = value.replace(/\D/g, "");
    if (cleaned.length >= 2) {
      setCardExpiry(`${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}`);
    } else {
      setCardExpiry(cleaned);
    }
  };

  const isCardFormValid = cardNumber.replace(/\s/g, "").length === 16 && 
    cardExpiry.length === 5 && 
    cardCvv.length >= 3 && 
    cardName.length > 2;

  const isUpiValid = upiId.includes("@") && upiId.length > 5;

  const isFormValid = paymentMethod === "upi" ? isUpiValid : isCardFormValid;

  return (
    <div className="space-y-6">
      {/* Booking Summary Card */}
      <Card className="bg-secondary/50 border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-primary" />
            Booking Summary
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <img
              src={moviePoster || "/placeholder.svg"}
              alt={movieTitle}
              className="w-20 h-28 object-cover rounded-lg"
            />
            <div className="flex-1 space-y-2">
              <h3 className="font-semibold text-foreground">{movieTitle}</h3>
              <div className="space-y-1 text-sm">
                <p className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="w-3.5 h-3.5" />
                  {theaterName}
                </p>
                <p className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="w-3.5 h-3.5" />
                  {showDate}
                </p>
                <p className="flex items-center gap-2 text-muted-foreground">
                  <Clock className="w-3.5 h-3.5" />
                  {formatTime(showTime)}
                </p>
                <p className="flex items-center gap-2 text-muted-foreground">
                  <Armchair className="w-3.5 h-3.5" />
                  {selectedSeats.length > 0 ? selectedSeats.sort().join(", ") : `${selectedSeats.length} seats`}
                </p>
              </div>
            </div>
          </div>

          <div className="border-t border-border pt-3 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">
                Tickets ({selectedSeats.length} × ₹{pricePerSeat.toFixed(0)})
              </span>
              <span className="text-foreground">₹{totalAmount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Convenience Fee</span>
              <span className="text-foreground">₹0</span>
            </div>
            <div className="flex justify-between font-semibold text-lg pt-2 border-t border-border">
              <span className="text-foreground">Total Amount</span>
              <span className="text-primary">₹{totalAmount.toLocaleString()}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payment Methods */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Select Payment Method</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <RadioGroup
            value={paymentMethod}
            onValueChange={(v) => setPaymentMethod(v as PaymentMethod)}
            className="space-y-3"
          >
            <div className={`flex items-center space-x-3 p-4 rounded-lg border transition-colors ${paymentMethod === "upi" ? "border-primary bg-primary/5" : "border-border"}`}>
              <RadioGroupItem value="upi" id="upi" />
              <Label htmlFor="upi" className="flex items-center gap-3 cursor-pointer flex-1">
                <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
                  <Smartphone className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-foreground">UPI</p>
                  <p className="text-xs text-muted-foreground">Pay using any UPI app</p>
                </div>
              </Label>
            </div>

            <div className={`flex items-center space-x-3 p-4 rounded-lg border transition-colors ${paymentMethod === "debit" ? "border-primary bg-primary/5" : "border-border"}`}>
              <RadioGroupItem value="debit" id="debit" />
              <Label htmlFor="debit" className="flex items-center gap-3 cursor-pointer flex-1">
                <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-foreground">Debit Card</p>
                  <p className="text-xs text-muted-foreground">Visa, Mastercard, Rupay</p>
                </div>
              </Label>
            </div>

            <div className={`flex items-center space-x-3 p-4 rounded-lg border transition-colors ${paymentMethod === "credit" ? "border-primary bg-primary/5" : "border-border"}`}>
              <RadioGroupItem value="credit" id="credit" />
              <Label htmlFor="credit" className="flex items-center gap-3 cursor-pointer flex-1">
                <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-foreground">Credit Card</p>
                  <p className="text-xs text-muted-foreground">Visa, Mastercard, Amex</p>
                </div>
              </Label>
            </div>
          </RadioGroup>

          {/* Payment Form based on selected method */}
          <div className="pt-4 border-t border-border">
            {paymentMethod === "upi" && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="upi-id">UPI ID</Label>
                  <Input
                    id="upi-id"
                    placeholder="yourname@upi"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    className="bg-secondary border-border"
                  />
                  <p className="text-xs text-muted-foreground">
                    Enter your UPI ID (e.g., yourname@paytm, yourname@ybl)
                  </p>
                </div>
              </div>
            )}

            {(paymentMethod === "debit" || paymentMethod === "credit") && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="card-number">Card Number</Label>
                  <Input
                    id="card-number"
                    placeholder="1234 5678 9012 3456"
                    value={cardNumber}
                    onChange={(e) => handleCardNumberChange(e.target.value)}
                    className="bg-secondary border-border"
                    maxLength={19}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="card-name">Cardholder Name</Label>
                  <Input
                    id="card-name"
                    placeholder="Name on card"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    className="bg-secondary border-border"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="card-expiry">Expiry Date</Label>
                    <Input
                      id="card-expiry"
                      placeholder="MM/YY"
                      value={cardExpiry}
                      onChange={(e) => handleExpiryChange(e.target.value)}
                      className="bg-secondary border-border"
                      maxLength={5}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="card-cvv">CVV</Label>
                    <Input
                      id="card-cvv"
                      placeholder="123"
                      type="password"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
                      className="bg-secondary border-border"
                      maxLength={4}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="space-y-3">
        <Button
          onClick={onPayment}
          className="w-full btn-primary"
          disabled={!isFormValid || isProcessing}
        >
          {isProcessing ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Processing Payment...
            </>
          ) : (
            `Pay ₹${totalAmount.toLocaleString()}`
          )}
        </Button>

        <Button
          variant="outline"
          onClick={onBack}
          className="w-full"
          disabled={isProcessing}
        >
          Go Back
        </Button>
      </div>

      <p className="text-xs text-center text-muted-foreground">
        🔒 Your payment information is secure and encrypted
      </p>
    </div>
  );
};

export default PaymentPage;
