'use client'

import { create } from 'zustand'

export type View =
  | { name: 'dashboard' }
  | { name: 'projects'; category?: string; technology?: string; status?: string; search?: string }
  | { name: 'project'; id: string }
  | { name: 'admin' }
  | { name: 'admin-login' }

interface NavState {
  view: View
  sidebarCollapsed: boolean
  mobileSidebarOpen: boolean
  go: (view: View) => void
  toggleSidebar: () => void
  setSidebarCollapsed: (v: boolean) => void
  setMobileSidebarOpen: (v: boolean) => void
}

export const useNav = create<NavState>((set) => ({
  view: { name: 'dashboard' },
  sidebarCollapsed: false,
  mobileSidebarOpen: false,
  go: (view) => {
    set({ view, mobileSidebarOpen: false })
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' })
  },
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setSidebarCollapsed: (v) => set({ sidebarCollapsed: v }),
  setMobileSidebarOpen: (v) => set({ mobileSidebarOpen: v }),
}))
