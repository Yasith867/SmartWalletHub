import { createContext, useContext, useState, useCallback, ReactNode } from "react";
import { type WalletInfo } from "@shared/schema";
import { ethers } from "ethers";
import { provider as defaultProvider, MONAD_CHAIN_ID } from "@/lib/viem-config";
import { useToast } from "@/hooks/use-toast";

interface SmartAccountContextType {
  walletInfo: WalletInfo | null;
  isLoading: boolean;
  error: string | null;
  privateKey: string | null;
  signer: any | null;
  provider: any | null;
  createSmartAccount: () => Promise<void>;
  deploySmartAccount: () => Promise<void>;
  resetWallet: () => void;
  importPrivateKey: (key: string) => Promise<void>;
}

const SmartAccountContext = createContext<SmartAccountContextType | undefined>(
  undefined
);

export function SmartAccountProvider({ children }: { children: ReactNode }) {
  const [walletInfo, setWalletInfo] = useState<WalletInfo | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [privateKey, setPrivateKey] = useState<string | null>(null);
  const [signer, setSigner] = useState<ethers.Signer | null>(null);
  const [provider, setProvider] = useState<ethers.JsonRpcProvider | ethers.BrowserProvider | null>(defaultProvider as any);
  const { toast } = useToast();

  // Connect using MetaMask (recommended)
  const createSmartAccount = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      setWalletInfo({ signerAddress: "", status: "connecting" });

      if (typeof (window as any).ethereum === "undefined") {
        throw new Error("MetaMask not detected. Please install MetaMask or use the Import Wallet option.");
      }

      // Request accounts from MetaMask
      const browserProvider = new ethers.BrowserProvider((window as any).ethereum);
      await browserProvider.send("eth_requestAccounts", []);
      const signerInstance = await browserProvider.getSigner();
      const address = await signerInstance.getAddress();

      setSigner(signerInstance);
      setProvider(browserProvider as any);

      const newWalletInfo: WalletInfo = {
        signerAddress: address,
        smartAccountAddress: undefined,
        status: "connected",
      } as any;

      setWalletInfo(newWalletInfo);
      setIsLoading(false);

      toast({
        title: "Wallet Connected",
        description: `Connected to ${address}`,
      });
    } catch (err) {
      console.error("Error connecting wallet:", err);
      const errorMessage = err instanceof Error ? err.message : "Failed to connect wallet";
      setError(errorMessage);
      setIsLoading(false);

      toast({
        variant: "destructive",
        title: "Connection Failed",
        description: errorMessage,
      });
    }
  }, [toast]);

  // Import a raw private key and connect to the configured RPC
  const importPrivateKey = useCallback(async (key: string) => {
    try {
      setIsLoading(true);
      setError(null);

      const trimmed = key.trim();
      if (!trimmed.startsWith("0x") || trimmed.length !== 66) {
        throw new Error("Invalid private key format. Must start with 0x followed by 64 hex characters.");
      }

      const rpcProvider = defaultProvider as any;
      const wallet = new ethers.Wallet(trimmed, rpcProvider as any);
      const address = await wallet.getAddress();

      setPrivateKey(trimmed);
      setSigner(wallet as any);
      setProvider(rpcProvider as any);

      const newWalletInfo: WalletInfo = {
        signerAddress: address,
        smartAccountAddress: undefined,
        status: "connected",
      } as any;

      setWalletInfo(newWalletInfo);
      setIsLoading(false);

      toast({
        title: "Wallet Imported",
        description: `Imported address ${address}`,
      });
    } catch (err) {
      console.error("Error importing private key:", err);
      const errorMessage = err instanceof Error ? err.message : "Failed to import private key";
      setError(errorMessage);
      setIsLoading(false);

      toast({
        variant: "destructive",
        title: "Import Failed",
        description: errorMessage,
      });
      throw err;
    }
  }, [toast]);

  // Deploy equivalent: make a simple 0-value transaction to self to verify network and create an on-chain tx
  const deploySmartAccount = useCallback(async () => {
    if (!signer) {
      const errorMsg = "Wallet not connected. Please connect via MetaMask or import a private key.";
      setError(errorMsg);
      toast({ variant: "destructive", title: "Cannot Send Transaction", description: errorMsg });
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      toast({ title: "Sending transaction", description: "Submitting a test transaction to the network..." });

      // send 0 ETH to self to create a transaction
      const tx = await signer.sendTransaction({ to: await signer.getAddress(), value: 0 });

      toast({ title: "Transaction Submitted", description: `Hash: ${tx.hash}` });

      const receipt = await tx.wait();

      const updatedWalletInfo: WalletInfo = {
        signerAddress: walletInfo?.signerAddress || (await signer.getAddress()),
        smartAccountAddress: undefined,
        status: "deployed",
        deploymentTxHash: receipt.transactionHash,
      } as any;

      setWalletInfo(updatedWalletInfo);

      // Save to backend for tracking (non-blocking)
      try {
        await fetch("/api/smart-accounts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            signerAddress: updatedWalletInfo.signerAddress,
            smartAccountAddress: updatedWalletInfo.smartAccountAddress,
            isDeployed: true,
            deploymentTxHash: updatedWalletInfo.deploymentTxHash,
            createdAt: Date.now(),
            chainId: MONAD_CHAIN_ID,
          }),
        });
      } catch (err) {
        console.warn("Failed to save to backend:", err);
      }

      setIsLoading(false);
      toast({ title: "✓ Transaction Confirmed", description: `Tx: ${receipt.transactionHash}` });
    } catch (err) {
      console.error("Error sending transaction:", err);
      const errorMessage = err instanceof Error ? err.message : "Failed to send transaction";
      setError(errorMessage);
      setIsLoading(false);
      toast({ variant: "destructive", title: "Transaction Failed", description: errorMessage });
    }
  }, [signer, walletInfo, toast]);

  const resetWallet = useCallback(() => {
    setWalletInfo(null);
    setSigner(null);
    setProvider(defaultProvider as any);
    setPrivateKey(null);
    setError(null);

    toast({ title: "Wallet Reset", description: "You can now connect or import a different wallet." });
  }, [toast]);

  return (
    <SmartAccountContext.Provider
      value={{
        walletInfo,
        isLoading,
        error,
        privateKey,
        signer,
        provider,
        createSmartAccount,
        deploySmartAccount,
        resetWallet,
        importPrivateKey,
      }}
    >
      {children}
    </SmartAccountContext.Provider>
  );
}

export function useSmartAccount() {
  const context = useContext(SmartAccountContext);
  if (context === undefined) {
    throw new Error("useSmartAccount must be used within a SmartAccountProvider");
  }
  return context;
}
