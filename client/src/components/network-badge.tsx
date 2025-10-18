import { Badge } from "@/components/ui/badge";
import { Network } from "lucide-react";

export function NetworkBadge() {
  return (
    <Badge
      variant="outline"
      className="gap-1.5 border-primary/30 bg-primary/10 text-primary font-mono text-xs"
      data-testid="badge-network"
    >
      <Network className="h-3 w-3" />
      <span>Monad Testnet</span>
      <span className="text-muted-foreground">|</span>
      <span>10143</span>
    </Badge>
  );
}
