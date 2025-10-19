import { useSmartAccount } from "@/contexts/smart-account-context";
import { useState, useEffect } from "react";
import { ethers } from "ethers";
import { useToast } from "@/hooks/use-toast";

export function SmartWalletCard() {
  const { walletInfo, isLoading, createSmartAccount, signer: contextSigner } = useSmartAccount();
  const { toast } = useToast();

  const [proposals, setProposals] = useState<any[]>([]);
  const [balance, setBalance] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const CONTRACT_ADDRESS = import.meta.env.VITE_GOVERNANCE_CONTRACT || "0x0000000000000000000000000000000000000000";

  const READ_ABI = [
    "function getProposalCount() view returns (uint256)",
    "function proposals(uint256) view returns (string title,string description,address proposer,uint256 yesVotes,uint256 noVotes)",
  ];
  const WRITE_ABI = [
    "function createProposal(string title,string description)",
    "function vote(uint256 proposalId,bool support)",
  ];

  // load balance and proposals
  useEffect(() => {
    let mounted = true;
    async function load() {
      if (!walletInfo?.signerAddress) return;
      try {
        const provider = (await import("@/lib/viem-config")).provider;
        const bal = await provider.getBalance(walletInfo.signerAddress);
        if (mounted) setBalance(ethers.formatEther(bal));
      } catch (e) {
        console.warn("balance load failed", e);
      }

      // load proposals from contract if configured
      if (CONTRACT_ADDRESS && CONTRACT_ADDRESS !== "0x0000000000000000000000000000000000000000") {
        try {
          const provider = (await import("@/lib/viem-config")).provider;
          const readContract = new ethers.Contract(CONTRACT_ADDRESS, READ_ABI, provider as any);
          const count = Number(await readContract.getProposalCount());
          const items = [];
          for (let i = 0; i < count; i++) {
            // proposals(i) => title, description, proposer, yesVotes, noVotes
            const p = await readContract.proposals(i);
            items.push({ id: i, title: p.title, description: p.description, proposer: p.proposer, yesVotes: Number(p.yesVotes), noVotes: Number(p.noVotes) });
          }
          if (mounted) setProposals(items.reverse());
        } catch (e) {
          console.warn("failed to load proposals", e);
        }
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [walletInfo]);

  const getSigner = async () => {
    if (contextSigner) return contextSigner;
    if ((window as any).ethereum) {
      const bp = new ethers.BrowserProvider((window as any).ethereum);
      await bp.send("eth_requestAccounts", []);
      return bp.getSigner();
    }
    // fallback: provider signer (may not be able to sign)
    return (await import("@/lib/viem-config")).provider.getSigner();
  };

  const openCreate = () => setShowCreateModal(true);
  const closeCreate = () => setShowCreateModal(false);

  const submitCreate = async (e?: any) => {
    e?.preventDefault();
    if (!title.trim()) return;
    setCreating(true);

    try {
      if (!CONTRACT_ADDRESS || CONTRACT_ADDRESS === "0x0000000000000000000000000000000000000000") {
        // local-only create
        const newP = { id: Date.now(), title, description, proposer: walletInfo?.signerAddress, yesVotes: 0, noVotes: 0 };
        setProposals((s) => [newP, ...s]);
        toast({ title: "Proposal added (local)", description: title });
        setTitle("");
        setDescription("");
        closeCreate();
        return;
      }

      const signer = await getSigner();
      const contract = new ethers.Contract(CONTRACT_ADDRESS, WRITE_ABI, signer as any);
      const tx = await contract.createProposal(title, description || "");
      toast({ title: "Proposal tx sent", description: tx.hash });
      const receipt = await tx.wait();
      // optimistic add
      const newP = { id: Date.now(), title, description, proposer: walletInfo?.signerAddress, yesVotes: 0, noVotes: 0, txHash: tx.hash };
      setProposals((s) => [newP, ...s]);
      toast({ title: "Proposal created", description: tx.hash });
      setTitle("");
      setDescription("");
      closeCreate();
    } catch (err) {
      console.error(err);
      toast({ title: "Create failed", description: err instanceof Error ? err.message : String(err) });
    } finally {
      setCreating(false);
    }
  };

  const vote = async (id: number, support: boolean) => {
    // optimistic update
    setProposals((prev) =>
      prev.map((p) => (p.id === id ? { ...p, yesVotes: support ? p.yesVotes + 1 : p.yesVotes, noVotes: support ? p.noVotes : p.noVotes + 1 } : p))
    );

    try {
      if (!CONTRACT_ADDRESS || CONTRACT_ADDRESS === "0x0000000000000000000000000000000000000000") {
        toast({ title: "Vote recorded (local)", description: `Proposal ${id}` });
        return;
      }
      const signer = await getSigner();
      const contract = new ethers.Contract(CONTRACT_ADDRESS, WRITE_ABI, signer as any);
      const tx = await contract.vote(id, support);
      toast({ title: "Vote tx sent", description: tx.hash });
      await tx.wait();
      toast({ title: "Vote confirmed", description: tx.hash });
    } catch (err) {
      // revert optimistic update
      setProposals((prev) =>
        prev.map((p) => (p.id === id ? { ...p, yesVotes: Math.max(0, p.yesVotes - (support ? 1 : 0)), noVotes: Math.max(0, p.noVotes - (support ? 0 : 1)) } : p))
      );
      console.error("vote failed", err);
      toast({ title: "Vote failed", description: err instanceof Error ? err.message : String(err) });
    }
  };

  return (
    <div style={{ background: '#1a1d25' }} className="p-6 rounded-2xl shadow-lg">
      <div className="mb-4 text-center">
        <h2 className="text-xl font-semibold" style={{ color: 'hsl(var(--foreground))' }}>Monad Governance</h2>
        <div style={{ color: 'hsl(var(--foreground))' }} className="text-sm mt-1">{walletInfo?.signerAddress ?? 'Not connected'}</div>
        <div style={{ color: 'hsl(var(--foreground))' }} className="text-sm">Balance: {balance ?? '...'}</div>
      </div>

      <div className="flex justify-center mb-4">
        <button onClick={walletInfo?.status === 'connected' ? openCreate : createSmartAccount} className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 transition" style={{ color: 'hsl(var(--foreground))' }}>
          ➕ Create New Proposal
        </button>
      </div>

      <div className="space-y-5">
        {proposals.length === 0 && <div className="text-center" style={{ color: 'hsl(var(--foreground))' }}>No proposals yet.</div>}
        {proposals.map((p) => (
          <div key={p.id} style={{ borderRadius: 16 }} className="p-4">
            <div className="text-lg font-bold mb-2" style={{ color: 'hsl(var(--foreground))' }}>{p.title}</div>
            <div className="text-sm mb-3" style={{ color: 'hsl(var(--foreground) / 0.85)' }}>{p.description}</div>
            <div className="flex gap-3 mb-3">
              <button onClick={() => vote(p.id, true)} style={{ background: '#4ade80', color: 'hsl(var(--foreground))' }} className="flex-1 py-3 rounded-lg font-semibold hover:brightness-95">👍 Yes</button>
              <button onClick={() => vote(p.id, false)} style={{ background: '#f87171', color: 'hsl(var(--foreground))' }} className="flex-1 py-3 rounded-lg font-semibold hover:brightness-95">👎 No</button>
            </div>
            <div className="text-sm" style={{ color: 'hsl(var(--foreground))' }}>Yes Votes: {p.yesVotes ?? 0} | No Votes: {p.noVotes ?? 0}</div>
          </div>
        ))}
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center">
          <div className="w-full max-w-md p-6 bg-[#1a1d25] rounded-2xl">
            <h3 className="text-lg font-semibold mb-2">Create Proposal</h3>
            <form onSubmit={submitCreate} className="space-y-3">
              <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" className="w-full p-3 rounded bg-[#0b0d12] border border-gray-700" />
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description" className="w-full p-3 rounded bg-[#0b0d12] border border-gray-700" />
              <div className="flex gap-2">
                <button type="submit" disabled={creating} className="flex-1 py-2 rounded bg-green-600 hover:bg-green-500">{creating ? 'Creating...' : 'Submit'}</button>
                <button type="button" onClick={closeCreate} className="flex-1 py-2 rounded bg-gray-700 hover:bg-gray-600">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
