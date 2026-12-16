/**
 * Client-side Zero-Knowledge E2EE utilities using Web Crypto API.
 * - PBKDF2-SHA256 (600,000 iterations) splits a password into:
 *   1. authKey (sent to server for bcrypt verification)
 *   2. wrappingKey (never leaves the browser; wraps/unwraps the DEK)
 * - AES-256-GCM encrypts JSON payloads and binary media files (`HKENC1` header + 12-byte IV).
 */

const PBKDF2_ITERATIONS = 600_000;
const MAGIC_HEADER = new Uint8Array([0x48, 0x4b, 0x45, 0x4e, 0x43, 0x31]); // "HKENC1"
const IV_LENGTH = 12;

interface CipherEnvelope {
  v: 1;
  iv: string;
  ciphertext: string;
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  return bytesToBase64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

export function generateSaltBase64(): string {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return bytesToBase64(salt);
}

export async function deriveKeysFromPassword(
  password: string,
  saltBase64: string,
): Promise<{ authKey: string; wrappingKey: CryptoKey }> {
  const encoder = new TextEncoder();
  const baseKey = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password.trim()),
    'PBKDF2',
    false,
    ['deriveBits'],
  );

  const saltBytes = base64ToBytes(saltBase64);
  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: toArrayBuffer(saltBytes),
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    baseKey,
    512,
  );

  const full = new Uint8Array(derivedBits);
  const authBytes = full.slice(0, 32);
  const wrapBytes = full.slice(32, 64);

  const wrappingKey = await crypto.subtle.importKey(
    'raw',
    toArrayBuffer(wrapBytes),
    { name: 'AES-GCM', length: 256 },
    false,
    ['wrapKey', 'unwrapKey'],
  );

  return {
    authKey: bytesToBase64Url(authBytes),
    wrappingKey,
  };
}

export async function generateDek(): Promise<CryptoKey> {
  return crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, [
    'encrypt',
    'decrypt',
  ]);
}

export async function exportDekJwk(dek: CryptoKey): Promise<JsonWebKey> {
  return crypto.subtle.exportKey('jwk', dek);
}

export async function importDekJwk(jwk: JsonWebKey): Promise<CryptoKey> {
  return crypto.subtle.importKey('jwk', jwk, { name: 'AES-GCM', length: 256 }, true, [
    'encrypt',
    'decrypt',
  ]);
}

export async function wrapDek(dek: CryptoKey, wrappingKey: CryptoKey): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH));
  const wrapped = await crypto.subtle.wrapKey('raw', dek, wrappingKey, {
    name: 'AES-GCM',
    iv: toArrayBuffer(iv),
  });

  const envelope: CipherEnvelope = {
    v: 1,
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(new Uint8Array(wrapped)),
  };
  return JSON.stringify(envelope);
}

export async function unwrapDek(wrappedJson: string, wrappingKey: CryptoKey): Promise<CryptoKey> {
  const envelope = JSON.parse(wrappedJson) as CipherEnvelope;
  const iv = base64ToBytes(envelope.iv);
  const ciphertext = base64ToBytes(envelope.ciphertext);

  return crypto.subtle.unwrapKey(
    'raw',
    toArrayBuffer(ciphertext),
    wrappingKey,
    { name: 'AES-GCM', iv: toArrayBuffer(iv) },
    { name: 'AES-GCM', length: 256 },
    true,
    ['encrypt', 'decrypt'],
  );
}

export async function encryptJsonPayload(dek: CryptoKey, data: unknown): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH));
  const plaintext = new TextEncoder().encode(JSON.stringify(data));
  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: toArrayBuffer(iv) },
    dek,
    toArrayBuffer(plaintext),
  );

  const envelope: CipherEnvelope = {
    v: 1,
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(new Uint8Array(ciphertext)),
  };
  return JSON.stringify(envelope);
}

export async function decryptJsonPayload<T>(dek: CryptoKey, encryptedJson: string): Promise<T> {
  const envelope = JSON.parse(encryptedJson) as CipherEnvelope;
  const iv = base64ToBytes(envelope.iv);
  const ciphertext = base64ToBytes(envelope.ciphertext);

  const plaintext = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: toArrayBuffer(iv) },
    dek,
    toArrayBuffer(ciphertext),
  );

  const decoded = new TextDecoder().decode(plaintext);
  return JSON.parse(decoded) as T;
}

export async function encryptBinaryFile(dek: CryptoKey, file: File): Promise<File> {
  const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH));
  const plainBuf = await file.arrayBuffer();
  const cipherBuf = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: toArrayBuffer(iv) },
    dek,
    plainBuf,
  );

  const cipherBytes = new Uint8Array(cipherBuf);
  const out = new Uint8Array(MAGIC_HEADER.length + IV_LENGTH + cipherBytes.length);
  out.set(MAGIC_HEADER, 0);
  out.set(iv, MAGIC_HEADER.length);
  out.set(cipherBytes, MAGIC_HEADER.length + IV_LENGTH);

  const baseName = file.name.replace(/\.[^.]+$/, '') || 'media';
  return new File([out], `${baseName}.enc`, { type: 'application/octet-stream' });
}

export function isEncryptedBinaryBuffer(buf: ArrayBuffer): boolean {
  if (buf.byteLength < MAGIC_HEADER.length + IV_LENGTH + 16) return false;
  const view = new Uint8Array(buf, 0, MAGIC_HEADER.length);
  for (let i = 0; i < MAGIC_HEADER.length; i++) {
    if (view[i] !== MAGIC_HEADER[i]) return false;
  }
  return true;
}

export async function decryptBinaryToBlobUrl(
  dek: CryptoKey,
  signedUrl: string,
  mimeType: string = 'application/octet-stream',
): Promise<string> {
  const response = await fetch(signedUrl);
  if (!response.ok) {
    throw new Error('Failed to fetch encrypted media');
  }

  const buf = await response.arrayBuffer();
  if (!isEncryptedBinaryBuffer(buf)) {
    // Plaintext fallback if media was uploaded before E2EE was enabled
    return signedUrl;
  }

  const iv = new Uint8Array(buf, MAGIC_HEADER.length, IV_LENGTH);
  const ciphertext = new Uint8Array(buf, MAGIC_HEADER.length + IV_LENGTH);
  const plaintext = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: toArrayBuffer(iv) },
    dek,
    toArrayBuffer(ciphertext),
  );

  const blob = new Blob([plaintext], { type: mimeType });
  return URL.createObjectURL(blob);
}
