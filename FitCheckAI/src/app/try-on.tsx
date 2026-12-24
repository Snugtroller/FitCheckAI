import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { findProduct } from "@/constants/products";
import { useImagePick } from "@/hooks/imagePicker";
import { useTryOn } from "@/hooks/useTryOn";
import { resultImageUrl } from "@/lib/api";

type View_ = "result" | "original";

const TryOnScreen = () => {
  const params = useLocalSearchParams<{ productId?: string; imageUri?: string }>();
  const product = findProduct(params.productId);

  const [personUri, setPersonUri] = useState<string | null>(params.imageUri ?? null);
  const [showing, setShowing] = useState<View_>("result");
  const { pickImage } = useImagePick();
  const tryOn = useTryOn();
  const started = useRef(false);

  // Start automatically when the screen opens with a photo and product.
  useEffect(() => {
    if (!started.current && product && personUri) {
      started.current = true;
      tryOn.start(personUri, product.id);
    }
  }, [product, personUri, tryOn]);

  const resultUri = tryOn.job ? resultImageUrl(tryOn.job) : null;
  const done = !!resultUri && !tryOn.loading;

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/home");
  };

  const tryAnotherPhoto = async () => {
    if (!product) return;
    const uri = await pickImage();
    if (!uri) return;
    await tryOn.discard(); // remove the previous photo/result from the server
    setPersonUri(uri);
    setShowing("result");
    tryOn.start(uri, product.id);
  };

  const retry = () => {
    if (product && personUri) tryOn.start(personUri, product.id);
  };

  const deleteAndClose = async () => {
    await tryOn.discard();
    goBack();
  };

  // ----- Opened without a product (e.g. from the home banner) -----
  if (!product) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <SafeAreaView style={styles.container}>
          <Header onBack={goBack} />
          <View style={styles.emptyState}>
            <Text style={styles.aiIcon}>✦</Text>
            <Text style={styles.title}>Pick something to try on</Text>
            <Text style={styles.body}>
              Open any product and tap “Try on with AI” to see how it looks on
              you.
            </Text>
            <Pressable
              style={({ pressed }) => [styles.primaryButton, pressed && { opacity: 0.85 }]}
              onPress={() => router.replace("/home")}
            >
              <Text style={styles.primaryText}>BROWSE PRODUCTS</Text>
            </Pressable>
          </View>
        </SafeAreaView>
      </>
    );
  }

  const mainImage =
    done && showing === "result" ? resultUri : personUri;

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" />
        <Header onBack={goBack} />

        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Product strip */}
          <View style={styles.productRow}>
            <Image source={{ uri: product.image }} style={styles.productThumb} />
            <View style={{ flex: 1 }}>
              <Text style={styles.brand}>{product.brand}</Text>
              <Text style={styles.productName}>{product.name}</Text>
              <Text style={styles.price}>₹{product.price.toLocaleString("en-IN")}</Text>
            </View>
          </View>

          {/* Main image */}
          <View style={styles.imageContainer}>
            {mainImage ? (
              <Image
                source={{ uri: mainImage }}
                style={[styles.mainImage, tryOn.loading && { opacity: 0.45 }]}
                resizeMode="cover"
              />
            ) : null}

            {tryOn.loading && (
              <View style={styles.overlay}>
                <ActivityIndicator size="large" color="#292821" />
                <Text style={styles.overlayText}>
                  {tryOn.job?.status === "processing"
                    ? "Generating your look…"
                    : "Uploading your photo…"}
                </Text>
              </View>
            )}

            {done && showing === "result" && (
              <View style={styles.imageLabel}>
                <Text style={styles.imageLabelText}>
                  {tryOn.job?.mock ? "TEST OUTPUT" : "AI TRY-ON"}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.details}>
            {/* Mock warning */}
            {done && tryOn.job?.mock && (
              <View style={styles.mockBanner}>
                <Text style={styles.mockTitle}>Test output — not an AI try-on</Text>
                <Text style={styles.mockBody}>
                  The AI model isn’t connected yet. This preview only checks
                  that the app and server are working.
                </Text>
              </View>
            )}

            {/* Before / after toggle */}
            {done && (
              <View style={styles.toggleRow}>
                {(["result", "original"] as View_[]).map((v) => (
                  <Pressable
                    key={v}
                    onPress={() => setShowing(v)}
                    style={[styles.toggle, showing === v && styles.toggleActive]}
                  >
                    <Text style={[styles.toggleText, showing === v && styles.toggleTextActive]}>
                      {v === "result" ? "TRY-ON" : "ORIGINAL"}
                    </Text>
                  </Pressable>
                ))}
              </View>
            )}

            {/* Error */}
            {tryOn.error && !tryOn.loading && (
              <View style={styles.errorBox}>
                <Text style={styles.errorTitle}>Couldn’t create your try-on</Text>
                <Text style={styles.errorText}>{tryOn.error}</Text>
                <Pressable onPress={retry}>
                  <Text style={styles.link}>Try again</Text>
                </Pressable>
              </View>
            )}

            <Text style={styles.disclaimer}>
              Try-on is a visual preview only, not a guarantee of fit or sizing.
            </Text>
          </View>
        </ScrollView>

        {/* Bottom actions */}
        <View style={styles.bottomActions}>
          <Pressable
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && { opacity: 0.85 },
              tryOn.loading && { opacity: 0.6 },
            ]}
            onPress={tryAnotherPhoto}
            disabled={tryOn.loading}
          >
            <Text style={styles.primaryText}>
              {tryOn.loading ? "GENERATING…" : "✦ TRY ANOTHER PHOTO"}
            </Text>
          </Pressable>
          <Pressable style={styles.secondaryButton} onPress={deleteAndClose}>
            <Text style={styles.secondaryText}>DELETE PHOTO & CLOSE</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </>
  );
};

function Header({ onBack }: { onBack: () => void }) {
  return (
    <View style={styles.header}>
      <Pressable onPress={onBack} hitSlop={12} style={styles.iconButton}>
        <Text style={styles.backButton}>←</Text>
      </Pressable>
      <Text style={styles.logo}>fitcheck.</Text>
      <View style={styles.iconButton} />
    </View>
  );
}

export default TryOnScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F7F4EE" },
  header: {
    height: 55,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 25,
  },
  iconButton: { width: 32, alignItems: "center", justifyContent: "center" },
  backButton: { fontSize: 28, color: "#292821" },
  logo: { fontSize: 25, fontWeight: "700", letterSpacing: -1, color: "#24231F" },

  productRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingHorizontal: 22,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#E8E2D8",
  },
  productThumb: { width: 54, height: 68, backgroundColor: "#E8E2D8" },
  brand: { fontSize: 9, letterSpacing: 1.5, color: "#898075", marginBottom: 4 },
  productName: { fontSize: 15, fontWeight: "500", color: "#292821" },
  price: { fontSize: 13, fontWeight: "600", color: "#292821", marginTop: 3 },

  imageContainer: {
    width: "100%",
    aspectRatio: 3 / 4,
    backgroundColor: "#E8E2D8",
    justifyContent: "center",
    alignItems: "center",
  },
  mainImage: { width: "100%", height: "100%" },
  overlay: { position: "absolute", alignItems: "center", gap: 14 },
  overlayText: { fontSize: 12, letterSpacing: 1, color: "#292821", fontWeight: "600" },
  imageLabel: {
    position: "absolute",
    bottom: 15,
    left: 15,
    backgroundColor: "#F7F4EE",
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  imageLabelText: { fontSize: 9, letterSpacing: 1.5, color: "#292821", fontWeight: "600" },

  details: { paddingHorizontal: 22, paddingTop: 20, paddingBottom: 25, gap: 16 },
  mockBanner: {
    padding: 15,
    backgroundColor: "#F6E3DF",
    borderLeftWidth: 3,
    borderLeftColor: "#C8321E",
  },
  mockTitle: { fontSize: 12, fontWeight: "700", color: "#8A2E22", letterSpacing: 0.5 },
  mockBody: { fontSize: 11, color: "#8A2E22", marginTop: 4, lineHeight: 17 },

  toggleRow: { flexDirection: "row", gap: 10 },
  toggle: {
    flex: 1,
    height: 43,
    borderWidth: 1,
    borderColor: "#D8D2C8",
    alignItems: "center",
    justifyContent: "center",
  },
  toggleActive: { backgroundColor: "#292821", borderColor: "#292821" },
  toggleText: { fontSize: 11, letterSpacing: 1.2, color: "#292821", fontWeight: "600" },
  toggleTextActive: { color: "#FFFFFF" },

  errorBox: { padding: 17, backgroundColor: "#EDE7DC", gap: 6 },
  errorTitle: { fontSize: 13, fontWeight: "600", color: "#292821" },
  errorText: { fontSize: 12, color: "#898075", lineHeight: 18 },
  link: { fontSize: 12, color: "#292821", textDecorationLine: "underline", marginTop: 4 },
  disclaimer: { fontSize: 10, color: "#898075", textAlign: "center" },

  emptyState: { flex: 1, alignItems: "center", justifyContent: "center", padding: 30, gap: 12 },
  aiIcon: { fontSize: 32, color: "#927D65" },
  title: { fontSize: 22, fontWeight: "500", color: "#292821", textAlign: "center" },
  body: { fontSize: 13, color: "#898075", textAlign: "center", lineHeight: 21, marginBottom: 10 },

  bottomActions: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 10,
    backgroundColor: "#F7F4EE",
    borderTopWidth: 1,
    borderTopColor: "#E8E2D8",
    gap: 9,
  },
  primaryButton: {
    height: 51,
    alignSelf: "stretch",
    backgroundColor: "#292821",
    alignItems: "center",
    justifyContent: "center",
  },
  primaryText: { color: "#FFFFFF", fontSize: 12, fontWeight: "600", letterSpacing: 1.2 },
  secondaryButton: {
    height: 48,
    borderWidth: 1,
    borderColor: "#292821",
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryText: { color: "#292821", fontSize: 12, fontWeight: "600", letterSpacing: 1.2 },
});
