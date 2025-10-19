import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Wallet, CheckCircle2, RotateCcw } from "lucide-react";
import { useSmartAccount } from "@/contexts/smart-account-context";
import { AddressDisplay } from "@/components/address-display";
import { Separator } from "@/components/ui/separator";
import { MONAD_CHAIN_ID, provider as defaultProvider } from "@/lib/viem-config";
import { useState, useEffect } from "react";
import { ethers } from "ethers";

export function SmartWalletCard() {
  const { walletInfo, isLoading, error, privateKey, createSmartAccount, resetWallet } = useSmartAccount();
  const [showPrivateKey, setShowPrivateKey] = useState(false);

  // Proposals state (local cached list)
  const { walletInfo, isLoading, error, privateKey, createSmartAccount, resetWallet, signer: contextSigner } = useSmartAccount();

  const [proposals, setProposals] = useState<any[]>([]);
  const [balance, setBalance] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  // Governance contract
  const CONTRACT_ADDRESS = import.meta.env.VITE_GOVERNANCE_CONTRACT || "0x0000000000000000000000000000000000000000";
  const GOVERNANCE_ABI = [
    "function createProposal(string title,string description)",
    "function vote(uint256 proposalId,bool support)",
  ];

  useEffect(() => {
    let mounted = true;
    async function loadBalance() {
      if (!walletInfo || !walletInfo.signerAddress) return;
      try {
        const rpcProvider = defaultProvider as any;
        const bal = await rpcProvider.getBalance(walletInfo.signerAddress);
        if (!mounted) return;
        setBalance(ethers.formatEther(bal));
      } catch (e) {
        console.warn("Failed to fetch balance:", e);
      }
    }
    loadBalance();
    return () => {
      mounted = false;
    };
  }, [walletInfo]);

  const getSignerToUse = async () => {
    if (contextSigner) return contextSigner;
    // If MetaMask is available, use BrowserProvider signer
    if ((window as any).ethereum) {
      const bp = new ethers.BrowserProvider((window as any).ethereum);
      await bp.send("eth_requestAccounts", []);
      return bp.getSigner();
    }
    // Fallback to rpc provider signer (read-only in many setups)
    return (defaultProvider as any).getSigner();
  };

  const handleCreateProposal = async (e: any) => {
    e.preventDefault();
    if (!title.trim()) return;
    setCreating(true);
    try {
      const signerToUse = await getSignerToUse();
      const contract = new ethers.Contract(CONTRACT_ADDRESS, GOVERNANCE_ABI, signerToUse as any);
      const tx = await contract.createProposal(title, description || "");
      await tx.wait();

      setProposals((p) => [...p, { id: tx.hash, title, description, txHash: tx.hash }]);
      setTitle("");
      setDescription("");
      setShowCreate(false);
      alert("Proposal created: " + tx.hash);
    } catch (err) {
      console.error("Create proposal failed:", err);
      alert("Failed to create proposal: " + (err instanceof Error ? err.message : String(err)));
    } finally {
      setCreating(false);
    }
  };

  const handleVote = async (proposalId: number, support: boolean) => {
    try {
      const signerToUse = await getSignerToUse();
      const contract = new ethers.Contract(CONTRACT_ADDRESS, GOVERNANCE_ABI, signerToUse as any);
      const tx = await contract.vote(proposalId, support);
      await tx.wait();
      alert(`Voted ${support ? "Yes" : "No"} on proposal ${proposalId}. Tx: ${tx.hash}`);
    } catch (err) {
      console.error("Vote failed:", err);
      alert("Failed to vote: " + (err instanceof Error ? err.message : String(err)));
    }
  };

  return (
    <Card className="w-full max-w-md shadow-lg border-card-border" data-testid="card-smart-wallet">
      <CardHeader className="space-y-1 pb-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <CardTitle className="text-2xl font-semibold flex items-center gap-2">
            <Wallet className="h-6 w-6 text-primary" />
            Monad Governance DApp (Testnet)
          </CardTitle>
        </div>
        <CardDescription>
          Connect your EOA (MetaMask) to interact with Monad Testnet
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {error && (
          <Alert variant="destructive">
            <CheckCircle2 className="h-4 w-4" />
            <AlertDescription className="text-sm">{error}</AlertDescription>
          </Alert>
        )}

        {!walletInfo || walletInfo.status !== "connected" ? (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Connect with MetaMask (recommended) or import a private key using the import dialog.
            </p>
            <Button onClick={createSmartAccount} disabled={isLoading} className="w-full" size="lg" data-testid="button-connect-wallet">
              {isLoading ? "Connecting..." : "Connect Wallet"}
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <AddressDisplay address={walletInfo.signerAddress} label="Connected Address (EOA)" data-testid="display-signer-address" />
            <div className="flex items-center gap-4">
              <div>
                <div className="text-xs text-muted-foreground">MON Balance</div>
                <div className="font-mono">{balance ?? "..."}</div>
              </div>
              <Separator />
            </div>

            <div className="flex gap-2">
              <Button onClick={() => setShowCreate(true)} className="flex-1" size="lg">Create Proposal</Button>
              <Button onClick={() => setProposals((p) => p)} className="flex-1" size="lg">Vote on Proposal</Button>
            </div>

            {showCreate && (
              <form onSubmit={handleCreateProposal} className="space-y-2">
                <input className="w-full p-2 border rounded" placeholder="Proposal title" value={title} onChange={(e) => setTitle(e.target.value)} />
                <textarea className="w-full p-2 border rounded" placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
                <div className="flex gap-2">
                  <Button type="submit" disabled={creating} className="flex-1">{creating ? "Creating..." : "Submit"}</Button>
                  <Button variant="outline" onClick={() => setShowCreate(false)} className="flex-1">Cancel</Button>
                </div>
              </form>
            )}

            {proposals.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-medium">Proposals</h4>
                {proposals.map((p, idx) => (
                  <div key={p.id || idx} className="p-3 border rounded space-y-1">
                    <div className="font-semibold">{p.title}</div>
                    <div className="text-xs text-muted-foreground">{p.description}</div>
                    <div className="flex gap-2 mt-2">
                      <Button onClick={() => handleVote(idx, true)}>Yes</Button>
                      <Button variant="outline" onClick={() => handleVote(idx, false)}>No</Button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-2">
              <Button onClick={resetWallet} variant="outline" size="sm" className="flex-1" data-testid="button-reset-wallet">
                <RotateCcw className="mr-2 h-4 w-4" />
                Disconnect
              </Button>
            </div>
          </div>
        )}

        <div className="text-xs text-muted-foreground text-center pt-2 border-t">
          <p>
            Need testnet MON?{' '}
            <a href="https://testnet.monadexplorer.com/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
              Get from faucet
            </a>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
