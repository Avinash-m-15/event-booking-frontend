import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";
import { usePayPalCheckout } from "@/hooks/usePayPalCheckout";

interface PaymentButtonProps {
  eventId: number;
  onSuccess: () => void;
}

export function PaymentButton({ eventId, onSuccess }: PaymentButtonProps) {
  const clientId = import.meta.env.VITE_PAYPAL_CLIENT_ID;
  
  const { createOrder, verifyPayment } = usePayPalCheckout(eventId, onSuccess);

  return (
    <div className="w-full relative z-0">
      <PayPalScriptProvider options={{ clientId: clientId, currency: "USD" }}>
        <PayPalButtons
          style={{ layout: "vertical", shape: "rect", color: "blue" }}
          createOrder={createOrder}
          onApprove={verifyPayment}
        />
      </PayPalScriptProvider>
    </div>
  );
}