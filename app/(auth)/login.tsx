import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Image,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { colors } from "../../constants/theme";
import { supabase } from "../../lib/supabase";

export default function AuthScreen() {
  const [isLogin, setIsLogin] = useState(true);
  const [isForgot, setIsForgot] = useState(false);
  const [loading, setLoading] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");

  const handleEmailAuth = async () => {
    try {
      if (!email.trim()) return Alert.alert("Falta correo");
      setLoading(true);

      if (isForgot) {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${process.env.EXPO_PUBLIC_WEB_ORIGIN ?? "https://tu-dominio-web"}/reset-password`,
        });
        if (error) throw error;
        Alert.alert("Correo enviado", "Revisa tu email para restablecer tu contraseña.");
        setIsForgot(false);
        return;
      }

      if (isLogin) {
        if (!password) return Alert.alert("Falta contraseña");
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        router.replace("/(tabs)");
      } else {
        if (!password) return Alert.alert("Falta contraseña");
        if (!fullName.trim()) return Alert.alert("Falta nombre completo");
        const { error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: fullName.trim(), phone: phone.trim() || null },
            emailRedirectTo: `${process.env.EXPO_PUBLIC_WEB_ORIGIN ?? "https://tu-dominio-web"}/clubs`,
          },
        });
        if (error) throw error;
        router.replace("/(tabs)");
      }
    } catch (e: any) {
      Alert.alert("Error", e.message || "Ocurrió un error. Inténtalo de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${process.env.EXPO_PUBLIC_WEB_ORIGIN ?? "https://tu-dominio-web"}/clubs`,
        },
      });
      if (error) throw error;
    } catch (e: any) {
      Alert.alert("Error", e.message || "No se pudo iniciar con Google");
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <LinearGradient
        colors={["#12081E", "#0B0B12"]}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ position: "absolute", inset: 0 }}
      />

      {/* halos de color */}
    <View pointerEvents="none" style={{ position: "absolute", inset: 0, zIndex: -1 }}>
        <View
            style={{
                position: "absolute",
                top: 120,
                right: -50,
                width: 260,
                height: 260,
                backgroundColor: "rgba(184, 124, 221, 0.06)", // muy transparente para no tapar contenido
                borderRadius: 999,
                zIndex: -2,
                // opcional: suavizar un poco con sombra en iOS
                shadowColor: "#6405a0",
                shadowRadius: 30,
                shadowOpacity: 0.08,
            }}
        />
        <View
            style={{
                position: "absolute",
                bottom: -20,
                left: -40,
                width: 300,
                height: 300,
                backgroundColor: "rgba(245,136,81,0.05)", // muy transparente
                borderRadius: 999,
                zIndex: -1,
                shadowColor: "#f58851",
                shadowRadius: 40,
                shadowOpacity: 0.06,
            }}
        />
    </View>

      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 20, justifyContent: "center" }}>
          {/* Branding */}
          <View style={{ alignItems: "center", marginBottom: 24 }}>
            <Image
              source={require("../../assets/images/rumbox-logo.png")}
              style={{ width: 80, height: 80, marginBottom: 10 }}
              resizeMode="contain"
            />
            <Text style={{ color: colors.gold, fontSize: 36, fontWeight: "900", letterSpacing: 2 }}>
              RUMBOX
            </Text>
            <Text style={{ color: colors.textDim, marginTop: 2, letterSpacing: 1 }}>
              LA LLAVE DE LA NOCHE
            </Text>
          </View>

          {/* Card */}
          <View
            style={{
              backgroundColor: "rgba(255,255,255,0.04)",
              borderColor: colors.border,
              borderWidth: 1,
              borderRadius: 18,
              padding: 16,
              gap: 10,
            }}
          >
            <Text style={{ color: colors.text, fontSize: 20, fontWeight: "800", textAlign: "center", marginBottom: 6 }}>
              {isForgot ? "Recuperar contraseña" : isLogin ? "Iniciar sesión" : "Crear cuenta"}
            </Text>

            {!isLogin && !isForgot && (
              <>
                <Label>Nombre completo</Label>
                <GlassInput value={fullName} onChangeText={setFullName} placeholder="Tu nombre" />
                <Label>Teléfono (opcional)</Label>
                <GlassInput value={phone} onChangeText={setPhone} placeholder="+57..." keyboardType="phone-pad" />
              </>
            )}

            <Label>Correo electrónico</Label>
            <GlassInput
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              autoCapitalize="none"
              keyboardType="email-address"
            />

            {!isForgot && (
              <>
                <Label>Contraseña</Label>
                <GlassInput value={password} onChangeText={setPassword} placeholder="••••••" secureTextEntry />
              </>
            )}

            <PrimaryButton onPress={handleEmailAuth} loading={loading}>
              {isForgot ? "Enviar correo" : isLogin ? "Iniciar sesión" : "Crear cuenta"}
            </PrimaryButton>

            {isLogin && !isForgot && (
              <TouchableOpacity onPress={() => setIsForgot(true)} style={{ paddingVertical: 6 }}>
                <Text style={{ color: colors.gold, textAlign: "center" }}>¿Olvidaste tu contraseña?</Text>
              </TouchableOpacity>
            )}

            {!isForgot && (
              <>
                <Divider label="o continúa con" />
                <OutlinedButton onPress={handleGoogleSignIn}>Continuar con Google</OutlinedButton>
              </>
            )}
          </View>

          {/* Toggle login/registro */}
          <View style={{ alignItems: "center", marginTop: 16 }}>
            {isForgot ? (
              <TouchableOpacity onPress={() => setIsForgot(false)}>
                <Text style={{ color: colors.gold }}>Volver a iniciar sesión</Text>
              </TouchableOpacity>
            ) : (
              <Text style={{ color: colors.textDim }}>
                {isLogin ? "¿No tienes cuenta? " : "¿Ya tienes cuenta? "}
                <Text
                  onPress={() => setIsLogin(!isLogin)}
                  style={{ color: colors.gold, fontWeight: "700" }}
                >
                  {isLogin ? "Regístrate" : "Inicia sesión"}
                </Text>
              </Text>
            )}
          </View>

          <Text style={{ color: colors.textDim, textAlign: "center", marginTop: 18 }}>
            Descubre dónde está la verdadera rumba esta noche
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/* ===== mini UI components (locales) ===== */

function Label({ children }: { children: React.ReactNode }) {
  return <Text style={{ color: colors.textDim, fontSize: 12 }}>{children}</Text>;
}

function GlassInput(props: React.ComponentProps<typeof TextInput>) {
  return (
    <TextInput
      {...props}
      placeholderTextColor={"#9CA3AF"}
      style={[
        {
          backgroundColor: "rgba(255,255,255,0.06)",
          color: colors.text,
          borderColor: colors.border,
          borderWidth: 1,
          borderRadius: 12,
          paddingHorizontal: 14,
          paddingVertical: 12,
        },
        props.style,
      ]}
    />
  );
}

function PrimaryButton({
  children,
  onPress,
  loading,
}: {
  children: React.ReactNode;
  onPress: () => void;
  loading?: boolean;
}) {
  return (
    <TouchableOpacity
      onPress={loading ? undefined : onPress}
      style={{
        backgroundColor: colors.gold,
        borderRadius: 12,
        paddingVertical: 14,
        alignItems: "center",
        marginTop: 6,
      }}
      activeOpacity={0.9}
    >
      {loading ? (
        <ActivityIndicator color="#1b1b1b" />
      ) : (
        <Text style={{ color: "#1b1b1b", fontWeight: "800" }}>{children}</Text>
      )}
    </TouchableOpacity>
  );
}

function OutlinedButton({
  children,
  onPress,
}: {
  children: React.ReactNode;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        borderColor: colors.border,
        borderWidth: 1,
        borderRadius: 12,
        paddingVertical: 12,
        alignItems: "center",
      }}
    >
      <Text style={{ color: colors.text }}>{children}</Text>
    </TouchableOpacity>
  );
}

function Divider({ label }: { label: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginVertical: 8 }}>
      <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
      <Text style={{ color: colors.textDim, fontSize: 12 }}>{label}</Text>
      <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
    </View>
  );
}