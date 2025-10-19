import { SmartWalletCard } from "@/components/smart-wallet-card";
import { useSmartAccount } from "@/contexts/smart-account-context";

export default function Home() {
  const { walletInfo, createSmartAccount } = useSmartAccount();

  // mouse move handler to update CSS variables on the root for dynamic bg
  let raf = 0;
  const handleMouseMove = (e: React.MouseEvent) => {
    window.cancelAnimationFrame(raf);
    raf = window.requestAnimationFrame(() => {
      const el = document.documentElement;
      const x = (e.clientX / window.innerWidth) * 100;
      const y = (e.clientY / window.innerHeight) * 100;
      el.style.setProperty("--mx", `${x}%`);
      el.style.setProperty("--my", `${y}%`);
    });
  };

  return (
    <div onMouseMove={handleMouseMove} style={{ minHeight: 'calc(100vh - 4rem)' }} className="text-white relative overflow-hidden">
      <div className="dynamic-bg" />
      <div className="min-h-screen flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-3xl">
          <div className="text-center mb-6">
            <h1 className="text-3xl md:text-4xl font-bold">🗳️ Monad Governance DApp (Testnet)</h1>
            {walletInfo?.status === 'connected' ? (
              <p className="mt-2 text-sm text-gray-300">{walletInfo.signerAddress} — MON balance shown below</p>
            ) : (
              <p className="mt-2 text-sm text-gray-300">Connect your wallet to view and participate in proposals</p>
            )}
          </div>

          <div className="flex justify-center mb-6">
            {!walletInfo || walletInfo.status !== 'connected' ? (
              <button onClick={createSmartAccount} className="px-6 py-3 rounded-full bg-white text-black font-semibold shadow-lg hover:scale-[1.02] transition-transform">Connect Wallet</button>
            ) : (
              <div className="text-sm text-gray-300">Wallet connected</div>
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
