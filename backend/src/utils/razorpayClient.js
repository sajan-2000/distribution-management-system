import Razorpay from 'razorpay';
import config from '../config/env.js';

if (!config.razorpay.keyId || !config.razorpay.keySecret) {
  throw new Error('Razorpay keys are not configured. Please set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env');
}

const razorpay = new Razorpay({
  key_id: config.razorpay.keyId,
  key_secret: config.razorpay.keySecret,
});

export default razorpay;