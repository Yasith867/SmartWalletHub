import { createBundlerClient, createPaymasterClient } from "viem/account-abstraction";
import { http } from "viem";
import { publicClient, monadChain } from "./viem-config";

// Get Pimlico API key from environment
const PIMLICO_API_KEY = import.meta.env.VITE_PIMLICO_API_KEY || "";

// Pimlico bundler URL for Monad Testnet
const bundlerUrl = `https://api.pimlico.io/v2/${monadChain.id}/rpc?apikey=${PIMLICO_API_KEY}`;

// Create bundler client for sending user operations
export const bundlerClient = createBundlerClient({
  client: publicClient,
  transport: http(bundlerUrl),
});

// Create paymaster client for gasless transactions
export const paymasterClient = createPaymasterClient({
  transport: http(bundlerUrl),
});

// Helper function to estimate gas for user operations
export async function estimateUserOperationGas() {
  // Default gas values for Monad Testnet
  // These should be adjusted based on network conditions
  return {
    maxFeePerGas: BigInt(1000000000), // 1 gwei
    maxPriorityFeePerGas: BigInt(1000000000), // 1 gwei
  };
}
