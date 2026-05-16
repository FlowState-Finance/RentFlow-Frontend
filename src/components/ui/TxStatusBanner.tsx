import { CheckCircle, XCircle, Clock, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TxStatus } from "@/types";
import { Spinner } from "./Spinner";

interface TxStatusBannerProps {
  status: TxStatus;
  txHash?: string;
  errorMessage?: string;
  className?: string;
}

export function TxStatusBanner({ status, txHash, errorMessage, className }: TxStatusBannerProps) {
  if (status === "idle") return null;

  const config = {
    pending: {
      icon: <Spinner size="sm" />,
      text: "Transaction pending — waiting for confirmation...",
      style: "border-amber-500/30 bg-amber-500/10 text-amber-300",
    },
    success: {
      icon: <CheckCircle className="h-4 w-4 text-emerald-400" />,
      text: "Transaction confirmed",
      style: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    },
    error: {
      icon: <XCircle className="h-4 w-4 text-red-400" />,
      text: errorMessage ?? "Transaction failed",
      style: "border-red-500/30 bg-red-500/10 text-red-300",
    },
  };

  const { icon, text, style } = config[status];

  return (
    <div className={cn("flex items-center gap-3 rounded-lg border px-4 py-3 text-sm", style, className)}>
      {icon}
      <span className="flex-1">{text}</span>
      {status === "success" && txHash && (
        <a
          href={`https://stellar.expert/explorer/testnet/tx/${txHash}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-xs underline underline-offset-2 opacity-80 hover:opacity-100"
        >
          View <ExternalLink className="h-3 w-3" />
        </a>
      )}
    </div>
  );
}
