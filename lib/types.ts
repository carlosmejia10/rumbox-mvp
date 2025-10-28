export type VenueDTO = { id: string; name: string; genre?: string; cover?: number; owner?: string };
export type TicketDTO = { id: string; venue_id: string; code?: string; name: string; price: number };

export type DrinkSelection = { id: string; name: string; quantity: number }; // ids: 'cerveza','vodka', etc.
export type ReservationRow = {
  id: string;
  user_id: string;
  club_id: number;
  club_name: string;
  tickets: number;
  ticket_type: 'general'|'vip';
  total_amount: number;   // guardado en miles
  status: string;
  drinks: DrinkSelection[];
  reservation_date: string;
  checked_in?: boolean;
};
export type VenueStatus = 'Empty' | 'Normal' | 'Full' | 'Very Full';