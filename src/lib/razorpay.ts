import crypto from 'crypto';
import { prisma } from './db';

export interface RazorpayConfigStatus {
  isEnabled: boolean;
  isConfigured: boolean;
  keyIdPresent: boolean;
  secretPresent: boolean;
  webhookSecretPresent: boolean;
}

/**
 * Checks Razorpay configuration and active status
 */
export async function getRazorpayStatus(): Promise<RazorpayConfigStatus> {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim() || '';
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || '';
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim() || '';

  const enabledSetting = await prisma.systemSetting.findUnique({
    where: { key: 'razorpay_enabled' },
  });

  const isEnabled = enabledSetting?.value === 'true';
  const isConfigured = Boolean(keyId && keySecret);

  return {
    isEnabled: isEnabled && isConfigured,
    isConfigured,
    keyIdPresent: Boolean(keyId),
    secretPresent: Boolean(keySecret),
    webhookSecretPresent: Boolean(webhookSecret),
  };
}

/**
 * Verifies Razorpay payment signature
 * signature = HMAC_SHA256(order_id + "|" + payment_id, secret)
 */
export function verifyRazorpaySignature({
  orderId,
  paymentId,
  signature,
}: {
  orderId: string;
  paymentId: string;
  signature: string;
}): boolean {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret || !signature) return false;

  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  const expectedBuf = Buffer.from(expectedSignature);
  const actualBuf = Buffer.from(signature);

  if (expectedBuf.length !== actualBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

/**
 * Verifies Razorpay webhook signature
 */
export function verifyWebhookSignature({
  rawBody,
  signature,
}: {
  rawBody: string;
  signature: string;
}): boolean {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret || !signature) return false;

  const expectedSignature = crypto
    .createHmac('sha256', webhookSecret)
    .update(rawBody)
    .digest('hex');

  const expectedBuf = Buffer.from(expectedSignature);
  const actualBuf = Buffer.from(signature);

  if (expectedBuf.length !== actualBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}
