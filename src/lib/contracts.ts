export const CONTRACTS = {
  VAULT_FACTORY: "0x5FbDB2315678afecb367f032d93F642f64180aa3",
  ORACLE_ADAPTER: "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512",
  LENDING_POOL: "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0",
  FRACTIONALIZER: "0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9",
  LIQUIDATOR: "0x0000000000000000000000000000000000000000",
} as const;

export const LENDING_POOL_ABI = [
  {
    type: "function",
    name: "deposit",
    stateMutability: "payable",
    inputs: [],
    outputs: [],
  },
  {
    type: "function",
    name: "totalDeposits",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint256" }],
  },
  {
    type: "function",
    name: "totalBorrowed",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint256" }],
  },
  {
    type: "function",
    name: "getBorrowRate",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint256" }],
  },
] as const;

export const MOCK_NFT = "0xDc64a140Aa3E981100a9becA4E685f962f0cF6C9";

export const VAULT_ABI = [
  { type: "function", name: "depositor", stateMutability: "view", inputs: [], outputs: [{ type: "address" }] },
  { type: "function", name: "collection", stateMutability: "view", inputs: [], outputs: [{ type: "address" }] },
  { type: "function", name: "tokenId", stateMutability: "view", inputs: [], outputs: [{ type: "uint256" }] },
  { type: "function", name: "status", stateMutability: "view", inputs: [], outputs: [{ type: "uint8" }] },
] as const;

export const VAULT_FACTORY_ABI = [
  { type: "function", name: "createVault", stateMutability: "nonpayable", inputs: [{ type: "address" }, { type: "uint256" }], outputs: [{ type: "address" }] },
  { type: "function", name: "nftToVault", stateMutability: "view", inputs: [{ type: "address" }, { type: "uint256" }], outputs: [{ type: "address" }] },
  { type: "event", name: "VaultCreated", inputs: [
    { type: "address", indexed: true, name: "vault" },
    { type: "address", indexed: true, name: "depositor" },
    { type: "address", indexed: true, name: "collection" },
    { type: "uint256", indexed: false, name: "tokenId" },
  ]},
] as const;

export const MOCK_NFT_ABI = [
  { type: "function", name: "ownerOf", stateMutability: "view", inputs: [{ type: "uint256" }], outputs: [{ type: "address" }] },
  { type: "function", name: "approve", stateMutability: "nonpayable", inputs: [{ type: "address" }, { type: "uint256" }], outputs: [] },
] as const;

export const LENDING_POOL_ABI_FULL = [
  ...LENDING_POOL_ABI,
  { type: "function", name: "borrow", stateMutability: "nonpayable", inputs: [{ type: "address" }, { type: "uint256" }], outputs: [] },
  { type: "function", name: "repay", stateMutability: "payable", inputs: [{ type: "address" }], outputs: [] },
  { type: "function", name: "getDebt", stateMutability: "view", inputs: [{ type: "address" }], outputs: [{ type: "uint256" }] },
  { type: "function", name: "getHealthFactor", stateMutability: "view", inputs: [{ type: "address" }], outputs: [{ type: "uint256" }] },
] as const;

export const FRACTIONALIZER_ABI = [
  { type: "function", name: "fractionalize", stateMutability: "nonpayable", inputs: [
    { type: "address", name: "vaultAddr" },
    { type: "string", name: "name" },
    { type: "string", name: "symbol" },
    { type: "uint256", name: "totalShares" },
  ], outputs: [{ type: "address" }] },
  { type: "function", name: "redeem", stateMutability: "nonpayable", inputs: [{ type: "address", name: "vaultAddr" }], outputs: [] },
  { type: "function", name: "vaultToShares", stateMutability: "view", inputs: [{ type: "address" }], outputs: [{ type: "address" }] },
  { type: "function", name: "redemptionThreshold", stateMutability: "view", inputs: [], outputs: [{ type: "uint256" }] },
] as const;

export const NFTSHARES_ABI = [
  { type: "function", name: "balanceOf", stateMutability: "view", inputs: [{ type: "address" }], outputs: [{ type: "uint256" }] },
  { type: "function", name: "totalSupply", stateMutability: "view", inputs: [], outputs: [{ type: "uint256" }] },
  { type: "function", name: "approve", stateMutability: "nonpayable", inputs: [{ type: "address" }, { type: "uint256" }], outputs: [{ type: "bool" }] },
  { type: "function", name: "symbol", stateMutability: "view", inputs: [], outputs: [{ type: "string" }] },
] as const;