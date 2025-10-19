import { createBundlerClient, createPaymasterClient } from "viem/account-abstraction";
import { http } from "viem";
import { publicClient, monadChain } from "./viem-config";

// Get Pimlico API key from environment
const PIMLICO_API_KEY = import.meta.env.VITE_PIMLICO_API_KEY || "";

// Pimlico bundler URL for Monad Testnet
export const bundlerUrl = `https://api.pimlico.io/v2/${monadChain.id}/rpc${PIMLICO_API_KEY ? `?apikey=${PIMLICO_API_KEY}` : ""}`;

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

// Simple health check for the bundler endpoint. Attempts a JSON-RPC call to verify
// the endpoint returns valid JSON. Throws with details if the endpoint is not usable.
export async function pingBundler(timeout = 5000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);

  try {
    const res = await fetch(bundlerUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_chainId", params: [] }),
      signal: controller.signal,
    });

    const text = await res.text();

    if (!res.ok) {
      throw new Error(`${res.status}: ${text || res.statusText}`);
    }

    try {
      const json = JSON.parse(text);
      if (json.result === undefined && json.error === undefined) {
        throw new Error("Bundler returned invalid JSON-RPC response");
      }
      return json;
    } catch (e) {
      throw new Error(`Invalid JSON from bundler: ${e instanceof Error ? e.message : String(e)} -- body: ${text}`);
    }
  } finally {
    clearTimeout(id);
  }
}
