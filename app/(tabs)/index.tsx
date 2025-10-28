import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../../constants/theme";
import { supabase } from "../../lib/supabase";

/** Tipos que reflejan tu tabla real */
type NightclubRow = {
  id: string;
  slug: string | null;
  name: string;
  address?: string | null;
  location_zone?: string | null;
  music_genre?: string | null;
  entry_price?: number | null;         // en pesos
  opening_hours?: any | null;
  cover_image_url?: string | null;
  current_occupancy?: number | null;
  capacity?: number | null;
};

type ClubCard = {
  id: string;
  slug: string;
  name: string;
  distance: string;     // por ahora "—" o desde location más adelante
  capacityPct: number;  // 0..100
  tags: string[];       // p. ej. [music_genre]
  imageUrl: string;
};

function generateSlug(name: string) {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9 ]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

export default function NightclubsHome() {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState("");
  const [clubs, setClubs] = useState<ClubCard[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const { data, error } = await supabase
          .from("nightclubs")
          .select(
            "id, slug, name, location_zone, music_genre, cover_image_url, current_occupancy, capacity"
          )
          .eq("is_active", true)
          .order("name", { ascending: true });

        if (error) throw error;

        const mapped: ClubCard[] =
          (data as NightclubRow[]).map((c) => {
            const cap = Math.max(
              0,
              Math.min(
                100,
                c.capacity && c.capacity > 0 && c.current_occupancy != null
                  ? Math.round((c.current_occupancy / c.capacity) * 100)
                  : 0
              )
            );

            return {
              id: String(c.id),
              slug: c.slug && c.slug.length > 0 ? c.slug : generateSlug(c.name),
              name: c.name,
              distance: "—", // luego podemos calcularla con geoloc
              capacityPct: cap,
              tags: [c.music_genre || "Night"],
              imageUrl:
                c.cover_image_url ||
                "https://images.unsplash.com/photo-1600692992872-0f3c94d7b1d3?auto=format&fit=crop&w=1200&q=80",
            };
          }) ?? [];

        if (mounted) setClubs(mapped);
      } catch (e) {
        console.error("Error loading nightclubs:", e);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return clubs;
    return clubs.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.tags.some((t) => t.toLowerCase().includes(q))
    );
  }, [query, clubs]);

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 8 }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.logo}>Rumbox</Text>
        <Pressable
          onPress={() => router.push("/(tabs)/club")}
          hitSlop={10}
          style={styles.iconBtn}
        >
          <Ionicons name="options-outline" size={20} color={colors.textDim} />
        </Pressable>
      </View>

      {/* Search */}
      <View style={styles.searchBar}>
        <Ionicons
          name="search-outline"
          size={18}
          color={colors.textDim}
          style={{ marginRight: 8 }}
        />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search clubs, bars, vibes..."
          placeholderTextColor={colors.textDim}
          style={{ flex: 1, color: colors.text }}
          returnKeyType="search"
        />
        {query.length > 0 && (
          <Pressable onPress={() => setQuery("")} hitSlop={10}>
            <Ionicons name="close" size={18} color={colors.textDim} />
          </Pressable>
        )}
      </View>

      {loading ? (
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <ActivityIndicator color={colors.purple} />
          <Text style={{ color: colors.textDim, marginTop: 10 }}>
            Cargando clubes...
          </Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.sectionTitle}>Tonight’s Picks</Text>

          {filtered.map((club) => (
            <Pressable
              key={club.id}
              onPress={() => router.push(`/club/${club.slug}`)}
              style={({ pressed }) => [
                styles.card,
                { opacity: pressed ? 0.92 : 1 },
              ]}
            >
              <Image source={{ uri: club.imageUrl }} style={styles.image} />
              <View style={{ padding: 12 }}>
                {/* Tags */}
                <View style={styles.tagContainer}>
                  {club.tags.map((tag) => (
                    <View key={tag} style={styles.tag}>
                      <Text style={styles.tagText}>{tag}</Text>
                    </View>
                  ))}
                </View>

                {/* Title + distance */}
                <View style={styles.row}>
                  <Text style={styles.clubName}>{club.name}</Text>
                  <Text style={styles.distance}>{club.distance}</Text>
                </View>

                {/* Capacity Bar */}
                <Text style={styles.capacityLabel}>Capacity</Text>
                <View style={styles.capacityBar}>
                  <View
                    style={[
                      styles.capacityFill,
                      { width: `${club.capacityPct}%` },
                    ]}
                  />
                </View>
                <Text style={styles.capacityPct}>{club.capacityPct}%</Text>
              </View>
            </Pressable>
          ))}

          {!filtered.length && (
            <Text style={{ color: colors.textDim, marginTop: 12 }}>
              No results for “{query}”.
            </Text>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  logo: {
    color: colors.purple,
    fontSize: 28,
    fontWeight: "900",
    letterSpacing: 1,
  },
  iconBtn: {
    height: 36,
    width: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.bg2,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 18,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 12,
  },
  card: {
    backgroundColor: colors.bg2,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 20,
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: 170,
  },
  tagContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: -22,
    marginBottom: 8,
  },
  tag: {
    backgroundColor: "rgba(138,43,226,0.25)",
    borderRadius: 20,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  tagText: {
    color: colors.text,
    fontSize: 12,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  clubName: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "800",
  },
  distance: {
    color: colors.textDim,
    fontSize: 13,
  },
  capacityLabel: {
    color: colors.textDim,
    marginTop: 6,
    fontSize: 12,
  },
  capacityBar: {
    height: 6,
    backgroundColor: "#2E2E40",
    borderRadius: 4,
    marginTop: 4,
  },
  capacityFill: {
    height: "100%",
    backgroundColor: colors.purple2,
    borderRadius: 4,
  },
  capacityPct: {
    color: colors.purple2,
    fontSize: 12,
    marginTop: 4,
    alignSelf: "flex-end",
  },
});