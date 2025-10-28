import { create } from "zustand";

/** =========================
 *  Tipos de la UI (cliente)
 *  ========================= */
export type User = {
  email: string;
  full_name?: string | null;
  phone?: string | null;
} | null;

export type Venue = {
  /** id puede ser uuid (string) si existe en tu tabla */
  id?: string;
  /** club_id numérico: el que usa tu Edge Function y tu tabla reservations */
  club_id: number;
  name: string;
  genre?: string | null;
  cover?: number | null;
  owner?: string | null;
};

export type UITicket = {
  id: string;
  name: string;
  price: number;
  /** Normalizamos: null -> undefined al cargar desde Supabase */
  code?: string; // 'GA' | 'VIP' u otro
};

export type VenueStatus = "Empty" | "Normal" | "Full" | "Very Full";

/** Carrito local (estimación cliente) */
export type Cart = {
  ticket: UITicket | null;
  qty: number;
  /**
   * total = ticket.price * qty (estimado UI)
   * El total final (con promociones y bebidas) lo calcula el servidor en la Edge Function.
   */
  total: number;
  promoCode?: string;
};

/** =========================
 *  Estado global
 *  ========================= */
type AppState = {
  // Usuario
  user: User;
  setUser: (u: User) => void;

  // Club seleccionado
  selectedVenue: Venue | null;
  setSelectedVenue: (v: Venue | null) => void;
  clearSelectedVenue: () => void;

  // Carrito
  cart: Cart;
  setTicket: (t: UITicket | null) => void;
  setQty: (q: number) => void;
  /**
   * Guarda el código promo. No modifica el total en cliente
   * (el server aplica descuentos reales).
   */
  setPromo: (code?: string) => void;
  resetCart: () => void;

  // Mapa de estados de capacidad por club_id
  statusMap: Record<string | number, VenueStatus>;
  setStatusMap: (m: Record<string | number, VenueStatus>) => void;

  // Última reserva creada (solo el id para navegar/QR)
  lastReservationId: string | null;
  setLastReservationId: (id: string | null) => void;
};

/** =========================
 *  Helpers
 *  ========================= */
const calcTotal = (ticket: UITicket | null, qty: number) =>
  (ticket?.price ?? 0) * qty;

/** =========================
 *  Store
 *  ========================= */
export const useApp = create<AppState>((set, get) => ({
  // Usuario
  user: null,
  setUser: (u) => set({ user: u }),

  // Venue seleccionado
  selectedVenue: null,
  setSelectedVenue: (v) => set({ selectedVenue: v }),
  clearSelectedVenue: () => set({ selectedVenue: null }),

  // Carrito
  cart: { ticket: null, qty: 1, total: 0, promoCode: undefined },
  setTicket: (t) =>
    set((s) => ({
      cart: {
        ...s.cart,
        ticket: t,
        total: calcTotal(t, s.cart.qty),
      },
    })),
  setQty: (q) =>
    set((s) => ({
      cart: {
        ...s.cart,
        qty: q,
        total: calcTotal(s.cart.ticket, q),
      },
    })),
  setPromo: (code) =>
    set((s) => ({
      cart: {
        ...s.cart,
        promoCode: code?.trim() || undefined, // solo guardamos; el server aplica descuento real
        // total NO cambia aquí para evitar discrepancias con server
      },
    })),
  resetCart: () =>
    set(() => ({
      cart: { ticket: null, qty: 1, total: 0, promoCode: undefined },
    })),

  // Estado de capacidad
  statusMap: {},
  setStatusMap: (m) => set({ statusMap: m }),

  // Última reserva
  lastReservationId: null,
  setLastReservationId: (id) => set({ lastReservationId: id }),
}));