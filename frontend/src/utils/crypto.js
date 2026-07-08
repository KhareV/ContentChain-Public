// Cryptographic utilities for blockchain visualization

/**
 * Generate a simulated ECDSA keypair
 */
export const generateKeypair = () => {
  const privateKey =
    "0x" +
    Array.from({ length: 64 }, () =>
      Math.floor(Math.random() * 16).toString(16)
    ).join("");

  const publicKey =
    "0x04" +
    Array.from({ length: 128 }, () =>
      Math.floor(Math.random() * 16).toString(16)
    ).join("");

  // Derive address from public key (last 20 bytes of keccak256)
  const address = "0x" + publicKey.slice(-40);

  return { privateKey, publicKey, address };
};

/**
 * Simple hash function for demonstration
 */
export const simpleHash = (data) => {
  let hash = 0;
  const str = JSON.stringify(data);
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return "0x" + Math.abs(hash).toString(16).padStart(64, "0");
};

/**
 * Sign transaction with private key (simulated)
 */
export const signTransaction = (tx, privateKey) => {
  const txHash = simpleHash(tx);
  const signature = {
    r: "0x" + privateKey.slice(2, 34),
    s: "0x" + privateKey.slice(34, 66),
    v: 27 + (Math.random() > 0.5 ? 1 : 0),
  };
  return { txHash, signature };
};

/**
 * Verify signature (simulated)
 */
export const verifySignature = (tx, signature, publicKey) => {
  // In real implementation, this would use ECDSA verification
  return signature.r && signature.s && signature.v;
};

/**
 * Calculate Merkle root from transaction hashes
 */
export const calculateMerkleRoot = (txHashes) => {
  if (!txHashes || txHashes.length === 0) {
    return "0x0000000000000000000000000000000000000000000000000000000000000000";
  }

  if (txHashes.length === 1) return txHashes[0];

  let hashes = [...txHashes];

  while (hashes.length > 1) {
    const newLevel = [];

    for (let i = 0; i < hashes.length; i += 2) {
      const left = hashes[i];
      const right = i + 1 < hashes.length ? hashes[i + 1] : hashes[i];
      const combined = simpleHash({ left, right });
      newLevel.push(combined);
    }

    hashes = newLevel;
  }

  return hashes[0];
};

/**
 * Build Merkle tree structure
 */
export const buildMerkleTree = (txHashes) => {
  if (!txHashes || txHashes.length === 0) return { root: null, tree: [] };

  const tree = [txHashes];
  let currentLevel = txHashes;

  while (currentLevel.length > 1) {
    const newLevel = [];

    for (let i = 0; i < currentLevel.length; i += 2) {
      const left = currentLevel[i];
      const right =
        i + 1 < currentLevel.length ? currentLevel[i + 1] : currentLevel[i];
      const combined = simpleHash({ left, right });
      newLevel.push(combined);
    }

    tree.push(newLevel);
    currentLevel = newLevel;
  }

  return { root: currentLevel[0], tree };
};

/**
 * Proof of Work mining (simplified)
 */
export const mineBlock = (blockHeader, difficulty) => {
  let nonce = 0;
  const target = "0".repeat(difficulty);

  while (nonce < 1000000) {
    const hash = simpleHash({ ...blockHeader, nonce });
    if (hash.startsWith("0x" + target)) {
      return { nonce, hash, attempts: nonce + 1 };
    }
    nonce++;
  }

  return {
    nonce: 0,
    hash: simpleHash({ ...blockHeader, nonce: 0 }),
    attempts: 1000000,
  };
};

/**
 * Validate block hash
 */
export const validateBlockHash = (block, difficulty) => {
  const calculatedHash = simpleHash({
    number: block.number,
    timestamp: block.timestamp,
    previousHash: block.previousHash,
    merkleRoot: block.merkleRoot,
    nonce: block.nonce,
  });

  const target = "0".repeat(difficulty);
  return calculatedHash === block.hash && block.hash.startsWith("0x" + target);
};

/**
 * Generate transaction hash
 */
export const generateTxHash = (tx) => {
  return simpleHash({
    from: tx.from,
    to: tx.to,
    value: tx.value,
    nonce: tx.nonce,
    gasPrice: tx.gasPrice,
    gasLimit: tx.gasLimit,
    data: tx.data,
    timestamp: tx.timestamp,
  });
};

/**
 * Calculate gas cost
 */
export const calculateGasCost = (gasUsed, gasPrice) => {
  return (gasUsed * gasPrice) / 1e9; // Convert from Gwei to ETH
};

/**
 * Validate transaction
 */
export const validateTransaction = (tx, senderBalance, senderNonce) => {
  const errors = [];

  if (!tx.from || !tx.to) errors.push("Invalid addresses");
  if (tx.value < 0) errors.push("Invalid value");
  if (tx.nonce !== senderNonce) errors.push("Invalid nonce");
  if (tx.value > senderBalance) errors.push("Insufficient balance");
  if (tx.gasLimit < 21000) errors.push("Gas limit too low");

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Generate random transaction for simulation
 */
export const generateRandomTx = (fromAddress) => {
  const toAddress =
    "0x" +
    Array.from({ length: 40 }, () =>
      Math.floor(Math.random() * 16).toString(16)
    ).join("");

  const value = (Math.random() * 5).toFixed(4);

  return {
    from: fromAddress,
    to: toAddress,
    value: parseFloat(value),
    nonce: Math.floor(Math.random() * 100),
    gasPrice: Math.floor(20 + Math.random() * 50), // 20-70 Gwei
    gasLimit: 21000,
    data: "0x",
    timestamp: Date.now(),
  };
};
