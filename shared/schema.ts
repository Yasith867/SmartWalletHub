import { z } from "zod";

// Smart Account Schema
export const smartAccountSchema = z.object({
  id: z.string(),
  signerAddress: z.string(),
  smartAccountAddress: z.string().optional(),
  isDeployed: z.boolean().default(false),
  deploymentTxHash: z.string().optional(),
  createdAt: z.number(),
});

export type SmartAccount = z.infer<typeof smartAccountSchema>;

export const insertSmartAccountSchema = smartAccountSchema.omit({
  id: true,
});

export type InsertSmartAccount = z.infer<typeof insertSmartAccountSchema>;

// Monad Testnet Chain Configuration
export const monadTestnet = {
  id: 10143,
  name: 'Monad Testnet',
  network: 'monad-testnet',
  nativeCurrency: {
    name: 'MON',
    symbol: 'MON',
    decimals: 18,
  },
  rpcUrls: {
    default: {
      http: ['https://testnet-rpc.monad.xyz/'],
    },
    public: {
      http: ['https://testnet-rpc.monad.xyz/'],
    },
  },
  blockExplorers: {
    default: {
      name: 'Monad Explorer',
      url: 'https://testnet.monadexplorer.com/',
    },
  },
  testnet: true,
} as const;

// Wallet Status Types
export type WalletStatus = 'not_created' | 'creating' | 'deploying' | 'deployed' | 'error';

export interface WalletInfo {
  signerAddress: string;
  smartAccountAddress?: string;
  status: WalletStatus;
  deploymentTxHash?: string;
  error?: string;
}
