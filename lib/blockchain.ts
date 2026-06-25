import crypto from 'crypto';

interface BlockData {
  previousHash: string;
  timestamp: number;
  data: any;
  nonce?: number;
}

export function generateHash(blockProxy: Omit<BlockData, 'nonce'> & { nonce: number }): string {
  const { previousHash, timestamp, data, nonce } = blockProxy;
  return crypto
    .createHash('sha256')
    .update(previousHash + timestamp + JSON.stringify(data) + nonce)
    .digest('hex');
}

export function createBlock(previousHash: string, data: any) {
  const timestamp = Date.now();
  let nonce = 0;
  let hash = '';

  // Simple Proof of Work simulation (find hash starting with specific prefix, e.g., '0' for speed)
  // For a real app, difficulty would be much higher.
  // Here we just do a single hash to represent the block without heavy computation for UX speed.
  do {
    nonce++;
    hash = generateHash({ previousHash, timestamp, data, nonce });
  } while (!hash.startsWith('0')); // minimal difficulty

  return {
    previousHash,
    timestamp,
    data,
    nonce,
    hash,
  };
}
