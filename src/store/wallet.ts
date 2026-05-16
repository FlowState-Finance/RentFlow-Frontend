import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { WalletState, UserRole } from "@/types";
import { connectFreighter } from "@/lib/freighter";

interface WalletStore extends WalletState {
  connect: () => Promise<void>;
  disconnect: () => void;
  setRole: (role: UserRole) => void;
}

export const useWalletStore = create<WalletStore>()(
  persist(
    (set) => ({
      address: null,
      role: null,
      isConnected: false,
      isConnecting: false,
      network: "testnet",

      connect: async () => {
        set({ isConnecting: true });
        try {
          const { address, network } = await connectFreighter();
          set({
            address,
            isConnected: true,
            network: network.toLowerCase().includes("main") ? "mainnet" : "testnet",
          });
        } finally {
          set({ isConnecting: false });
        }
      },

      disconnect: () => {
        set({ address: null, role: null, isConnected: false, network: "testnet" });
      },

      setRole: (role) => set({ role }),
    }),
    {
      name: "rentflow-wallet",
      partialize: (state) => ({
        address: state.address,
        role: state.role,
        isConnected: state.isConnected,
        network: state.network,
      }),
    }
  )
);
