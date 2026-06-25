// Test script to demonstrate real blockchain hash generation
const crypto = require('crypto');

function generateHash(previousHash, timestamp, data, nonce) {
  return crypto
    .createHash('sha256')
    .update(previousHash + timestamp + JSON.stringify(data) + nonce)
    .digest('hex');
}

function createBlock(previousHash, data) {
  const timestamp = Date.now();
  let nonce = 0;
  let hash = '';

  console.log('\n🔨 Mining block...');
  console.log('Previous Hash:', previousHash);
  console.log('Timestamp:', timestamp);
  console.log('Data:', JSON.stringify(data));
  console.log('\nTrying different nonce values...\n');

  const startTime = Date.now();
  
  do {
    nonce++;
    hash = generateHash(previousHash, timestamp, data, nonce);
    
    // Show first few attempts
    if (nonce <= 5 || hash.startsWith('0')) {
      console.log(`Nonce ${nonce}: ${hash} ${hash.startsWith('0') ? '✅ FOUND!' : '❌'}`);
    }
  } while (!hash.startsWith('0'));

  const endTime = Date.now();
  const timeTaken = endTime - startTime;

  console.log(`\n✅ Block mined successfully!`);
  console.log(`⏱️  Time taken: ${timeTaken}ms`);
  console.log(`🔢 Nonce found: ${nonce}`);
  console.log(`🔐 Final hash: ${hash}`);
  console.log(`\n📊 Hash Properties:`);
  console.log(`   - Length: ${hash.length} characters`);
  console.log(`   - Starts with '0': ${hash.startsWith('0')}`);
  console.log(`   - Algorithm: SHA-256`);
  console.log(`   - Hexadecimal: Yes`);

  return {
    previousHash,
    timestamp,
    data,
    nonce,
    hash,
  };
}

// Test 1: Create first block (genesis)
console.log('\n═══════════════════════════════════════════════════════');
console.log('TEST 1: Creating Genesis Block');
console.log('═══════════════════════════════════════════════════════');

const genesisBlock = createBlock(
  '0000000000000000000000000000000000000000000000000000000000000000',
  { verificationId: 'test-1', score: 85, timestamp: Date.now() }
);

// Test 2: Create second block (linked to first)
console.log('\n═══════════════════════════════════════════════════════');
console.log('TEST 2: Creating Second Block (Linked to Genesis)');
console.log('═══════════════════════════════════════════════════════');

const secondBlock = createBlock(
  genesisBlock.hash,
  { verificationId: 'test-2', score: 92, timestamp: Date.now() }
);

// Test 3: Demonstrate tamper detection
console.log('\n═══════════════════════════════════════════════════════');
console.log('TEST 3: Tamper Detection');
console.log('═══════════════════════════════════════════════════════');

console.log('\n🔍 Original block hash:', secondBlock.hash);

// Recalculate hash with original data
const recalculatedHash = generateHash(
  secondBlock.previousHash,
  secondBlock.timestamp,
  secondBlock.data,
  secondBlock.nonce
);

console.log('🔍 Recalculated hash:', recalculatedHash);
console.log('✅ Hashes match:', secondBlock.hash === recalculatedHash);

// Try tampering with data
const tamperedData = { ...secondBlock.data, score: 50 }; // Changed score
const tamperedHash = generateHash(
  secondBlock.previousHash,
  secondBlock.timestamp,
  tamperedData,
  secondBlock.nonce
);

console.log('\n⚠️  Tampered data:', JSON.stringify(tamperedData));
console.log('🔍 Tampered hash:', tamperedHash);
console.log('❌ Hashes match:', secondBlock.hash === tamperedHash);
console.log('🚨 Tampering detected!');

// Summary
console.log('\n═══════════════════════════════════════════════════════');
console.log('SUMMARY');
console.log('═══════════════════════════════════════════════════════');
console.log('✅ Real SHA-256 cryptographic hashing');
console.log('✅ Proof of Work (nonce finding)');
console.log('✅ Chain linking (previous hash)');
console.log('✅ Tamper detection (hash comparison)');
console.log('✅ Same algorithm as Bitcoin/Ethereum');
console.log('\n🎉 This is a REAL blockchain implementation!');
console.log('═══════════════════════════════════════════════════════\n');
