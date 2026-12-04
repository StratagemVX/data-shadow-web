const utf8Encoder = new TextEncoder();

export function measureUtf8Bytes(payload: unknown): number {
  if (payload === null || payload === undefined) return 0;
  const serialized = typeof payload === 'string' ? payload : JSON.stringify(payload);
  return utf8Encoder.encode(serialized).length;
}

export function calculateDataReductionPercent(
  baselineBytes: number,
  transmittedBytes: number
): number {
  if (baselineBytes <= 0) return 0;
  const raw = ((baselineBytes - transmittedBytes) / baselineBytes) * 100;
  return Math.max(0, Math.min(100, Number(raw.toFixed(1))));
}

export async function sha256Hex(payload: unknown): Promise<string> {
  const serialized = typeof payload === 'string' ? payload : JSON.stringify(payload);
  const bytes = utf8Encoder.encode(serialized);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}
