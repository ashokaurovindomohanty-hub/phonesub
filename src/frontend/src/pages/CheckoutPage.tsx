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
import { ArrowLeft, Loader2, Lock, ShoppingCart } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { CheckoutData } from "../App";
import { formatINR } from "../data/products";
import { useCreateCheckoutSession } from "../hooks/useQueries";

const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Delhi",
  "Chandigarh",
  "Puducherry",
  "Ladakh",
  "Jammu & Kashmir",
];

interface CheckoutPageProps {
  checkoutData: CheckoutData;
  onBack: () => void;
  onSuccess: () => void;
}

interface FormState {
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  pincode: string;
}

interface FormErrors {
  fullName?: string;
  phone?: string;
  addressLine1?: string;
  city?: string;
  state?: string;
  pincode?: string;
}

export function CheckoutPage({ checkoutData, onBack }: CheckoutPageProps) {
  const checkoutMutation = useCreateCheckoutSession();
  const [form, setForm] = useState<FormState>({
    fullName: "",
    phone: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    pincode: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});

  function validate(): boolean {
    const newErrors: FormErrors = {};
    if (!form.fullName.trim()) newErrors.fullName = "Full name is required";
    if (!form.phone.trim() || !/^[6-9]\d{9}$/.test(form.phone))
      newErrors.phone = "Enter a valid 10-digit mobile number";
    if (!form.addressLine1.trim())
      newErrors.addressLine1 = "Address is required";
    if (!form.city.trim()) newErrors.city = "City is required";
    if (!form.state) newErrors.state = "State is required";
    if (!form.pincode.trim() || !/^\d{6}$/.test(form.pincode))
      newErrors.pincode = "Enter a valid 6-digit pincode";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handlePayment(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    try {
      const planLabel =
        checkoutData.planType === "emi"
          ? `${checkoutData.tenureMonths} Month No-Cost EMI`
          : "Monthly Subscription";

      const checkoutUrl = await checkoutMutation.mutateAsync({
        items: [
          {
            productName: `PhoneSub - ${checkoutData.productName} (${planLabel})`,
            currency: "inr",
            quantity: BigInt(1),
            priceInCents: BigInt(checkoutData.monthlyAmountINR * 100),
            productDescription: `No-Cost EMI - ₹${checkoutData.monthlyAmountINR}/month`,
          },
        ],
        successUrl: `${window.location.origin}?payment=success&plan=${encodeURIComponent(checkoutData.productName)}&session_id={CHECKOUT_SESSION_ID}`,
        cancelUrl: `${window.location.origin}?payment=cancelled`,
      });

      if (checkoutUrl) {
        window.location.href = checkoutUrl;
      } else {
        toast.error("Failed to create checkout session");
      }
    } catch (err) {
      toast.error("Payment setup failed. Please try again.");
      console.error(err);
    }
  }

  function setField(field: keyof FormState, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  return (
    <div className="pb-8">
      {/* Header */}
      <div className="px-5 pt-5 pb-3 flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="w-9 h-9 rounded-xl glass border-border/50 flex items-center justify-center hover:bg-accent transition-colors"
        >
          <ArrowLeft className="w-4 h-4 text-muted-foreground" />
        </button>
        <div>
          <h1 className="font-display font-bold text-xl text-foreground">
            Checkout
          </h1>
          <p className="text-xs text-muted-foreground">Secured by Stripe</p>
        </div>
      </div>

      {/* Order summary */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="mx-5 mb-5 glass rounded-2xl p-4 border-primary/20 shadow-glass"
      >
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-3">
          <ShoppingCart className="w-3.5 h-3.5" />
          Order Summary
        </div>
        <div className="space-y-2">
          <div className="font-display font-bold text-base text-foreground">
            {checkoutData.productName}
          </div>
          {checkoutData.selectedStorage && (
            <div className="text-sm text-muted-foreground">
              {checkoutData.selectedStorage}
              {checkoutData.selectedColor
                ? ` · ${checkoutData.selectedColor}`
                : ""}
            </div>
          )}
          <div className="flex items-center justify-between pt-2 border-t border-border/30">
            <span className="text-sm text-muted-foreground">
              {checkoutData.planType === "emi"
                ? `${checkoutData.tenureMonths} Month EMI`
                : "Monthly subscription"}
            </span>
            <div className="text-right">
              <div className="font-display font-extrabold text-xl text-primary">
                {formatINR(checkoutData.monthlyAmountINR)}
                <span className="text-xs font-normal text-muted-foreground">
                  /mo
                </span>
              </div>
              {checkoutData.planType === "emi" && (
                <div className="text-[10px] text-muted-foreground">
                  Total: {formatINR(checkoutData.totalAmountINR)}
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Shipping form */}
      <form
        onSubmit={handlePayment}
        data-ocid="checkout.form.section"
        className="px-5 space-y-4"
        noValidate
      >
        <h2 className="font-display font-bold text-base text-foreground">
          Shipping Address
        </h2>

        {/* Full Name */}
        <div className="space-y-1.5">
          <Label
            htmlFor="fullName"
            className="text-xs font-semibold text-muted-foreground"
          >
            Full Name *
          </Label>
          <Input
            id="fullName"
            placeholder="Rahul Sharma"
            value={form.fullName}
            onChange={(e) => setField("fullName", e.target.value)}
            data-ocid="checkout.name.input"
            className={`glass border-border/50 h-11 rounded-xl ${errors.fullName ? "border-destructive" : ""}`}
            autoComplete="name"
          />
          {errors.fullName && (
            <p className="text-xs text-destructive">{errors.fullName}</p>
          )}
        </div>

        {/* Phone */}
        <div className="space-y-1.5">
          <Label
            htmlFor="phone"
            className="text-xs font-semibold text-muted-foreground"
          >
            Mobile Number *
          </Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground font-medium">
              +91
            </span>
            <Input
              id="phone"
              placeholder="9876543210"
              value={form.phone}
              onChange={(e) =>
                setField(
                  "phone",
                  e.target.value.replace(/\D/g, "").slice(0, 10),
                )
              }
              data-ocid="checkout.phone.input"
              className={`glass border-border/50 h-11 rounded-xl pl-10 ${errors.phone ? "border-destructive" : ""}`}
              type="tel"
              autoComplete="tel"
              inputMode="numeric"
            />
          </div>
          {errors.phone && (
            <p className="text-xs text-destructive">{errors.phone}</p>
          )}
        </div>

        {/* Address Line 1 */}
        <div className="space-y-1.5">
          <Label
            htmlFor="addressLine1"
            className="text-xs font-semibold text-muted-foreground"
          >
            Address Line 1 *
          </Label>
          <Input
            id="addressLine1"
            placeholder="House no., Street name"
            value={form.addressLine1}
            onChange={(e) => setField("addressLine1", e.target.value)}
            data-ocid="checkout.address.input"
            className={`glass border-border/50 h-11 rounded-xl ${errors.addressLine1 ? "border-destructive" : ""}`}
            autoComplete="address-line1"
          />
          {errors.addressLine1 && (
            <p className="text-xs text-destructive">{errors.addressLine1}</p>
          )}
        </div>

        {/* Address Line 2 */}
        <div className="space-y-1.5">
          <Label
            htmlFor="addressLine2"
            className="text-xs font-semibold text-muted-foreground"
          >
            Address Line 2{" "}
            <span className="text-muted-foreground/50">(Optional)</span>
          </Label>
          <Input
            id="addressLine2"
            placeholder="Landmark, Area"
            value={form.addressLine2}
            onChange={(e) => setField("addressLine2", e.target.value)}
            className="glass border-border/50 h-11 rounded-xl"
            autoComplete="address-line2"
          />
        </div>

        {/* City & Pincode */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label
              htmlFor="city"
              className="text-xs font-semibold text-muted-foreground"
            >
              City *
            </Label>
            <Input
              id="city"
              placeholder="Mumbai"
              value={form.city}
              onChange={(e) => setField("city", e.target.value)}
              data-ocid="checkout.city.input"
              className={`glass border-border/50 h-11 rounded-xl ${errors.city ? "border-destructive" : ""}`}
              autoComplete="address-level2"
            />
            {errors.city && (
              <p className="text-xs text-destructive">{errors.city}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label
              htmlFor="pincode"
              className="text-xs font-semibold text-muted-foreground"
            >
              Pincode *
            </Label>
            <Input
              id="pincode"
              placeholder="400001"
              value={form.pincode}
              onChange={(e) =>
                setField(
                  "pincode",
                  e.target.value.replace(/\D/g, "").slice(0, 6),
                )
              }
              data-ocid="checkout.pincode.input"
              className={`glass border-border/50 h-11 rounded-xl ${errors.pincode ? "border-destructive" : ""}`}
              autoComplete="postal-code"
              inputMode="numeric"
            />
            {errors.pincode && (
              <p className="text-xs text-destructive">{errors.pincode}</p>
            )}
          </div>
        </div>

        {/* State */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-muted-foreground">
            State *
          </Label>
          <Select
            value={form.state}
            onValueChange={(value) => setField("state", value)}
          >
            <SelectTrigger
              data-ocid="checkout.state.select"
              className={`glass border-border/50 h-11 rounded-xl ${errors.state ? "border-destructive" : ""}`}
            >
              <SelectValue placeholder="Select state" />
            </SelectTrigger>
            <SelectContent className="glass border-border/50 max-h-48">
              {INDIAN_STATES.map((state) => (
                <SelectItem key={state} value={state}>
                  {state}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.state && (
            <p className="text-xs text-destructive">{errors.state}</p>
          )}
        </div>

        {/* Payment button */}
        <div className="pt-2 space-y-3">
          <Button
            type="submit"
            size="lg"
            className="w-full h-14 rounded-2xl font-semibold text-base gap-2 glow-primary"
            data-ocid="checkout.pay.primary_button"
            disabled={checkoutMutation.isPending}
          >
            {checkoutMutation.isPending ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Redirecting to Stripe...
              </>
            ) : (
              <>
                <Lock className="w-4 h-4" />
                Pay {formatINR(checkoutData.monthlyAmountINR)} Securely
              </>
            )}
          </Button>

          {checkoutMutation.isError && (
            <p
              data-ocid="checkout.pay.error_state"
              className="text-xs text-destructive text-center"
            >
              Payment failed. Please try again.
            </p>
          )}

          <p className="text-center text-[11px] text-muted-foreground">
            🔒 Secured by Stripe · 256-bit SSL encryption
            <br />
            No hidden charges · RBI Compliant
          </p>
        </div>
      </form>
    </div>
  );
}
