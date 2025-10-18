import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ExplorerLinkProps {
  txHash: string;
  className?: string;
  variant?: "link" | "button";
}

export function ExplorerLink({
  txHash,
  className,
  variant = "link",
}: ExplorerLinkProps) {
  const explorerUrl = `https://testnet.monadexplorer.com/tx/${txHash}`;

  if (variant === "button") {
    return (
      <Button
        variant="outline"
        size="sm"
        asChild
        className={className}
        data-testid="button-explorer-link"
      >
        <a href={explorerUrl} target="_blank" rel="noopener noreferrer">
          <span className="font-mono text-xs">
            {txHash.slice(0, 6)}...{txHash.slice(-4)}
          </span>
          <ExternalLink className="ml-2 h-3 w-3" />
        </a>
      </Button>
    );
  }

  return (
    <a
      href={explorerUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex items-center gap-1 text-sm text-info hover:underline font-mono",
        className
      )}
      data-testid="link-explorer"
    >
      <span>
        {txHash.slice(0, 6)}...{txHash.slice(-4)}
      </span>
      <ExternalLink className="h-3 w-3" />
    </a>
  );
}
