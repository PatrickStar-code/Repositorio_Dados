'use client'

import { create } from 'zustand'
import { api } from '@/lib/api-client'
import type { Category, DashboardData, Technology } from '@/lib/types'
import { clearClientCache } from '@/lib/client-cache'

export interface InitialAppData {
  categories?: Category[]
  authenticated?: boolean
  dashboard?: DashboardData | null
}

const DASHBOARD_TTL_MS = 30_000

let categoriesInFlight: Promise<Category[]> | null = null
let technologiesInFlight: Promise<Technology[]> | null = null
let sessionInFlight: Promise<boolean> | null = null
let dashboardInFlight: Promise<DashboardData> | null = null

interface AppCacheState {
  hydrated: boolean
  categories: Category[]
  categoriesLoaded: boolean
  technologies: Technology[]
  technologiesLoaded: boolean
  authenticated: boolean | null
  dashboard: DashboardData | null
  dashboardFetchedAt: number
  hydrate: (initial?: InitialAppData) => void
  loadCategories: (force?: boolean) => Promise<Category[]>
  loadTechnologies: (force?: boolean) => Promise<Technology[]>
  loadSession: (force?: boolean) => Promise<boolean>
  setAuthenticated: (authenticated: boolean) => void
  loadDashboard: (force?: boolean) => Promise<DashboardData>
  invalidatePortfolio: () => void
}

export const useAppCache = create<AppCacheState>((set, get) => ({
  hydrated: false,
  categories: [],
  categoriesLoaded: false,
  technologies: [],
  technologiesLoaded: false,
  authenticated: null,
  dashboard: null,
  dashboardFetchedAt: 0,

  hydrate: (initial) => {
    if (!initial || get().hydrated) return
    set((state) => ({
      hydrated: true,
      categories: initial.categories ?? state.categories,
      categoriesLoaded: initial.categories !== undefined ? true : state.categoriesLoaded,
      authenticated: initial.authenticated !== undefined ? initial.authenticated : state.authenticated,
      dashboard: initial.dashboard !== undefined ? initial.dashboard : state.dashboard,
      dashboardFetchedAt: initial.dashboard ? Date.now() : state.dashboardFetchedAt,
    }))
  },

  loadCategories: async (force = false) => {
    const { categoriesLoaded, categories } = get()
    if (!force && categoriesLoaded) return categories
    if (!force && categoriesInFlight) return categoriesInFlight
    categoriesInFlight = api
      .categories()
      .then((r) => {
        set({ categories: r.categories, categoriesLoaded: true })
        return r.categories
      })
      .finally(() => {
        categoriesInFlight = null
      })
    return categoriesInFlight
  },

  loadTechnologies: async (force = false) => {
    const { technologiesLoaded, technologies } = get()
    if (!force && technologiesLoaded) return technologies
    if (!force && technologiesInFlight) return technologiesInFlight
    technologiesInFlight = api
      .technologies()
      .then((r) => {
        set({ technologies: r.technologies, technologiesLoaded: true })
        return r.technologies
      })
      .finally(() => {
        technologiesInFlight = null
      })
    return technologiesInFlight
  },

  loadSession: async (force = false) => {
    const { authenticated } = get()
    if (!force && authenticated !== null) return authenticated
    if (!force && sessionInFlight) return sessionInFlight
    sessionInFlight = api
      .session()
      .then((r) => {
        set({ authenticated: r.authenticated })
        return r.authenticated
      })
      .finally(() => {
        sessionInFlight = null
      })
    return sessionInFlight
  },

  setAuthenticated: (authenticated) => {
    // Session changes affect private/confidential visibility across cached views
    clearClientCache()
    set({
      authenticated,
      dashboard: null,
      dashboardFetchedAt: 0,
      categoriesLoaded: false,
      technologiesLoaded: false,
    })
  },

  loadDashboard: async (force = false) => {
    const { dashboard, dashboardFetchedAt } = get()
    const isFresh = dashboard !== null && Date.now() - dashboardFetchedAt < DASHBOARD_TTL_MS
    if (!force && isFresh) return dashboard
    if (!force && dashboardInFlight) return dashboardInFlight
    dashboardInFlight = api
      .dashboard()
      .then((data) => {
        set({ dashboard: data, dashboardFetchedAt: Date.now() })
        return data
      })
      .finally(() => {
        dashboardInFlight = null
      })
    return dashboardInFlight
  },

  invalidatePortfolio: () => {
    clearClientCache()
    set({
      dashboard: null,
      dashboardFetchedAt: 0,
      categoriesLoaded: false,
      technologiesLoaded: false,
    })
  },
}))
