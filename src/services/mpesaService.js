// M-Pesa service for AgriConnect
// For production, register on Safaricom Daraja: https://developer.safaricom.co.ke/[citation:7]

// Mock implementation for development
export const mockSTKPush = async (phoneNumber, amount, accountReference) => {
  console.log(`M-Pesa STK Push: ${phoneNumber}, Amount: ${amount}, Ref: ${accountReference}`);
  
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        message: 'STK Push sent successfully. Please check your phone to enter PIN.',
        checkoutRequestID: `MOCK_${Date.now()}`,
      });
    }, 1500);
  });
};

// Format Kenyan phone number for M-Pesa
export const formatPhoneForMpesa = (phone) => {
  let cleaned = phone.replace(/\D/g, '');
  
  if (cleaned.startsWith('0')) {
    cleaned = '254' + cleaned.substring(1);
  }
  
  if (cleaned.startsWith('7') && cleaned.length === 9) {
    cleaned = '254' + cleaned;
  }
  
  return cleaned;
};

// Check transaction status
export const checkTransactionStatus = async (checkoutRequestID) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        status: 'Completed',
        amount: 1500,
        phoneNumber: '254712345678',
        transactionDate: new Date().toISOString(),
      });
    }, 1000);
  });
};
