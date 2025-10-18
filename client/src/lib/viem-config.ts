import { createPublicClient, http, type Chain } from "viem";
import { monadTestnet } from "@shared/schema";

export const monadChain: Chain = {
  id: monadTestnet.id,
  name: monadTestnet.name,
  network: monadTestnet.network,
  nativeCurrency: monadTestnet.nativeCurrency,
  rpcUrls: monadTestnet.rpcUrls,
  blockExplorers: monadTestnet.blockExplorers,
  testnet: monadTestnet.testnet,
};

export const publicClient = createPublicClient({
  chain: monadChain,
  transport: http(monadTestnet.rpcUrls.default.http[0]),
});
