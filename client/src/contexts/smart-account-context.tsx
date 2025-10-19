import { createContext, useContext, useState, useCallback, ReactNode } from "react";
import { type WalletInfo } from "@shared/schema";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";
import { Implementation, toMetaMaskSmartAccount } from "@metamask/delegation-toolkit";
import { bundlerClient, estimateUserOperationGas, pingBundler } from "@/lib/bundler-config";
import { publicClient } from "@/lib/viem-config";
import { useToast } from "@/hooks/use-toast";
import type { PrivateKeyAccount } from "viem/accounts";

interface SmartAccountContextType {
  walletInfo: WalletInfo | null;
  isLoading: boolean;
  error: string | null;
  privateKey: string | null;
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
  const [smartAccount, setSmartAccount] = useState<any>(null);
  const [signerAccount, setSignerAccount] = useState<PrivateKeyAccount | null>(null);
  const { toast } = useToast();

  const createSmartAccountFromKey = async (key: string) => {
    const account = privateKeyToAccount(key as `0x${string}`);
    setSignerAccount(account);
    setPrivateKey(key);

    const smartAcc = await toMetaMaskSmartAccount({
      client: publicClient,
      implementation: Implementation.Hybrid,
      deployParams: [account.address, [], [], []],
      deploySalt: "0x0000000000000000000000000000000000000000000000000000000000000000",
      signer: { account },
    });

    setSmartAccount(smartAcc);

    const isDeployed = await smartAcc.isDeployed();

    return {
      account,
      smartAcc,
      isDeployed,
    };
  };

  const createSmartAccount = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      setWalletInfo({
        signerAddress: "",
        status: "creating",
      });

      toast({
        title: "Creating Smart Account",
        description: "Generating your signer account...",
      });

      const newPrivateKey = generatePrivateKey();
      
      const { account, smartAcc, isDeployed } = await createSmartAccountFromKey(newPrivateKey);

      const newWalletInfo: WalletInfo = {
        signerAddress: account.address,
        smartAccountAddress: smartAcc.address,
        status: isDeployed ? "deployed" : "not_created",
      };

      setWalletInfo(newWalletInfo);
      setIsLoading(false);

      toast({
        title: "Smart Account Created",
        description: isDeployed 
          ? "Your smart account is already deployed!"
          : "Save your private key securely before deploying!",
      });
    } catch (err) {
      console.error("Error creating smart account:", err);
      const errorMessage = err instanceof Error ? err.message : "Failed to create smart account";
      setError(errorMessage);
      setWalletInfo({
        signerAddress: "",
        status: "error",
        error: errorMessage,
      });
      setIsLoading(false);

      toast({
        variant: "destructive",
        title: "Error Creating Account",
        description: errorMessage,
      });
    }
  }, [toast]);

  const importPrivateKey = useCallback(async (key: string) => {
    try {
      setIsLoading(true);
      setError(null);

      toast({
        title: "Importing Wallet",
        description: "Restoring your smart account...",
      });

      const { account, smartAcc, isDeployed } = await createSmartAccountFromKey(key);

      const newWalletInfo: WalletInfo = {
        signerAddress: account.address,
        smartAccountAddress: smartAcc.address,
        status: isDeployed ? "deployed" : "not_created",
      };

      setWalletInfo(newWalletInfo);
      setIsLoading(false);

      toast({
        title: "Wallet Imported",
        description: "Your smart account has been restored.",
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
    }
  }, [toast]);

  const deploySmartAccount = useCallback(async () => {
    if (!smartAccount || !signerAccount) {
      const errorMsg = "Smart account not created yet. Please create one first.";
      setError(errorMsg);
      toast({
        variant: "destructive",
        title: "Cannot Deploy",
        description: errorMsg,
      });
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      
      setWalletInfo(prev => prev ? { ...prev, status: "deploying" } : null);

      toast({
        title: "Deploying Smart Account",
        description: "Submitting user operation to Pimlico bundler...",
      });

      await pingBundler();

      const { maxFeePerGas, maxPriorityFeePerGas } = await estimateUserOperationGas();

      const userOperationHash = await bundlerClient.sendUserOperation({
        account: smartAccount,
        calls: [
          {
            to: smartAccount.address,
            value: 0n,
            data: "0x",
          },
        ],
        maxFeePerGas,
        maxPriorityFeePerGas,
      });

      toast({
        title: "User Operation Submitted",
        description: "Waiting for deployment confirmation...",
      });

      const receipt = await bundlerClient.waitForUserOperationReceipt({
        hash: userOperationHash,
      });

      const updatedWalletInfo: WalletInfo = {
        signerAddress: walletInfo?.signerAddress || signerAccount.address,
        smartAccountAddress: smartAccount.address,
        status: "deployed",
        deploymentTxHash: receipt.receipt.transactionHash,
      };

      setWalletInfo(updatedWalletInfo);
      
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
          }),
        });
      } catch (err) {
        console.warn("Failed to save to backend:", err);
      }
      
      setIsLoading(false);

      toast({
        title: "✓ Deployment Successful!",
        description: "Your smart account is now deployed on Monad Testnet.",
      });
    } catch (err) {
      console.error("Error deploying smart account:", err);
      let errorMessage = "Failed to deploy smart account";

      if (err instanceof Error) {
        const msg = err.message || "";

        if (msg.includes("body stream already read")) {
          errorMessage = "Bundler returned an unexpected response. This often happens when the Pimlico RPC endpoint is unavailable or returned a non-JSON response. Check that VITE_PIMLICO_API_KEY is set and that Pimlico supports Monad Testnet. For debugging, open the console for full details.";
        } else if (msg.includes("Unauthorized") || msg.includes("401")) {
          errorMessage = "Bundler service unavailable. Pimlico may not support Monad Testnet yet. You can still create wallets and use them once bundler support is available.";
        } else if (msg.includes("insufficient funds") || msg.includes("insufficient balance")) {
          errorMessage = "Insufficient funds for deployment. Please add MON to your signer address.";
        } else if (msg.includes("network") || msg.includes("fetch")) {
          errorMessage = "Network error. Please check your connection and try again.";
        } else if (msg.includes("bundler")) {
          errorMessage = "Bundler error. The Pimlico service may be unavailable for this network.";
        } else {
          errorMessage = msg;
        }
      }

      setError(errorMessage);
      setWalletInfo(prev => prev ? {
        ...prev,
        status: "error",
        error: errorMessage,
      } : null);
      setIsLoading(false);

      toast({
        variant: "destructive",
        title: "Deployment Failed",
        description: errorMessage,
      });
    }
  }, [smartAccount, signerAccount, walletInfo, toast]);

  const resetWallet = useCallback(() => {
    setWalletInfo(null);
    setSmartAccount(null);
    setSignerAccount(null);
    setPrivateKey(null);
    setError(null);
    
    toast({
      title: "Wallet Reset",
      description: "You can now create a new smart account.",
    });
  }, [toast]);

  return (
    <SmartAccountContext.Provider
      value={{
        walletInfo,
        isLoading,
        error,
        privateKey,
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
