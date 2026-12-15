"use client";
import { create } from "zustand";

type ChatProduct = {
  slug: string;
  name: string;
};

type ChatState = {
  open: boolean;
  product: ChatProduct | null;
  setOpen: (open: boolean) => void;
  setProduct: (product: ChatProduct | null) => void;
  openWithProduct: (product: ChatProduct) => void;
};

export const useChatStore = create<ChatState>((set) => ({
  open: false,
  product: null,
  setOpen: (open) => set({ open }),
  setProduct: (product) => set({ product }),
  openWithProduct: (product) => set({ open: true, product }),
}));
