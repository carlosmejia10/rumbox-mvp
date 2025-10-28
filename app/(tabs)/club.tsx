import { LinearGradient } from "expo-linear-gradient";
import { Image, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../../constants/theme";

export default function ClubScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      {/* Fondo degradado suave */}
      <LinearGradient
        colors={["#12081E", "#0B0B12"]}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ position: "absolute", inset: 0 }}
      />

      {/* Halos luminosos */}
      <View pointerEvents="none" style={{ position: "absolute", inset: 0 }}>
        <View
          style={{
            position: "absolute",
            top: 120,
            right: -40,
            width: 280,
            height: 280,
            backgroundColor: "#6A00FF33",
            borderRadius: 999,
            filter: "blur(100px)" as any,
          }}
        />
        <View
          style={{
            position: "absolute",
            bottom: -20,
            left: -50,
            width: 300,
            height: 300,
            backgroundColor: "#F5C45122",
            borderRadius: 999,
            filter: "blur(100px)" as any,
          }}
        />
      </View>

      {/* Contenido principal */}
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          paddingTop: insets.top + 8,
          paddingHorizontal: 24,
        }}
      >
        <Image
          source={require("../../assets/images/rumbox-logo.png")}
          style={{
            width: 120,
            height: 120,
            resizeMode: "contain",
            marginBottom: 20,
          }}
        />

        <Text
          style={{
            color: colors.gold,
            fontSize: 36,
            fontWeight: "900",
            letterSpacing: 2,
          }}
        >
          RUMBOX
        </Text>

        <Text
          style={{
            color: colors.textDim,
            fontSize: 14,
            letterSpacing: 1,
            marginTop: 4,
          }}
        >
          LA LLAVE DE LA NOCHE
        </Text>

        <Text
          style={{
            color: colors.text,
            fontSize: 16,
            textAlign: "center",
            marginTop: 40,
            lineHeight: 22,
            opacity: 0.8,
          }}
        >
          Aquí verás la lista de clubs aliados, próximos eventos y promociones
          exclusivas.
        </Text>
      </View>
    </View>
  );
}