import { describe, expect, it } from 'vitest';
import { urlBase64ToUint8Array } from './push-key';

describe('urlBase64ToUint8Array', () => {
  it('decodes an unpadded URL-safe base64 string into its bytes', () => {
    // "YQ" is the URL-safe base64 (no padding) for the single byte 0x61 ("a").
    expect(Array.from(urlBase64ToUint8Array('YQ'))).toEqual([97]);
  });

  it('converts URL-safe characters (- and _) before decoding', () => {
    // "-_" would be invalid standard base64; confirms the replace step runs
    // rather than throwing, and produces a Uint8Array of the expected length.
    const result = urlBase64ToUint8Array('--__');
    expect(result).toBeInstanceOf(Uint8Array);
    expect(result.length).toBe(3);
  });
});
