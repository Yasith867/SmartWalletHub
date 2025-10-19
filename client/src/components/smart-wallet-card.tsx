import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Wallet, CheckCircle2, RotateCcw, Download } from "lucide-react";
import { useSmartAccount } from "@/contexts/smart-account-context";
import { AddressDisplay } from "@/components/address-display";
import { Separator } from "@/components/ui/separator";
import { PrivateKeyDisplay } from "@/components/private-key-display";
import { MONAD_CHAIN_ID } from "@/lib/viem-config";
import { useState } from "react";

export function SmartWalletCard() {
  const { walletInfo, isLoading, error, privateKey, createSmartAccount, resetWallet } = useSmartAccount();
  const [showPrivateKey, setShowPrivateKey] = useState(false);

  const downloadWalletInfo = () => {
    if (!walletInfo || !privateKey) return;

    const walletData = {
      privateKey,
      signerAddress: walletInfo.signerAddress,
      network: "Monad Testnet",
      chainId: MONAD_CHAIN_ID,
      createdAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(walletData, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `monad-wallet-${walletInfo.signerAddress.slice(0, 8)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <Card className="w-full max-w-md shadow-lg border-card-border" data-testid="card-smart-wallet">
      <CardHeader className="space-y-1 pb-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <CardTitle className="text-2xl font-semibold flex items-center gap-2">
            <Wallet className="h-6 w-6 text-primary" />
            Wallet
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
            {privateKey && (
              <div>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => setShowPrivateKey((s) => !s)}
                  data-testid="button-toggle-private-key"
                >
                  {showPrivateKey ? "Hide Private Key" : "Show Private Key"}
                </Button>
                {showPrivateKey && <PrivateKeyDisplay privateKey={privateKey} />}
              </div>
            )}

            <div className="space-y-3">
              <AddressDisplay address={walletInfo.signerAddress} label="Connected Address (EOA)" data-testid="display-signer-address" />
            </div>

            {walletInfo.deploymentTxHash && (
              <div className="bg-muted/50 rounded-md p-3 space-y-2 border border-success/20">
                <p className="text-xs font-medium text-success flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3" />
                  Recent Transaction
                </p>
                <p className="text-xs">{walletInfo.deploymentTxHash}</p>
              </div>
            )}

            <div className="flex gap-2">
              <Button onClick={downloadWalletInfo} variant="outline" size="sm" className="flex-1" data-testid="button-download-wallet">
                <Download className="mr-2 h-4 w-4" />
                Download Info
              </Button>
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
