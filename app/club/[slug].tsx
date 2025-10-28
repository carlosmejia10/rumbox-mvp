import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { colors } from "../../constants/theme";
import { supabase } from "../../lib/supabase";

type Nightclub = {
  id: string;
  slug: string;
  name: string;
  address: string;
  location_zone: string;
  music_genre: string;
  entry_price: number;
  opening_hours: any;
  cover_image_url: string;
  current_occupancy: number;
  capacity: number;
  daily_capacity: number;
  occupancy_status: string;
};

export default function ClubDetail() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const [club, setClub] = useState<Nightclub | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    (async () => {
      try {
        const { data, error } = await supabase
          .from("nightclubs")
          .select("*")
          .eq("slug", slug)
          .single();
        if (error) throw error;
        setClub(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, [slug]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.purple2} />
        <Text style={{ color: colors.textDim, marginTop: 10 }}>Cargando club...</Text>
      </View>
    );
  }

  if (!club) {
    return (
      <View style={styles.center}>
        <Text style={{ color: colors.text }}>Club no encontrado 😕</Text>
        <TouchableOpacity
          style={[styles.btn, { marginTop: 16 }]}
          onPress={() => router.back()}
        >
          <Text style={styles.btnText}>Volver</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const occupancyPct =
    club.capacity > 0
      ? Math.min(100, Math.round((club.current_occupancy / club.capacity) * 100))
      : 0;

  return (
    <ScrollView style={styles.screen} showsVerticalScrollIndicator={false}>
      {/* Hero */}
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: club.cover_image_url }}
          style={styles.image}
          resizeMode="cover"
        />
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
        >
          <Ionicons name="chevron-back" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Info */}
      <View style={styles.content}>
        <Text style={styles.name}>{club.name}</Text>

        <View style={styles.row}>
          <Ionicons name="location-outline" size={18} color={colors.gold} />
          <Text style={styles.infoText}>{club.address}</Text>
        </View>
        <View style={styles.row}>
          <Ionicons name="musical-notes-outline" size={18} color={colors.gold} />
          <Text style={styles.infoText}>{club.music_genre}</Text>
        </View>
        <View style={styles.row}>
          <Ionicons name="cash-outline" size={18} color={colors.gold} />
          <Text style={styles.infoText}>
            Entrada: ${club.entry_price?.toLocaleString("es-CO")}
          </Text>
        </View>

        {/* Capacity Bar */}
        <View style={{ marginTop: 20 }}>
          <Text style={{ color: colors.textDim, fontSize: 13 }}>Aforo actual</Text>
          <View style={styles.capacityBar}>
            <View
              style={[styles.capacityFill, { width: `${occupancyPct}%` }]}
            />
          </View>
          <Text style={styles.capacityText}>{occupancyPct}% ocupado</Text>
        </View>

        {/* Action */}
        <TouchableOpacity
          style={styles.btn}
          onPress={() =>
            router.push({
              pathname: "/checkout",
              params: { clubId: club.id, clubName: club.name },
            })
          }
        >
          <Text style={styles.btnText}>Reservar entrada</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  imageContainer: {
    width: "100%",
    height: 260,
    position: "relative",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  backBtn: {
    position: "absolute",
    top: 50,
    left: 20,
    backgroundColor: "rgba(0,0,0,0.4)",
    borderRadius: 20,
    padding: 8,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  name: {
    color: colors.gold,
    fontSize: 28,
    fontWeight: "900",
    marginBottom: 10,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 6,
  },
  infoText: {
    color: colors.text,
    fontSize: 15,
  },
  capacityBar: {
    height: 8,
    backgroundColor: "#2E2E40",
    borderRadius: 6,
    marginTop: 6,
  },
  capacityFill: {
    height: "100%",
    backgroundColor: colors.purple2,
    borderRadius: 6,
  },
  capacityText: {
    color: colors.textDim,
    fontSize: 13,
    marginTop: 4,
    textAlign: "right",
  },
  btn: {
    backgroundColor: colors.gold,
    borderRadius: 14,
    paddingVertical: 14,
    marginTop: 28,
    alignItems: "center",
  },
  btnText: {
    color: "#1B1B1B",
    fontWeight: "800",
    fontSize: 16,
  },
  center: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: "center",
    justifyContent: "center",
  },
});