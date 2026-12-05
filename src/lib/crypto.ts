import crypto from 'node:crypto';

let cachedKey: Buffer | null = null;
let fallbackRandomSecret: Buffer | null = null;

function getEncryptionKey(): Buffer {
  if (cachedKey) {
    return cachedKey;
  }

  const configuredSecret = process.env.STORAGE_ENCRYPTION_KEY?.trim();
  if (configuredSecret && configuredSecret.length >= 16) {
    cachedKey = crypto.scryptSync(configuredSecret, 'neednear-vault-salt-v1', 32);
    return cachedKey;
  }

  // Derive a persistent preview-only key from runtime SQL_PASSWORD if present,
  // or fall back to an ephemeral process CSPRNG key (never hardcoded).
  const runtimeSecret = process.env.SQL_PASSWORD?.trim();
  if (runtimeSecret) {
    cachedKey = crypto
      .createHmac('sha256', runtimeSecret)
      .update('neednear-aes256-gcm-storage-v1')
      .digest();
    return cachedKey;
  }

  if (!fallbackRandomSecret) {
    fallbackRandomSecret = crypto.randomBytes(32);
  }
  return fallbackRandomSecret;
}

/**
 * Encrypts UTF-8 plaintext using AES-256-GCM with a fresh 96-bit IV per record.
 * Output format: "v1:<iv_b64>:<tag_b64>:<ciphertext_b64>"
 */
export function encryptText(plaintext: string): string {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `v1:${iv.toString('base64')}:${authTag.toString('base64')}:${encrypted.toString('base64')}`;
}

/**
 * Decrypts AES-256-GCM ciphertext produced by encryptText().
 */
export function decryptText(payload: string | null | undefined, fallback = ''): string {
  if (!payload) return fallback;
  if (!payload.startsWith('v1:')) return payload;
  const parts = payload.split(':');
  if (parts.length !== 4) return fallback;

  try {
    const [, ivB64, tagB64, dataB64] = parts;
    const key = getEncryptionKey();
    const iv = Buffer.from(ivB64, 'base64');
    const authTag = Buffer.from(tagB64, 'base64');
    const ciphertext = Buffer.from(dataB64, 'base64');

    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(authTag);
    const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
    return decrypted.toString('utf8');
  } catch {
    return fallback;
  }
}

export function encryptBuffer(buf: Buffer): { encryptedPayload: string; sha256: string } {
  const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
  const encryptedPayload = encryptText(buf.toString('base64'));
  return { encryptedPayload, sha256 };
}

export function decryptBuffer(encryptedPayload: string): Buffer | null {
  const b64 = decryptText(encryptedPayload, '');
  if (!b64) return null;
  try {
    return Buffer.from(b64, 'base64');
  } catch {
    return null;
  }
}

export function encryptJson<T>(value: T): string {
  return encryptText(JSON.stringify(value));
}

export function decryptJson<T>(payload: string | null | undefined, fallback: T): T {
  const raw = decryptText(payload, '');
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}
