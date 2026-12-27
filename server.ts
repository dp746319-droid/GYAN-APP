import express from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(express.json({ limit: '1mb' }));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Check Razorpay server configuration status (never exposes secret)
app.get('/api/payments/status', (_req, res) => {
  const keyId = process.env.RAZORPAY_KEY_ID || '';
  const keySecret = process.env.RAZORPAY_KEY_SECRET || '';
  const configured = Boolean(keyId && keySecret);
  res.json({
    configured,
    keyId: configured ? keyId : null,
  });
});

// Create real Razorpay order (only when keys are configured)
app.post('/api/payments/create-order', async (req, res) => {
  const keyId = process.env.RAZORPAY_KEY_ID || '';
  const keySecret = process.env.RAZORPAY_KEY_SECRET || '';

  if (!keyId || !keySecret) {
    res.status(503).json({
      error: 'Razorpay भुगतान गेटवे अभी सक्रिय नहीं है। कृपया एडमिन से संपर्क करें या UPI अनुरोध भेजें।',
      code: 'GATEWAY_NOT_CONFIGURED',
    });
    return;
  }

  const { amountInr, receipt, notes } = req.body || {};
  const amountNum = Number(amountInr);
  if (!Number.isFinite(amountNum) || amountNum < 1 || amountNum > 100000) {
    res.status(400).json({ error: 'अमान्य राशि (Invalid amount)।' });
    return;
  }

  try {
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const response = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: Math.round(amountNum * 100),
        currency: 'INR',
        receipt: String(receipt || `rcpt_${Date.now()}`).slice(0, 40),
        notes: typeof notes === 'object' && notes !== null ? notes : {},
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error('Razorpay order error:', errText);
      res.status(502).json({ error: 'Razorpay ऑर्डर बनाने में समस्या आई।' });
      return;
    }

    const order = await response.json();
    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId,
    });
  } catch (err) {
    console.error('Order creation failed:', err);
    res.status(500).json({ error: 'पेमेंट सर्वर त्रुटि।' });
  }
});

// Verify Razorpay payment HMAC signature strictly server-side
app.post('/api/payments/verify', (req, res) => {
  const keySecret = process.env.RAZORPAY_KEY_SECRET || '';
  if (!keySecret) {
    res.status(503).json({
      verified: false,
      error: 'भुगतान सत्यापन कुंजी कॉन्फ़िगर नहीं है।',
    });
    return;
  }

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
  if (
    typeof razorpay_order_id !== 'string' ||
    typeof razorpay_payment_id !== 'string' ||
    typeof razorpay_signature !== 'string' ||
    !razorpay_order_id ||
    !razorpay_payment_id ||
    !razorpay_signature
  ) {
    res.status(400).json({ verified: false, error: 'अधूरा भुगतान डेटा।' });
    return;
  }

  const expectedSignature = crypto
    .createHmac('sha256', keySecret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  const sigBuf = Buffer.from(razorpay_signature, 'utf8');
  const expBuf = Buffer.from(expectedSignature, 'utf8');
  const verified = sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf);

  if (!verified) {
    res.status(400).json({ verified: false, error: 'भुगतान हस्ताक्षर सत्यापित नहीं हो सका।' });
    return;
  }

  res.json({
    verified: true,
    paymentId: razorpay_payment_id,
    orderId: razorpay_order_id,
  });
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
