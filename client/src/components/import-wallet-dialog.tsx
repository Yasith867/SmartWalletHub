import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Upload, AlertTriangle } from "lucide-react";
import { useSmartAccount } from "@/contexts/smart-account-context";
import { Alert, AlertDescription } from "@/components/ui/alert";

export function ImportWalletDialog() {
  const [open, setOpen] = useState(false);
  const [importKey, setImportKey] = useState("");
  const [localError, setLocalError] = useState("");
  const { importPrivateKey, isLoading } = useSmartAccount();

  const handleImport = async () => {
    setLocalError("");
    
    if (!importKey.trim()) {
      setLocalError("Please enter a private key");
      return;
    }

    // Validate format (should start with 0x and be 66 characters)
    const key = importKey.trim();
    if (!key.startsWith("0x") || key.length !== 66) {
      setLocalError("Invalid private key format. Should be 0x followed by 64 hex characters.");
      return;
    }

    try {
      await importPrivateKey(key);
      setOpen(false);
      setImportKey("");
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : "Failed to import wallet");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" data-testid="button-open-import">
          <Upload className="mr-2 h-4 w-4" />
          Import Wallet
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Import Wallet</DialogTitle>
          <DialogDescription>
            Import an existing smart wallet using your private key
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <Alert variant="destructive" className="border-warning/50 bg-warning/5">
            <AlertTriangle className="h-4 w-4 text-warning" />
            <AlertDescription className="text-xs">
              Never share your private key with anyone. Only import keys you trust.
            </AlertDescription>
          </Alert>
          
          <div className="space-y-2">
            <Label htmlFor="private-key">Private Key</Label>
            <Textarea
              id="private-key"
              placeholder="0x..."
              value={importKey}
              onChange={(e) => setImportKey(e.target.value)}
              className="font-mono text-xs"
              rows={3}
              data-testid="input-import-key"
            />
          </div>

          {localError && (
            <Alert variant="destructive">
              <AlertDescription className="text-xs">{localError}</AlertDescription>
            </Alert>
          )}

          <div className="flex gap-2 justify-end">
            <Button
              variant="outline"
              onClick={() => {
                setOpen(false);
                setImportKey("");
                setLocalError("");
              }}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleImport}
              disabled={isLoading}
              data-testid="button-confirm-import"
            >
              {isLoading ? "Importing..." : "Import Wallet"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
