import React, { useCallback, useEffect, useState } from "react";
import { Alert, SafeAreaView, Text } from "react-native";

type ScanEvent = { data: string };

export default function Scanner() {
  const [BarCodeScanner, setScanner] = useState<any>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scanned, setScanned] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Carga dinámica para evitar fallo si el módulo no está instalado
  useEffect(() => {
    (async () => {
      try {
        const mod = await import("expo-barcode-scanner");
        setScanner(mod.BarCodeScanner);
        const { status } = await mod.BarCodeScanner.requestPermissionsAsync();
        setHasPermission(status === "granted");
      } catch (e: any) {
        setLoadError(
          "BarcodeScanner no disponible. Instala con: `npx expo install expo-barcode-scanner` y reinicia con `npx expo start -c`."
        );
      }
    })();
  }, []);

  const onScan = useCallback(async ({ data }: ScanEvent) => {
    setScanned(true);
    try {
      const payload = JSON.parse(data);
      if (payload?.t !== "RUMBOX") throw new Error("QR inválido");
      // TODO: ownerCheckIn(payload.id)
      Alert.alert("OK", `Reserva ${payload.id} validada.`);
    } catch (e: any) {
      Alert.alert("Error", e.message ?? "No se pudo leer el QR");
    } finally {
      setTimeout(() => setScanned(false), 900);
    }
  }, []);

  if (loadError) {
    return (
      <SafeAreaView style={{ flex:1, alignItems:"center", justifyContent:"center", padding:16 }}>
        <Text style={{ textAlign:"center" }}>{loadError}</Text>
      </SafeAreaView>
    );
  }

  if (!BarCodeScanner) {
    return (
      <SafeAreaView style={{ flex:1, alignItems:"center", justifyContent:"center" }}>
        <Text>Cargando cámara…</Text>
      </SafeAreaView>
    );
  }

  if (hasPermission === null) {
    return (
      <SafeAreaView style={{ flex:1, alignItems:"center", justifyContent:"center" }}>
        <Text>Solicitando permisos…</Text>
      </SafeAreaView>
    );
  }

  if (hasPermission === false) {
    return (
      <SafeAreaView style={{ flex:1, alignItems:"center", justifyContent:"center", padding:16 }}>
        <Text>Sin acceso a la cámara.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex:1 }}>
      <BarCodeScanner
        onBarCodeScanned={scanned ? undefined : onScan}
        style={{ flex:1 }}
      />
    </SafeAreaView>
  );
}