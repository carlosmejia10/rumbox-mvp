// app/checkout.tsx
import { supabase } from "@/lib/supabase";
import { router, useLocalSearchParams } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../constants/theme";
import {
  createReservationViaFunction,
  DrinkSelection,
} from "../lib/api/sb-queries";

/** Precios (display). El total real lo calcula el server. */
const TICKET_PRICES = { general: 25000, vip: 50000 } as const;

/** Debe coincidir con los ids esperados por la Edge Function del server */
const DRINKS = [
  { id: "cerveza", name: "Cerveza", price: 15000 },
  { id: "aguardiente", name: "Aguardiente", price: 80000 },
  { id: "whisky", name: "Whisky", price: 180000 },
  { id: "vino", name: "Vino", price: 90000 },
  { id: "dom_perignon", name: "Dom Pérignon", price: 500000 },
  { id: "fourloko", name: "Four Loko", price: 12000 },
  { id: "ron", name: "Ron", price: 120000 },
  { id: "tequila", name: "Tequila", price: 150000 },
  { id: "vodka", name: "Vodka", price: 140000 },
  { id: "mojito", name: "Mojito", price: 18000 },
  { id: "margarita", name: "Margarita", price: 20000 },
  { id: "caipirinha", name: "Caipirinha", price: 18000 },
];

export default function CheckoutScreen() {
  const insets = useSafeAreaInsets();
  const { clubId, clubName, promoCode: incomingPromo } = useLocalSearchParams<{
    clubId?: string;       // UUID
    clubName?: string;
    promoCode?: string;
  }>();

  const [type, setType] = useState<"general" | "vip">("general");
  const [tickets, setTickets] = useState(1);
  const [promo, setPromo] = useState(incomingPromo ?? "");
  const [drinkQuantities, setDrinkQuantities] = useState<Record<string, number>>({});
  const [discountedDrink, setDiscountedDrink] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);

  const selectedDrinks: DrinkSelection[] = useMemo(() => {
    return DRINKS
      .filter((d) => (drinkQuantities[d.id] ?? 0) > 0)
      .map((d) => ({
        id: d.id,
        name: d.name,
        quantity: drinkQuantities[d.id]!,
      }));
  }, [drinkQuantities]);

  const estimate = useMemo(() => {
    const ticketSubtotal = TICKET_PRICES[type] * tickets;
    let drinksSubtotal = 0;

    DRINKS.forEach((d) => {
      const qty = drinkQuantities[d.id] ?? 0;
      if (qty > 0) {
        const isDiscounted = discountedDrink === d.id;
        const price = isDiscounted ? Math.floor(d.price * 0.7) : d.price;
        drinksSubtotal += price * qty;
      }
    });

    // Solo display — el server aplica a tickets
    let displayDiscount = 0;
    if (promo && ["RUMBA20", "FIESTA30", "VIP15"].includes(String(promo))) {
      const pct = promo === "RUMBA20" ? 20 : promo === "FIESTA30" ? 30 : 15;
      displayDiscount = Math.floor((ticketSubtotal * pct) / 100);
    }
    const total = ticketSubtotal + drinksSubtotal - displayDiscount;
    return { ticketSubtotal, drinksSubtotal, displayDiscount, total };
  }, [type, tickets, drinkQuantities, discountedDrink, promo]);

  const adjustTickets = (delta: number) =>
    setTickets((t) => Math.max(1, Math.min(10, t + delta)));

  const adjustDrink = (id: string, delta: number) =>
    setDrinkQuantities((prev) => ({
      ...prev,
      [id]: Math.max(0, (prev[id] ?? 0) + delta),
    }));

  async function onReserve() {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        Alert.alert("Sesión requerida", "Inicia sesión para continuar.", [
          { text: "Ir al login", onPress: () => router.replace("/(auth)/login") },
          { text: "Cancelar" },
        ]);
        return;
      }
      if (!clubId || !clubName) {
        Alert.alert("Faltan datos", "No se recibió el club correctamente.");
        return;
      }

      setLoading(true);

      const result = await createReservationViaFunction({
        club_id: String(clubId),        // UUID directo
        club_name: String(clubName),
        ticket_type: type,
        tickets,
        drinks: selectedDrinks,
        promo_code: promo ? String(promo) : undefined,
        discounted_drink: discountedDrink,
      });

      Alert.alert(
        "Reserva confirmada",
        `Total: $${result.calculated_total.toLocaleString("es-CO")}`,
        [
          // Puedes crear la pantalla de confirmación cuando quieras:
          // { text: "Ver QR", onPress: () => router.push(`/confirmation/${result.reservation.id}`) },
          { text: "OK", onPress: () => router.replace("/(tabs)") },
        ]
      );
    } catch (e: any) {
      Alert.alert("No se pudo completar la reserva", e.message ?? "Intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.bg,
        paddingTop: insets.top + 8,
        paddingHorizontal: 16,
      }}
    >
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        <Text style={{ color: "#fff", fontSize: 22, fontWeight: "800", marginBottom: 4 }}>
          Checkout
        </Text>
        <Text style={{ color: colors.textDim, marginBottom: 16 }}>
          {clubName ? `Club: ${clubName}` : "Selecciona tu club"}
        </Text>

        {/* Tipo de ticket */}
        <Text style={{ color: colors.text, fontWeight: "700", marginBottom: 8 }}>
          Tipo de ticket
        </Text>
        <View style={{ flexDirection: "row", gap: 10, marginBottom: 12 }}>
          {(["general", "vip"] as const).map((opt) => (
            <Pressable
              key={opt}
              onPress={() => setType(opt)}
              style={{
                flex: 1,
                paddingVertical: 12,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: type === opt ? colors.purple2 : colors.border,
                backgroundColor:
                  type === opt ? "rgba(192,132,252,0.18)" : colors.bg2,
                alignItems: "center",
              }}
            >
              <Text style={{ color: "#fff", fontWeight: "700", marginBottom: 4 }}>
                {opt.toUpperCase()}
              </Text>
              <Text style={{ color: colors.textDim }}>
                ${TICKET_PRICES[opt].toLocaleString("es-CO")}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Cantidad */}
        <Text style={{ color: colors.text, fontWeight: "700", marginBottom: 8 }}>
          Cantidad
        </Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 16 }}>
          <Pressable
            onPress={() => adjustTickets(-1)}
            style={{
              paddingVertical: 8,
              paddingHorizontal: 16,
              backgroundColor: colors.bg2,
              borderRadius: 10,
              borderWidth: 1,
              borderColor: colors.border,
            }}
          >
            <Text style={{ color: "#fff", fontSize: 18 }}>–</Text>
          </Pressable>
          <Text
            style={{
              color: "#fff",
              fontSize: 18,
              fontWeight: "800",
              minWidth: 28,
              textAlign: "center",
            }}
          >
            {tickets}
          </Text>
          <Pressable
            onPress={() => adjustTickets(1)}
            style={{
              paddingVertical: 8,
              paddingHorizontal: 16,
              backgroundColor: colors.bg2,
              borderRadius: 10,
              borderWidth: 1,
              borderColor: colors.border,
            }}
          >
            <Text style={{ color: "#fff", fontSize: 18 }}>＋</Text>
          </Pressable>
          <Text style={{ color: colors.textDim }}>(máx. 10)</Text>
        </View>

        {/* Bebidas */}
        <Text style={{ color: colors.text, fontWeight: "700", marginBottom: 8 }}>
          Bebidas
        </Text>
        <View style={{ gap: 8, marginBottom: 12 }}>
          {DRINKS.map((d) => {
            const qty = drinkQuantities[d.id] ?? 0;
            const isSelected = discountedDrink === d.id;
            return (
              <View
                key={d.id}
                style={{
                  backgroundColor: colors.bg2,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: colors.border,
                  padding: 12,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <View>
                    <Text style={{ color: "#fff", fontWeight: "700" }}>
                      {d.name}
                    </Text>
                    <Text style={{ color: colors.textDim, marginTop: 2 }}>
                      ${d.price.toLocaleString("es-CO")}
                      {isSelected ? " (30% OFF)" : ""}
                    </Text>
                  </View>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                    <Pressable
                      onPress={() => adjustDrink(d.id, -1)}
                      style={{
                        paddingVertical: 6,
                        paddingHorizontal: 12,
                        backgroundColor: colors.bg,
                        borderRadius: 8,
                        borderWidth: 1,
                        borderColor: colors.border,
                      }}
                    >
                      <Text style={{ color: "#fff" }}>–</Text>
                    </Pressable>
                    <Text
                      style={{
                        color: "#fff",
                        width: 24,
                        textAlign: "center",
                        fontWeight: "700",
                      }}
                    >
                      {qty}
                    </Text>
                    <Pressable
                      onPress={() => adjustDrink(d.id, 1)}
                      style={{
                        paddingVertical: 6,
                        paddingHorizontal: 12,
                        backgroundColor: colors.bg,
                        borderRadius: 8,
                        borderWidth: 1,
                        borderColor: colors.border,
                      }}
                    >
                      <Text style={{ color: "#fff" }}>＋</Text>
                    </Pressable>
                  </View>
                </View>

                <Pressable
                  onPress={() =>
                    setDiscountedDrink(isSelected ? undefined : d.id)
                  }
                  style={{
                    marginTop: 10,
                    alignSelf: "flex-start",
                    paddingVertical: 6,
                    paddingHorizontal: 10,
                    borderRadius: 8,
                    borderWidth: 1,
                    borderColor: isSelected ? colors.purple2 : colors.border,
                    backgroundColor: isSelected
                      ? "rgba(192,132,252,0.18)"
                      : "transparent",
                  }}
                >
                  <Text
                    style={{
                      color: isSelected ? colors.purple2 : colors.textDim,
                    }}
                  >
                    {isSelected
                      ? "✓ 30% OFF aplicado"
                      : "Aplicar 30% OFF a esta bebida"}
                  </Text>
                </Pressable>
              </View>
            );
          })}
        </View>

        {/* Código promo */}
        <Text style={{ color: colors.text, fontWeight: "700", marginBottom: 8 }}>
          Código promo
        </Text>
        <TextInput
          value={promo as string}
          onChangeText={setPromo}
          placeholder="RUMBA20 / FIESTA30 / VIP15"
          placeholderTextColor={colors.textDim}
          autoCapitalize="characters"
          style={{
            backgroundColor: colors.bg2,
            color: "#fff",
            borderColor: colors.border,
            borderWidth: 1,
            borderRadius: 12,
            paddingHorizontal: 12,
            paddingVertical: 10,
            marginBottom: 16,
          }}
        />

        {/* Resumen (estimado local) */}
        <View
          style={{
            backgroundColor: "rgba(255,255,255,0.04)",
            borderRadius: 12,
            borderWidth: 1,
            borderColor: colors.border,
            padding: 12,
            gap: 6,
          }}
        >
          <Row
            label={`Tickets (${type.toUpperCase()} x ${tickets})`}
            value={`$${estimate.ticketSubtotal.toLocaleString("es-CO")}`}
          />
          <Row
            label="Bebidas"
            value={`$${estimate.drinksSubtotal.toLocaleString("es-CO")}`}
          />
          {estimate.displayDiscount > 0 && (
            <Row
              label="Promo (estimada)"
              value={`- $${estimate.displayDiscount.toLocaleString("es-CO")}`}
              dim
            />
          )}
          <Row
            label="Total estimado"
            value={`$${estimate.total.toLocaleString("es-CO")}`}
            bold
          />
          <Text style={{ color: colors.textDim, marginTop: 6, fontSize: 12 }}>
            * El total final lo calcula el servidor y puede variar según
            validaciones.
          </Text>
        </View>

        {/* CTA */}
        <Pressable
          onPress={loading ? undefined : onReserve}
          style={{
            marginTop: 16,
            backgroundColor: colors.gold,
            borderRadius: 12,
            paddingVertical: 14,
            alignItems: "center",
          }}
        >
          {loading ? (
            <ActivityIndicator color="#1b1b1b" />
          ) : (
            <Text style={{ color: "#1b1b1b", fontWeight: "800" }}>
              Confirmar reserva
            </Text>
          )}
        </Pressable>
      </ScrollView>
    </View>
  );
}

function Row({
  label,
  value,
  bold,
  dim,
}: {
  label: string;
  value: string;
  bold?: boolean;
  dim?: boolean;
}) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
      <Text style={{ color: dim ? colors.textDim : colors.text }}>{label}</Text>
      <Text
        style={{
          color: dim ? colors.textDim : colors.text,
          fontWeight: bold ? "800" : "600",
        }}
      >
        {value}
      </Text>
    </View>
  );
}