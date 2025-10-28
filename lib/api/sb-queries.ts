// app/lib/api/sb-queries.ts
import { supabase } from "../supabase";

/** ------ Tipos base ------ */
export type DrinkSelection = { id: string; name: string; quantity: number };

export type ReservationRow = {
  id: string;
  club_id: string; // UUID
  club_name: string;
  tickets: number;
  ticket_type: "general" | "vip";
  total_amount: number; // guardado en miles
  status: string;
  drinks: DrinkSelection[];
  promo_applied?: string | null;
  reservation_date: string; // ISO
};

/** ------ Nightclubs / Events / Promos ------ */
export type Nightclub = {
  id: string;
  slug: string;
  name: string;
  address?: string | null;
  location_zone?: string | null;
  music_genre?: string | null;
  entry_price?: number | null;
  opening_hours?: any | null;
  cover_image_url?: string | null;
  current_occupancy?: number | null;
  capacity?: number | null;
  daily_capacity?: number | null;
  occupancy_status?: string | null;
};

export type ClubEvent = {
  id: string;
  title: string;
  description?: string | null;
  event_date: string;       // YYYY-MM-DD
  start_time?: string | null;
  end_time?: string | null;
  flyer_image_url?: string | null;
  genre?: string | null;
};

export type ActivePromo = {
  code: string;
  discount_percentage: number;
};

/** Obtiene un club por slug (tabla real) */
export async function getNightclubBySlug(slug: string) {
  const { data, error } = await supabase
    .from("nightclubs")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .single();
  if (error) throw error;
  return data as Nightclub;
}

/** Eventos futuros del club */
export async function getEventsForNightclub(nightclubId: string) {
  const today = new Date().toISOString().split("T")[0];
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .eq("nightclub_id", nightclubId)
    .eq("is_active", true)
    .gte("event_date", today)
    .order("event_date", { ascending: true });
  if (error) throw error;
  return (data ?? []) as ClubEvent[];
}

/** Promo activa por slug
 *  Si tienes una VIEW llamada 'active_promotions', úsala.
 *  Si no, consulta 'promotions' con filtros simples.
 */
export async function getActivePromotionBySlug(slug: string) {
  // Primero intenta la view (si existe)
  let { data, error } = await supabase
    .from("active_promotions")
    .select("code, discount_percentage")
    .eq("nightclub_slug", slug)
    .limit(1)
    .maybeSingle();

  if (!error && data) return data as ActivePromo;

  // Fallback a tabla 'promotions' (ajusta campos si difieren)
  const { data: data2 } = await supabase
    .from("promotions")
    .select("code, discount_percentage, is_active, nightclub_slug")
    .eq("nightclub_slug", slug)
    .eq("is_active", true)
    .limit(1)
    .maybeSingle();

  return data2 ? ({ code: data2.code, discount_percentage: data2.discount_percentage } as ActivePromo) : null;
}

/** Capacidad disponible via RPC */
export async function getAvailableCapacity(nightclubId: string) {
  const today = new Date().toISOString().split("T")[0];
  const { data, error } = await supabase.rpc("get_available_capacity", {
    _nightclub_id: nightclubId,
    _reservation_date: today,
  });
  if (error) return null;
  return data as number | null;
}

/** ------ Reservas ------ */

/** Invoca la Edge Function del server (UUID) */
export async function createReservationViaFunction(params: {
  club_id: string; // UUID directo
  club_name: string;
  ticket_type: "general" | "vip";
  tickets: number; // 1..10
  drinks: DrinkSelection[];
  promo_code?: string;
  discounted_drink?: string;
}) {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error("Debes iniciar sesión para reservar.");

  const { data, error } = await supabase.functions.invoke("create-reservation", {
    body: params,
  });
  if (error) throw error;

  return data as {
    success: boolean;
    reservation: ReservationRow;
    calculated_total: number; // en pesos (servidor)
  };
}

/** Reserva por id */
export async function getReservation(id: string) {
  const { data, error } = await supabase
    .from("reservations")
    .select("id, club_id, club_name, tickets, ticket_type, total_amount, status, drinks, reservation_date")
    .eq("id", id)
    .single();
  if (error) throw error;
  return data as ReservationRow;
}

/** Mis reservas (usuario autenticado) */
export async function myReservations() {
  const { data: u } = await supabase.auth.getUser();
  const uid = u.user?.id;
  if (!uid) return [];
  const { data, error } = await supabase
    .from("reservations")
    .select("id, club_id, club_name, tickets, ticket_type, total_amount, status, drinks, reservation_date, checked_in")
    .eq("user_id", uid)
    .order("reservation_date", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

/** Check-in (si lo usas para validación en puerta) */
export async function ownerCheckIn(reservationId: string) {
  const { error } = await supabase
    .from("reservations")
    .update({ checked_in: true })
    .eq("id", reservationId);
  if (error) throw error;
}