import { api } from '@/api/axiosInstance';
import { toast } from 'sonner';

export function usePayPalCheckout(eventId: number, onSuccess: () => void) {
  
  const createOrder = async () => {
    try {
      
      const orderRes = await api.post('/payments/create', { eventId });
      const orderData = orderRes.data;
      
      if (!orderData.id) throw new Error("Failed to create order");

      await api.post('/bookings', { 
        eventId: eventId, 
        payPalOrderId: orderData.id 
      });

      return orderData.id; 
      
    } catch (err: any) {
      
      const errorMessage = err.response?.data?.message || err.message || "Could not initiate checkout.";
      toast.error(errorMessage);
      
      throw err;
    }
  };

  const verifyPayment = async (data: { orderID: string }) => {
    try {
      toast.loading("Verifying secure payment...", { id: "payment" });
      
      // 3. Tell Spring Boot to capture the funds.
      const captureRes = await api.post('/payments/capture', { orderID: data.orderID });
      const captureData = captureRes.data;
      
      if (captureData.status === "success") {
        toast.success("Payment successful! Your ticket is confirmed.", { id: "payment" });
        onSuccess();
      } else {
        toast.error("Payment verification failed.", { id: "payment" });
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || "An error occurred during verification.";
      toast.error(errorMessage, { id: "payment" });
    }
  };

  return { createOrder, verifyPayment };
}