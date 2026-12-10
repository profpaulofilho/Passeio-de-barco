import { createHash, timingSafeEqual } from 'node:crypto';

const hash = (v) => createHash('sha256').update(String(v)).digest();

// Só libera alterações para quem informar o PIN definido na variável RATEIO_PIN da Vercel.
export function pinOk(req) {
    const pin = process.env.RATEIO_PIN;
    if (!pin) return false;
    return timingSafeEqual(hash(req.headers['x-pin'] || ''), hash(pin));
}
