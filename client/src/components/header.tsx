import { NetworkBadge } from "@/components/network-badge";
import { ThemeToggle } from "@/components/theme-toggle";
import { Hexagon } from "lucide-react";
import { useSmartAccount } from "@/contexts/smart-account-context";

export function Header() {
  const { walletInfo, resetWallet } = useSmartAccount();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4 md:px-8">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="relative">
              <Hexagon className="h-8 w-8 text-primary fill-primary/20" />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xs font-bold text-primary-foreground">M</span>
              </div>
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight">
                MonadVote
              </h1>
              <p className="text-xs text-muted-foreground hidden sm:block">
                Decentralized Voting
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <NetworkBadge />
          <ThemeToggle />
          {walletInfo?.status === "connected" && (
            <div className="ml-4 text-sm text-muted-foreground">
              <span className="mr-3">{walletInfo.signerAddress}</span>
              <button className="text-xs text-primary underline" onClick={resetWallet}>Disconnect Wallet</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
