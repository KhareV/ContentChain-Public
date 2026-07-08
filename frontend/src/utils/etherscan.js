// Etherscan API integration for fetching real blockchain data

// Use environment variable if available, otherwise use a default/demo key
const ETHERSCAN_API_KEY =
  import.meta.env.VITE_ETHERSCAN_API_KEY ||
  "JB7E5VSDWQTVI74G2KUA2YV4K4JB26MHSH";

// Etherscan API V2 - unified endpoint for all chains
const ETHERSCAN_API_URL = "https://api.etherscan.io/v2/api";
const SEPOLIA_CHAIN_ID = 11155111; // Sepolia testnet chain ID

// Debug: Log API key status (first/last 4 chars only for security)
if (ETHERSCAN_API_KEY) {
  console.log(
    `📡 Etherscan API V2 configured: ${ETHERSCAN_API_KEY.slice(
      0,
      4
    )}...${ETHERSCAN_API_KEY.slice(-4)}`
  );
  console.log(`🔗 Target chain: Sepolia (${SEPOLIA_CHAIN_ID})`);
} else {
  console.warn("⚠️ No Etherscan API key found - will use simulation mode");
}

// Contract addresses from .env - YOUR DEPLOYED CONTRACTS
export const CONTRACTS = {
  CONTENT_NFT:
    import.meta.env.VITE_CONTENT_NFT_ADDRESS ||
    "0x885998D966bA46304EfbE4F2946126A1C4E87953",
  LICENSE_MANAGER:
    import.meta.env.VITE_LICENSE_MANAGER_ADDRESS ||
    "0x1C4FE9096Dc0aE04d22f5a7d041A64182FD463D6",
  CONTENT_VERIFICATION:
    import.meta.env.VITE_CONTENT_VERIFICATION_ADDRESS ||
    "0xff508f5D4F8248dCbDb78bB87120cc3C0544AfA4",
  USER_PROFILE:
    import.meta.env.VITE_USER_PROFILE_ADDRESS ||
    "0xdd85786AbD93ea475579310340791F6aa0657fA5",
  REVIEW_SYSTEM:
    import.meta.env.VITE_REVIEW_SYSTEM_ADDRESS ||
    "0x3DBAD5df59D97d70b0f760A1e4DddaEE78aFDDdD",
};

// Log contract addresses being used
console.log("📋 ContentChain Contracts:", {
  CONTENT_NFT: CONTRACTS.CONTENT_NFT,
  LICENSE_MANAGER: CONTRACTS.LICENSE_MANAGER,
  CONTENT_VERIFICATION: CONTRACTS.CONTENT_VERIFICATION,
  USER_PROFILE: CONTRACTS.USER_PROFILE,
  REVIEW_SYSTEM: CONTRACTS.REVIEW_SYSTEM,
});

/**
 * Fetch contract transactions from Etherscan
 */
export const fetchContractTransactions = async (
  contractAddress,
  startBlock = 0
) => {
  try {
    const response = await fetch(
      `${ETHERSCAN_API_URL}?chainid=${SEPOLIA_CHAIN_ID}&module=account&action=txlist&address=${contractAddress}&startblock=${startBlock}&endblock=99999999&sort=desc&apikey=${ETHERSCAN_API_KEY}`
    );
    const data = await response.json();

    if (data.status === "1") {
      return data.result.map((tx) => ({
        hash: tx.hash,
        from: tx.from,
        to: tx.to,
        value: parseInt(tx.value) / 1e18, // Convert from wei to ETH
        timestamp: parseInt(tx.timeStamp) * 1000,
        blockNumber: parseInt(tx.blockNumber),
        gasPrice: parseInt(tx.gasPrice) / 1e9, // Convert to Gwei
        gasUsed: parseInt(tx.gasUsed),
        functionName: tx.functionName || "Unknown",
        isError: tx.isError === "1",
      }));
    }
    return [];
  } catch (error) {
    console.error("Error fetching transactions:", error);
    return [];
  }
};

/**
 * Fetch internal transactions (contract-to-contract calls)
 */
export const fetchInternalTransactions = async (contractAddress) => {
  try {
    const response = await fetch(
      `${ETHERSCAN_API_URL}?chainid=${SEPOLIA_CHAIN_ID}&module=account&action=txlistinternal&address=${contractAddress}&sort=desc&apikey=${ETHERSCAN_API_KEY}`
    );
    const data = await response.json();

    if (data.status === "1") {
      return data.result.map((tx) => ({
        hash: tx.hash,
        from: tx.from,
        to: tx.to,
        value: parseInt(tx.value) / 1e18,
        timestamp: parseInt(tx.timeStamp) * 1000,
        blockNumber: parseInt(tx.blockNumber),
        type: tx.type,
      }));
    }
    return [];
  } catch (error) {
    console.error("Error fetching internal transactions:", error);
    return [];
  }
};

/**
 * Fetch block details from Etherscan
 */
export const fetchBlockDetails = async (blockNumber) => {
  try {
    const response = await fetch(
      `${ETHERSCAN_API_URL}?chainid=${SEPOLIA_CHAIN_ID}&module=proxy&action=eth_getBlockByNumber&tag=${blockNumber.toString(
        16
      )}&boolean=true&apikey=${ETHERSCAN_API_KEY}`
    );
    const data = await response.json();

    if (data.result) {
      const block = data.result;
      return {
        number: parseInt(block.number, 16),
        hash: block.hash,
        parentHash: block.parentHash,
        timestamp: parseInt(block.timestamp, 16) * 1000,
        miner: block.miner,
        difficulty: parseInt(block.difficulty, 16),
        gasLimit: parseInt(block.gasLimit, 16),
        gasUsed: parseInt(block.gasUsed, 16),
        transactions: Array.isArray(block.transactions)
          ? block.transactions.length
          : 0,
        nonce: block.nonce,
        baseFeePerGas: block.baseFeePerGas
          ? parseInt(block.baseFeePerGas, 16) / 1e9
          : 0,
      };
    }
    return null;
  } catch (error) {
    console.error("Error fetching block details:", error);
    return null;
  }
};

/**
 * Fetch latest block number
 */
export const fetchLatestBlockNumber = async () => {
  try {
    const url = `${ETHERSCAN_API_URL}?chainid=${SEPOLIA_CHAIN_ID}&module=proxy&action=eth_blockNumber&apikey=${ETHERSCAN_API_KEY}`;
    const response = await fetch(url);

    if (!response.ok) {
      console.warn(
        `⚠️ Etherscan API returned status ${response.status}: ${response.statusText}`
      );
      return null;
    }

    const data = await response.json();

    // Check for API error response
    if (data.status === "0" && data.message) {
      console.warn(`⚠️ Etherscan API error: ${data.message}`);
      if (data.result) {
        console.warn(`   Details: ${data.result}`);
      }
      return null;
    }

    if (!data.result) {
      console.warn("⚠️ Etherscan API returned no result");
      return null;
    }

    const blockNumber = parseInt(data.result, 16);
    console.log(`✅ Latest Sepolia block: ${blockNumber}`);
    return blockNumber;
  } catch (error) {
    console.warn(
      "⚠️ Unable to fetch latest block from Etherscan:",
      error.message
    );
    return null;
  }
};

/**
 * Fetch transaction details
 */
export const fetchTransactionDetails = async (txHash) => {
  try {
    const response = await fetch(
      `${ETHERSCAN_API_URL}?chainid=${SEPOLIA_CHAIN_ID}&module=proxy&action=eth_getTransactionByHash&txhash=${txHash}&apikey=${ETHERSCAN_API_KEY}`
    );
    const data = await response.json();

    if (data.result) {
      const tx = data.result;
      return {
        hash: tx.hash,
        from: tx.from,
        to: tx.to,
        value: parseInt(tx.value, 16) / 1e18,
        gasPrice: parseInt(tx.gasPrice, 16) / 1e9,
        gas: parseInt(tx.gas, 16),
        nonce: parseInt(tx.nonce, 16),
        blockNumber: parseInt(tx.blockNumber, 16),
        blockHash: tx.blockHash,
        transactionIndex: parseInt(tx.transactionIndex, 16),
        input: tx.input,
        v: tx.v,
        r: tx.r,
        s: tx.s,
      };
    }
    return null;
  } catch (error) {
    console.error("Error fetching transaction details:", error);
    return null;
  }
};

/**
 * Fetch transaction receipt
 */
export const fetchTransactionReceipt = async (txHash) => {
  try {
    const response = await fetch(
      `${ETHERSCAN_API_URL}?chainid=${SEPOLIA_CHAIN_ID}&module=proxy&action=eth_getTransactionReceipt&txhash=${txHash}&apikey=${ETHERSCAN_API_KEY}`
    );
    const data = await response.json();

    if (data.result) {
      const receipt = data.result;
      return {
        transactionHash: receipt.transactionHash,
        blockNumber: parseInt(receipt.blockNumber, 16),
        blockHash: receipt.blockHash,
        gasUsed: parseInt(receipt.gasUsed, 16),
        cumulativeGasUsed: parseInt(receipt.cumulativeGasUsed, 16),
        status: parseInt(receipt.status, 16) === 1,
        logs: receipt.logs,
        contractAddress: receipt.contractAddress,
      };
    }
    return null;
  } catch (error) {
    console.error("Error fetching transaction receipt:", error);
    return null;
  }
};

/**
 * Fetch ETH balance
 */
export const fetchEthBalance = async (address) => {
  try {
    const response = await fetch(
      `${ETHERSCAN_API_URL}?chainid=${SEPOLIA_CHAIN_ID}&module=account&action=balance&address=${address}&tag=latest&apikey=${ETHERSCAN_API_KEY}`
    );
    const data = await response.json();

    if (data.status === "1") {
      return parseInt(data.result) / 1e18;
    }
    return 0;
  } catch (error) {
    console.error("Error fetching ETH balance:", error);
    return 0;
  }
};

/**
 * Fetch contract ABI (if verified)
 */
export const fetchContractABI = async (contractAddress) => {
  try {
    const response = await fetch(
      `${ETHERSCAN_API_URL}?chainid=${SEPOLIA_CHAIN_ID}&module=contract&action=getabi&address=${contractAddress}&apikey=${ETHERSCAN_API_KEY}`
    );
    const data = await response.json();

    if (data.status === "1") {
      return JSON.parse(data.result);
    }
    return null;
  } catch (error) {
    console.error("Error fetching contract ABI:", error);
    return null;
  }
};

/**
 * Fetch gas oracle data
 */
export const fetchGasPrice = async () => {
  try {
    const response = await fetch(
      `${ETHERSCAN_API_URL}?chainid=${SEPOLIA_CHAIN_ID}&module=gastracker&action=gasoracle&apikey=${ETHERSCAN_API_KEY}`
    );
    const data = await response.json();

    if (data.status === "1") {
      return {
        low: parseFloat(data.result.SafeGasPrice),
        average: parseFloat(data.result.ProposeGasPrice),
        high: parseFloat(data.result.FastGasPrice),
        suggestBaseFee: parseFloat(data.result.suggestBaseFee || 0),
        gasUsedRatio: parseFloat(data.result.gasUsedRatio || 0),
      };
    }
    return { low: 1, average: 2, high: 3 };
  } catch (error) {
    console.error("Error fetching gas price:", error);
    return { low: 1, average: 2, high: 3 };
  }
};

/**
 * Build Merkle tree from transaction hashes in a block
 */
export const buildMerkleTreeFromBlock = async (blockNumber) => {
  try {
    const block = await fetchBlockDetails(blockNumber);
    if (!block || !block.transactions) return null;

    // Fetch actual transaction hashes
    const response = await fetch(
      `${ETHERSCAN_API_URL}?chainid=${SEPOLIA_CHAIN_ID}&module=proxy&action=eth_getBlockByNumber&tag=${blockNumber.toString(
        16
      )}&boolean=false&apikey=${ETHERSCAN_API_KEY}`
    );
    const data = await response.json();

    if (data.result && data.result.transactions) {
      return {
        txHashes: data.result.transactions,
        count: data.result.transactions.length,
        blockHash: data.result.hash,
        merkleRoot: data.result.transactionsRoot,
      };
    }
    return null;
  } catch (error) {
    console.error("Error building Merkle tree:", error);
    return null;
  }
};

/**
 * Fetch multiple blocks for blockchain visualization
 */
export const fetchBlockRange = async (startBlock, count = 10) => {
  try {
    const promises = [];
    for (let i = 0; i < count; i++) {
      promises.push(fetchBlockDetails(startBlock - i));
    }
    const blocks = await Promise.all(promises);
    return blocks.filter((block) => block !== null);
  } catch (error) {
    console.error("Error fetching block range:", error);
    return [];
  }
};

/**
 * Aggregate statistics for all ContentChain contracts
 */
export const fetchContentChainStats = async () => {
  try {
    const contractAddresses = Object.values(CONTRACTS);
    const txPromises = contractAddresses.map((addr) =>
      fetchContractTransactions(addr)
    );
    const allTxs = await Promise.all(txPromises);

    const totalTxs = allTxs.reduce((sum, txs) => sum + txs.length, 0);
    const totalValue = allTxs.reduce(
      (sum, txs) => sum + txs.reduce((s, tx) => s + tx.value, 0),
      0
    );

    return {
      totalTransactions: totalTxs,
      totalValue: totalValue,
      contracts: contractAddresses.length,
      byContract: Object.fromEntries(
        Object.entries(CONTRACTS).map(([name, addr], idx) => [
          name,
          {
            address: addr,
            transactions: allTxs[idx]?.length || 0,
            value: allTxs[idx]?.reduce((s, tx) => s + tx.value, 0) || 0,
          },
        ])
      ),
    };
  } catch (error) {
    console.error("Error fetching ContentChain stats:", error);
    return null;
  }
};

/**
 * Watch for new transactions on a contract (polling)
 */
export const watchContractTransactions = (
  contractAddress,
  callback,
  interval = 10000
) => {
  let lastBlockNumber = 0;

  const poll = async () => {
    try {
      const latestBlock = await fetchLatestBlockNumber();
      if (lastBlockNumber === 0) {
        lastBlockNumber = latestBlock;
        return;
      }

      if (latestBlock > lastBlockNumber) {
        const newTxs = await fetchContractTransactions(
          contractAddress,
          lastBlockNumber + 1
        );
        if (newTxs.length > 0) {
          callback(newTxs);
        }
        lastBlockNumber = latestBlock;
      }
    } catch (error) {
      console.error("Error watching transactions:", error);
    }
  };

  poll(); // Initial poll
  const intervalId = setInterval(poll, interval);

  return () => clearInterval(intervalId); // Cleanup function
};
