// @ts-ignore - Africa's Talking does not provide official TypeScript types
import AfricasTalking from 'africastalking';

export async function sendSms(to: string, message: string) {
  // If no API key is set, just log to terminal (for local testing / build time)
  if (!process.env.AT_API_KEY) {
    console.log(`[MOCK SMS to ${to}]: ${message}`);
    return;
  }

  try {
    // Initialize lazily so importing this module never throws during `next build`
    // @ts-ignore
    const africasTalking = AfricasTalking({
      apiKey: process.env.AT_API_KEY,
      username: process.env.AT_USERNAME || 'sandbox',
    });
    const sms = africasTalking.SMS;

    // Ensure the phone number is in +254 format
    let formattedPhone = to.trim();
    if (formattedPhone.startsWith('0')) {
      formattedPhone = '+254' + formattedPhone.substring(1);
    } else if (formattedPhone.startsWith('7') || formattedPhone.startsWith('1')) {
      formattedPhone = '+254' + formattedPhone;
    }

    await sms.send({
      to: [formattedPhone],
      message: message,
      from: 'MSIBA',
    });
    console.log(`SMS sent to ${formattedPhone}`);
  } catch (error) {
    console.error('SMS Error:', error);
  }
}