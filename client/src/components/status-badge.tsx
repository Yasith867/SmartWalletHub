import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Loader2, AlertCircle, Info } from "lucide-react";
import { type WalletStatus } from "@shared/schema";
import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: WalletStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const getStatusConfig = (status: WalletStatus) => {
    switch (status) {
      case "deployed":
        return {
          icon: CheckCircle2,
          label: "Deployed",
          className: "border-success/30 bg-success/10 text-success",
        };
      case "deploying":
        return {
          icon: Loader2,
          label: "Deploying...",
          className: "border-warning/30 bg-warning/10 text-warning",
          iconClassName: "animate-spin",
        };
      case "creating":
        return {
          icon: Loader2,
          label: "Creating...",
          className: "border-warning/30 bg-warning/10 text-warning",
          iconClassName: "animate-spin",
        };
      case "error":
        return {
          icon: AlertCircle,
          label: "Error",
          className: "border-destructive/30 bg-destructive/10 text-destructive",
        };
      case "not_created":
      default:
        return {
          icon: Info,
          label: "Not Created",
          className: "border-muted-foreground/30 bg-muted text-muted-foreground",
        };
    }
  };

  const config = getStatusConfig(status);
  const Icon = config.icon;

  return (
    <Badge
      variant="outline"
      className={cn("gap-1.5 font-medium text-xs", config.className, className)}
      data-testid={`badge-status-${status}`}
    >
      <Icon className={cn("h-3 w-3", config.iconClassName)} />
      {config.label}
    </Badge>
  );
}
