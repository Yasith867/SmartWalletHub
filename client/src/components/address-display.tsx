import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface AddressDisplayProps {
  address: string;
  label?: string;
  className?: string;
  showCopy?: boolean;
}

export function AddressDisplay({
  address,
  label,
  className,
  showCopy = true,
}: AddressDisplayProps) {
  const [copied, setCopied] = useState(false);

  const truncateAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="flex-1 min-w-0">
        {label && (
          <div className="text-xs text-muted-foreground mb-1">{label}</div>
        )}
        <code
          className="font-mono text-sm text-foreground block truncate"
          data-testid={`text-address-${label?.toLowerCase().replace(/\s+/g, '-')}`}
          title={address}
        >
          {truncateAddress(address)}
        </code>
      </div>
      {showCopy && (
        <Button
          variant="ghost"
          size="icon"
          onClick={handleCopy}
          className="h-8 w-8 shrink-0"
          data-testid="button-copy-address"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-success" />
          ) : (
            <Copy className="h-3.5 w-3.5" />
          )}
        </Button>
      )}
    </div>
  );
}
