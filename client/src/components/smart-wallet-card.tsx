import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Wallet, Rocket, CheckCircle2, AlertCircle, RotateCcw, Download } from "lucide-react";
import { useSmartAccount } from "@/contexts/smart-account-context";
import { AddressDisplay } from "@/components/address-display";
import { StatusBadge } from "@/components/status-badge";
import { ExplorerLink } from "@/components/explorer-link";
import { PrivateKeyDisplay } from "@/components/private-key-display";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useState } from "react";

export function SmartWalletCard() {
  const { walletInfo, isLoading, error, privateKey, createSmartAccount, deploySmartAccount, resetWallet } = useSmartAccount();
  const [showPrivateKey, setShowPrivateKey] = useState(false);

  const getProgressValue = () => {
    if (!walletInfo) return 0;
    if (walletInfo.status === "creating") return 25;
    if (walletInfo.status === "not_created") return 50;
    if (walletInfo.status === "deploying") return 75;
    if (walletInfo.status === "deployed") return 100;
    return 0;
  };

  const downloadWalletInfo = () => {
    if (!walletInfo || !privateKey) return;
    
    const walletData = {
      privateKey,
      signerAddress: walletInfo.signerAddress,
      smartAccountAddress: walletInfo.smartAccountAddress,
      deploymentTxHash: walletInfo.deploymentTxHash,
      network: "Monad Testnet",
      chainId: 10143,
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

  const renderStepIndicator = () => {
    const steps = [
      { number: 1, label: "Generate", status: walletInfo ? "complete" : "current" },
      { number: 2, label: "Deploy", status: walletInfo?.smartAccountAddress ? (walletInfo.status === "deployed" ? "complete" : "current") : "pending" },
      { number: 3, label: "Ready", status: walletInfo?.status === "deployed" ? "complete" : "pending" },
    ];

    return (
      <div className="space-y-3 mb-6">
        <Progress value={getProgressValue()} className="h-2" />
        <div className="flex items-center justify-center gap-2">
          {steps.map((step, index) => (
            <div key={step.number} className="flex items-center gap-2">
              <div
                className={`flex items-center justify-center w-8 h-8 rounded-full border-2 text-sm font-semibold transition-all duration-300 ${
                  step.status === "complete"
                    ? "border-primary bg-primary text-primary-foreground scale-105"
                    : step.status === "current"
                    ? "border-primary text-primary animate-pulse"
                    : "border-muted-foreground/30 text-muted-foreground"
                }`}
              >
                {step.status === "complete" ? "✓" : step.number}
              </div>
              <span
                className={`text-xs font-medium transition-colors ${
                  step.status === "complete" || step.status === "current"
                    ? "text-foreground"
                    : "text-muted-foreground"
                }`}
              >
                {step.label}
              </span>
              {index < steps.length - 1 && (
                <div className={`h-px w-6 mx-1 transition-colors ${
                  step.status === "complete" ? "bg-primary" : "bg-muted-foreground/30"
                }`} />
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <Card className="w-full max-w-md shadow-lg border-card-border" data-testid="card-smart-wallet">
      <CardHeader className="space-y-1 pb-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <CardTitle className="text-2xl font-semibold flex items-center gap-2">
            <Wallet className="h-6 w-6 text-primary" />
            Smart Wallet
          </CardTitle>
          {walletInfo && <StatusBadge status={walletInfo.status} />}
        </div>
        <CardDescription>
          Create a hybrid smart account on Monad Testnet
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {renderStepIndicator()}

        {error && walletInfo?.status === "error" && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-sm">{error}</AlertDescription>
          </Alert>
        )}

        {!walletInfo ? (
          <div className="space-y-4">
            <div className="bg-muted/50 rounded-md p-4 space-y-2 border border-muted-foreground/10">
              <h4 className="text-sm font-medium">What is a Smart Wallet?</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                A hybrid smart account combines the security of a regular wallet
                with advanced features like gasless transactions and account recovery.
                It uses the MetaMask Delegation Toolkit for enhanced functionality.
              </p>
            </div>
            <Button
              onClick={createSmartAccount}
              disabled={isLoading}
              className="w-full"
              size="lg"
              data-testid="button-create-wallet"
            >
              {isLoading ? (
                <>
                  <Wallet className="mr-2 h-5 w-5 animate-pulse" />
                  Creating...
                </>
              ) : (
                <>
                  <Wallet className="mr-2 h-5 w-5" />
                  Create Smart Wallet
                </>
              )}
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Private Key Display */}
            {privateKey && (
              <Collapsible open={showPrivateKey} onOpenChange={setShowPrivateKey}>
                <CollapsibleTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    data-testid="button-toggle-private-key"
                  >
                    {showPrivateKey ? "Hide Private Key" : "Show Private Key"}
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent className="mt-3">
                  <PrivateKeyDisplay privateKey={privateKey} />
                </CollapsibleContent>
              </Collapsible>
            )}

            <div className="space-y-3">
              <AddressDisplay
                address={walletInfo.signerAddress}
                label="Signer Address (EOA)"
                data-testid="display-signer-address"
              />
              
              {walletInfo.smartAccountAddress && (
                <>
                  <Separator />
                  <AddressDisplay
                    address={walletInfo.smartAccountAddress}
                    label="Smart Account Address"
                    data-testid="display-smart-account-address"
                  />
                </>
              )}
            </div>

            {walletInfo.deploymentTxHash && (
              <div className="bg-muted/50 rounded-md p-3 space-y-2 border border-success/20">
                <p className="text-xs font-medium text-success flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3" />
                  Deployment Transaction
                </p>
                <ExplorerLink txHash={walletInfo.deploymentTxHash} />
              </div>
            )}

            {walletInfo.status === "not_created" && (
              <>
                <Alert className="bg-info/10 border-info/30 text-info-foreground">
                  <AlertCircle className="h-4 w-4 text-info" />
                  <AlertDescription className="text-sm space-y-2">
                    <p>
                      <strong>Next Step:</strong> Deploy your smart account to start using it.
                    </p>
                    <p className="text-xs">
                      Note: Bundler deployment via Pimlico may not be available yet for Monad Testnet.
                      Your wallet is created and can be imported later when bundler support is ready.
                    </p>
                  </AlertDescription>
                </Alert>
                <Button
                  onClick={deploySmartAccount}
                  disabled={isLoading}
                  className="w-full"
                  size="lg"
                  data-testid="button-deploy-wallet"
                >
                  {isLoading ? (
                    <>
                      <Rocket className="mr-2 h-5 w-5 animate-pulse" />
                      Deploying...
                    </>
                  ) : (
                    <>
                      <Rocket className="mr-2 h-5 w-5" />
                      Try Deploy
                    </>
                  )}
                </Button>
              </>
            )}

            {walletInfo.status === "deployed" && (
              <div className="space-y-3">
                <div className="bg-success/10 border border-success/30 rounded-md p-4 flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-success shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-success">Wallet Ready!</p>
                    <p className="text-xs text-muted-foreground">
                      Your smart account is deployed and ready to use for gasless transactions
                      on Monad Testnet.
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={downloadWalletInfo}
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    data-testid="button-download-wallet"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Download Info
                  </Button>
                  <Button
                    onClick={resetWallet}
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    data-testid="button-reset-wallet"
                  >
                    <RotateCcw className="mr-2 h-4 w-4" />
                    New Wallet
                  </Button>
                </div>
              </div>
            )}

            {walletInfo.status === "error" && (
              <Button
                onClick={resetWallet}
                variant="outline"
                size="sm"
                className="w-full"
                data-testid="button-reset-wallet"
              >
                <RotateCcw className="mr-2 h-4 w-4" />
                Start Over
              </Button>
            )}
          </div>
        )}

        {/* Help Text */}
        <div className="text-xs text-muted-foreground text-center pt-2 border-t">
          <p>
            Need testnet MON?{" "}
            <a
              href="https://testnet.monadexplorer.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              Get from faucet
            </a>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
