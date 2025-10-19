import { SmartWalletCard } from "@/components/smart-wallet-card";
import { useSmartAccount } from "@/contexts/smart-account-context";

export default function Home() {
  const { walletInfo } = useSmartAccount();

  return (
    <div style={{ minHeight: 'calc(100vh - 4rem)', background: 'linear-gradient(180deg, #0b0d12 0%, #07080a 100%)' }} className="text-white">
      <div className="min-h-screen flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-3xl">
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-bold">🗳️ Monad Governance DApp (Testnet)</h1>
            {walletInfo?.status === 'connected' ? (
              <p className="mt-2 text-sm text-gray-400">{walletInfo.signerAddress} — MON balance shown below</p>
            ) : (
              <p className="mt-2 text-sm text-gray-400">Connect your wallet to view and participate in proposals</p>
            )}
          </div>

          <div className="space-y-6">
            <SmartWalletCard />
          </div>
        </div>
      </div>
    </div>
  );
}
