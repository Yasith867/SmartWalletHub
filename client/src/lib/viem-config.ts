import { monadTestnet } from "@shared/schema";
import { ethers } from "ethers";

const rpcUrl = import.meta.env.VITE_RPC_URL || monadTestnet.rpcUrls.default.http[0];
const chainId = Number(import.meta.env.VITE_CHAIN_ID || monadTestnet.id);

export const provider = new ethers.JsonRpcProvider(rpcUrl);
export const MONAD_CHAIN_ID = chainId;
export const MONAD_NETWORK_NAME = monadTestnet.name;
