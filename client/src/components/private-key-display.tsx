import { useState } from "react";
import { Eye, EyeOff, Copy, Check, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { cn } from "@/lib/utils";

interface PrivateKeyDisplayProps {
  privateKey: string;
  className?: string;
}

export function PrivateKeyDisplay({ privateKey, className }: PrivateKeyDisplayProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(privateKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const maskedKey = privateKey.slice(0, 6) + "•".repeat(56) + privateKey.slice(-4);

  return (
    <Alert variant="destructive" className={cn("border-warning/50 bg-warning/5", className)}>
      <AlertTriangle className="h-4 w-4 text-warning" />
      <AlertTitle className="text-warning">Private Key - Keep Secure!</AlertTitle>
      <AlertDescription className="space-y-3 mt-2">
        <p className="text-xs text-muted-foreground">
          This is your wallet's private key. Save it securely - you'll need it to restore
          your wallet. Never share it with anyone.
        </p>
        <div className="flex items-center gap-2 bg-background/50 p-3 rounded-md border border-warning/20">
          <code
            className="flex-1 font-mono text-xs break-all"
            data-testid="text-private-key"
          >
            {isVisible ? privateKey : maskedKey}
          </code>
          <div className="flex gap-1 shrink-0">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsVisible(!isVisible)}
              className="h-7 w-7"
              data-testid="button-toggle-key-visibility"
            >
              {isVisible ? (
                <EyeOff className="h-3.5 w-3.5" />
              ) : (
                <Eye className="h-3.5 w-3.5" />
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleCopy}
              className="h-7 w-7"
              data-testid="button-copy-key"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-success" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </Button>
          </div>
        </div>
      </AlertDescription>
    </Alert>
  );
}
