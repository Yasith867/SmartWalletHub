import { SmartWalletCard } from "@/components/smart-wallet-card";
import { ImportWalletDialog } from "@/components/import-wallet-dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Info, Zap, Shield, Vote } from "lucide-react";
import { useSmartAccount } from "@/contexts/smart-account-context";

export default function Home() {
  const { walletInfo } = useSmartAccount();
  
  const features = [
    {
      icon: Shield,
      title: "Secure Smart Accounts",
      description: "Hybrid accounts combining EOA security with smart contract capabilities",
    },
    {
      icon: Zap,
      title: "Gasless Transactions",
      description: "Vote and create proposals without paying gas fees using Pimlico paymaster",
    },
    {
      icon: Vote,
      title: "Decentralized Voting",
      description: "Transparent on-chain governance on Monad Testnet",
    },
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-b from-background to-muted/20">
      <div className="container px-4 md:px-8 py-12">
        {/* Hero Section */}
        <div className="max-w-3xl mx-auto text-center mb-12 space-y-4">
          <h2 className="text-4xl md:text-5xl font-semibold tracking-tight">
            Create Your Smart Wallet
          </h2>
          <p className="text-lg text-muted-foreground">
            Get started with hybrid smart accounts on Monad Testnet. Enable gasless
            transactions and participate in decentralized governance.
          </p>
        </div>

        {/* Main Content */}
        <div className="max-w-6xl mx-auto grid gap-8 md:grid-cols-[1fr_400px]">
          {/* Features */}
          <div className="space-y-6">
            <div className="flex items-center gap-2 mb-4">
              <Info className="h-5 w-5 text-primary" />
              <h3 className="text-xl font-semibold">Why Smart Wallets?</h3>
            </div>
            
            <div className="grid gap-4">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <Card
                    key={index}
                    className="hover-elevate transition-all duration-200"
                    data-testid={`card-feature-${index}`}
                  >
                    <CardContent className="p-6">
                      <div className="flex gap-4">
                        <div className="shrink-0">
                          <div className="flex h-12 w-12 items-center justify-center rounded-md bg-primary/10">
                            <Icon className="h-6 w-6 text-primary" />
                          </div>
                        </div>
                        <div className="space-y-1">
                          <h4 className="font-semibold">{feature.title}</h4>
                          <p className="text-sm text-muted-foreground">
                            {feature.description}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* How it Works */}
            <Card className="mt-6 bg-muted/50">
              <CardContent className="p-6">
                <h4 className="font-semibold mb-3">How It Works</h4>
                <ol className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex gap-2">
                    <span className="font-medium text-foreground">1.</span>
                    <span>Generate a new signer account with a secure private key</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="font-medium text-foreground">2.</span>
                    <span>Create your hybrid smart account using MetaMask Delegation Toolkit</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="font-medium text-foreground">3.</span>
                    <span>Deploy your smart account with your first user operation</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="font-medium text-foreground">4.</span>
                    <span>Start voting and creating proposals with gasless transactions</span>
                  </li>
                </ol>
              </CardContent>
            </Card>
          </div>

          {/* Wallet Card */}
          <div className="space-y-4">
            {!walletInfo && (
              <div className="flex justify-center md:justify-end">
                <ImportWalletDialog />
              </div>
            )}
            <div className="flex justify-center md:justify-end">
              <SmartWalletCard />
            </div>
          </div>
        </div>

        {/* Footer Note */}
        <div className="max-w-2xl mx-auto mt-12 text-center">
          <p className="text-xs text-muted-foreground">
            This is a testnet application. Make sure you're connected to{" "}
            <span className="font-mono text-foreground">Monad Testnet (Chain ID: 10143)</span>.
            You can get testnet MON tokens from the{" "}
            <a
              href="https://testnet.monadexplorer.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              Monad Faucet
            </a>.
          </p>
        </div>
      </div>
    </div>
  );
}
