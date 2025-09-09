export interface PaymentRequest {
  recipientUpiId: string;
  recipientName: string;
  amount: number;
  note: string;
}

// Generate UPI payment URL for direct app integration
export const generateUpiPaymentUrl = (
  paymentRequest: PaymentRequest
): string => {
  const { recipientUpiId, recipientName, amount, note } = paymentRequest;

  // UPI URL format: upi://pay?pa=UPI_ID&pn=NAME&am=AMOUNT&cu=INR&tn=NOTE
  const upiUrl = `upi://pay?pa=${encodeURIComponent(
    recipientUpiId
  )}&pn=${encodeURIComponent(
    recipientName
  )}&am=${amount}&cu=INR&tn=${encodeURIComponent(note)}`;

  return upiUrl;
};

// Open UPI payment app
export const openUpiPayment = (paymentRequest: PaymentRequest): void => {
  const upiUrl = generateUpiPaymentUrl(paymentRequest);

  // Try to open UPI app directly
  window.location.href = upiUrl;

  // Fallback: show payment details if UPI app doesn't open
  setTimeout(() => {
    const fallbackMessage = `
Payment Details:
Pay to: ${paymentRequest.recipientName}
UPI ID: ${paymentRequest.recipientUpiId}
Amount: ₹${paymentRequest.amount}
Note: ${paymentRequest.note}

Please use any UPI app to make this payment.
    `;
    alert(fallbackMessage);
  }, 2000);
};

// Generate payment link for sharing
export const generatePaymentLink = (paymentRequest: PaymentRequest): string => {
  // For web sharing, we can use a generic UPI link
  return generateUpiPaymentUrl(paymentRequest);
};

// Validate UPI ID format
export const isValidUpiId = (upiId: string): boolean => {
  const upiRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+$/;
  return upiRegex.test(upiId);
};
