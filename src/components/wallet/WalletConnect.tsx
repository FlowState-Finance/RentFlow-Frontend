"use client";

import { useState } from "react";
import { Wallet, ChevronDown, LogOut, User } from "lucide-react";
import toast from "react-hot-toast";
import { useWalletStore } from "@/store/wallet";
import { Button, Badge, Modal } from "@/components/ui";
import { truncateAddress } from "@/lib/utils";
import type { UserRole } from "@/types";

export function WalletConnect() {
  const { address, role, isConnected, isConnecting, connect, disconnect, setRole } =
    useWalletStore();
  const [showMenu, setShowMenu] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);

  const handleConnect = async () => {
    try {
      await connect();
      setShowRoleModal(true);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to connect wallet";
      toast.error(message);
    }
  };

  const handleRoleSelect = (selectedRole: UserRole) => {
    setRole(selectedRole);
    setShowRoleModal(false);
    toast.success(`Connected as ${selectedRole}`);
  };

  const handleDisconnect = () => {
    disconnect();
    setShowMenu(false);
    toast.success("Wallet disconnected");
  };

  if (!isConnected || !address) {
    return (
      <>
        <Button onClick={handleConnect} loading={isConnecting} size="sm">
          <Wallet className="h-3.5 w-3.5" />
          Connect Wallet
        </Button>
        <RoleModal open={showRoleModal} onSelect={handleRoleSelect} />
      </>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setShowMenu((v) => !v)}
        className="flex items-center gap-2 rounded-lg border border-gray-700 bg-gray-900 px-3 py-1.5 text-sm text-gray-300 hover:border-gray-600 hover:text-gray-100 transition-colors"
      >
        <span className="h-2 w-2 rounded-full bg-emerald-400" />
        <span className="font-mono text-xs">{truncateAddress(address)}</span>
        {role && (
          <Badge variant={role === "landlord" ? "default" : "info"} className="capitalize">
            {role}
          </Badge>
        )}
        <ChevronDown className="h-3.5 w-3.5 text-gray-500" />
      </button>

      {showMenu && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
          <div className="absolute right-0 top-full z-20 mt-2 w-52 rounded-xl border border-gray-800 bg-gray-950 py-1 shadow-xl animate-fade-in">
            <div className="border-b border-gray-800 px-4 py-3">
              <p className="text-xs text-gray-500">Connected wallet</p>
              <p className="mt-0.5 font-mono text-xs text-gray-300">{truncateAddress(address, 8)}</p>
            </div>
            <button
              onClick={() => { setShowRoleModal(true); setShowMenu(false); }}
              className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-gray-400 hover:bg-gray-800 hover:text-gray-100 transition-colors"
            >
              <User className="h-4 w-4" />
              Switch Role
            </button>
            <button
              onClick={handleDisconnect}
              className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-red-400 hover:bg-gray-800 hover:text-red-300 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              Disconnect
            </button>
          </div>
        </>
      )}

      <RoleModal open={showRoleModal} onSelect={handleRoleSelect} />
    </div>
  );
}

function RoleModal({
  open,
  onSelect,
}: {
  open: boolean;
  onSelect: (role: UserRole) => void;
}) {
  return (
    <Modal open={open} onClose={() => onSelect(null)} title="Select your role">
      <p className="mb-5 text-sm text-gray-400">
        How are you using RentFlow? You can switch roles at any time.
      </p>
      <div className="grid grid-cols-2 gap-3">
        <RoleCard
          role="landlord"
          label="Landlord"
          description="Create agreements, collect rent"
          onClick={() => onSelect("landlord")}
        />
        <RoleCard
          role="tenant"
          label="Tenant"
          description="View agreements, pay rent"
          onClick={() => onSelect("tenant")}
        />
      </div>
    </Modal>
  );
}

function RoleCard({
  label,
  description,
  onClick,
}: {
  role: UserRole;
  label: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-start rounded-xl border border-gray-800 bg-gray-900 p-4 text-left transition-all hover:border-brand-500/50 hover:bg-gray-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
    >
      <span className="text-sm font-semibold text-gray-100">{label}</span>
      <span className="mt-1 text-xs text-gray-500">{description}</span>
    </button>
  );
}
