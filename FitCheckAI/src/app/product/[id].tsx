import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  Share,
  ScrollView,
  Image,
  Alert,
  StatusBar,
} from "react-native";
import { findProduct, products } from "@/constants/products";
import { useLocalSearchParams, router, Stack } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { SymbolView } from "expo-symbols";
import { useImagePick } from "@/hooks/imagePicker";


const DetailedScreen = () => {
  const { id } = useLocalSearchParams<{ id: string }>();

  const product = findProduct(id) ?? products[0];

  const [selectedSize, setSelectedSize] = useState("M");
  const [selectedColor, setSelectedColor] = useState(0);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  };

  const handleShare = async () => {
    const url = `https://fitcheck.app/product/${id ?? ""}`;

    try {
      await Share.share({
        message: `Check out ${product.name} on FitCheck: ${url}`,
        url,
      });
    } catch (error) {
      console.error("Error sharing:", error);
    }
  };

  const handleBuyNow = () => {
    Alert.alert("Coming soon", "Checkout will be available soon on FitCheck.");
  };

  const { imageUri, pickImage } = useImagePick();

  const openTryOn = (uri: string) =>
    router.push({
      pathname: "/try-on",
      params: { productId: product.id, imageUri: uri },
    });

  const handleTryOn = async () => {
    const uri = imageUri ?? (await pickImage());
    if (uri) openTryOn(uri);
  };

  const handleChangePhoto = async () => {
    const uri = await pickImage();
    if (uri) openTryOn(uri);
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" />

        {/* Header */}
        <View style={styles.header}>
          <Pressable
            onPress={handleBack}
            hitSlop={12}
            style={styles.iconButton}
          >
            <Text style={styles.backButton}>←</Text>
          </Pressable>

          <Text style={styles.logo}>fitcheck.</Text>

          <Pressable
            onPress={handleShare}
            hitSlop={12}
            style={styles.iconButton}
          >
            <SymbolView
              name={{
                ios: "square.and.arrow.up",
                android: "share",
                web: "share",
              }}
              size={23}
              tintColor="#292821"
            />
          </Pressable>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Product Image */}
          <View style={styles.imageContainer}>
            <Image
              source={{ uri: product.image }}
              style={styles.productImage}
              resizeMode="cover"
            />

            <View style={styles.imageLabel}>
              <Text style={styles.imageLabelText}>FITCHECK EDIT</Text>
            </View>
          </View>

          {/* Product Information */}
          <View style={styles.details}>
            <Text style={styles.brand}>{product.brand}</Text>

            <View style={styles.titleRow}>
              <Text style={styles.productName}>{product.name}</Text>
              <Text style={styles.price}>
                ₹{product.price.toLocaleString("en-IN")}
              </Text>
            </View>

            <Text style={styles.description}>{product.description}</Text>

            {/* Colour Selection */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>COLOUR</Text>

              <View style={styles.colorRow}>
                {product.colors.map((color, index) => (
                  <Pressable
                    key={index}
                    onPress={() => setSelectedColor(index)}
                    style={[
                      styles.colorOption,
                      { backgroundColor: color },
                      selectedColor === index && styles.selectedColor,
                    ]}
                  />
                ))}
              </View>
            </View>

            {/* Size Selection */}
            <View style={styles.section}>
              <View style={styles.sizeHeader}>
                <Text style={styles.sectionTitle}>SELECT SIZE</Text>
                <Pressable
                  onPress={() =>
                    Alert.alert("Size guide", "Size guide coming soon.")
                  }
                >
                  <Text style={styles.sizeGuide}>Size guide</Text>
                </Pressable>
              </View>

              <View style={styles.sizeRow}>
                {product.sizes.map((size) => (
                  <Pressable
                    key={size}
                    onPress={() => setSelectedSize(size)}
                    style={[
                      styles.sizeOption,
                      selectedSize === size && styles.selectedSize,
                    ]}
                  >
                    <Text
                      style={[
                        styles.sizeText,
                        selectedSize === size && styles.selectedSizeText,
                      ]}
                    >
                      {size}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            {/* AI Try-On Information */}

            <Pressable
              style={({ pressed }) => [
                styles.aiBanner,
                pressed && { opacity: 0.8 },
              ]}
              onPress={handleChangePhoto}
            >
              <Text style={styles.aiIcon}>✦</Text>
              <View style={styles.aiTextContainer}>
                <Text style={styles.aiTitle}>
                  {imageUri
                    ? "Photo selected!"
                    : "Not sure how it looks on you?"}
                </Text>
                <Text style={styles.aiSubtitle}>
                  {imageUri
                    ? "Tap here to try a different photo."
                    : "Try this outfit virtually using AI."}
                </Text>
              </View>
            </Pressable>

            <View style={styles.bottomSpace} />
          </View>
        </ScrollView>

        {/* Bottom Actions */}
        <View style={styles.bottomActions}>
          <Pressable
            style={({ pressed }) => [
              styles.tryOnButton,
              pressed && { opacity: 0.85 },
            ]}
            onPress={handleTryOn}
          >
            <Text style={styles.tryOnText}>
              {imageUri ? "✦ GENERATE AI TRY-ON" : "✦ TRY ON WITH AI"}
            </Text>
          </Pressable>

          <Pressable style={styles.buyButton} onPress={handleBuyNow}>
            <Text style={styles.buyText}>BUY NOW</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </>
  );
};

export default DetailedScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F4EE",
  },
  header: {
    height: 55,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 25,
  },
  iconButton: {
    width: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  backButton: {
    fontSize: 28,
    color: "#292821",
  },
  logo: {
    fontSize: 25,
    fontWeight: "700",
    letterSpacing: -1,
    color: "#24231F",
  },
  imageContainer: {
    height: 420,
    width: "100%",
    backgroundColor: "#E8E2D8",
    position: "relative",
  },
  productImage: {
    width: "100%",
    height: "100%",
  },
  imageLabel: {
    position: "absolute",
    bottom: 15,
    left: 15,
    backgroundColor: "#F7F4EE",
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  imageLabelText: {
    fontSize: 9,
    letterSpacing: 1.5,
    color: "#292821",
    fontWeight: "600",
  },
  details: {
    paddingHorizontal: 22,
    paddingTop: 25,
  },
  brand: {
    fontSize: 10,
    letterSpacing: 1.7,
    color: "#898075",
    marginBottom: 10,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
  },
  productName: {
    flex: 1,
    fontSize: 22,
    fontWeight: "500",
    color: "#292821",
  },
  price: {
    fontSize: 17,
    fontWeight: "600",
    color: "#292821",
  },
  description: {
    fontSize: 13,
    lineHeight: 21,
    color: "#898075",
    marginTop: 12,
  },
  section: {
    marginTop: 27,
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 1.5,
    color: "#292821",
  },
  colorRow: {
    flexDirection: "row",
    gap: 14,
    marginTop: 15,
  },
  colorOption: {
    width: 29,
    height: 29,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#D4CEC4",
  },
  selectedColor: {
    borderWidth: 2,
    borderColor: "#927D65",
    transform: [{ scale: 1.12 }],
  },
  sizeHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sizeGuide: {
    fontSize: 11,
    color: "#898075",
    textDecorationLine: "underline",
  },
  sizeRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 15,
  },
  sizeOption: {
    width: 48,
    height: 43,
    borderWidth: 1,
    borderColor: "#D8D2C8",
    alignItems: "center",
    justifyContent: "center",
  },
  selectedSize: {
    backgroundColor: "#292821",
    borderColor: "#292821",
  },
  sizeText: {
    fontSize: 12,
    color: "#292821",
  },
  selectedSizeText: {
    color: "#FFFFFF",
  },
  aiBanner: {
    marginTop: 30,
    padding: 17,
    backgroundColor: "#EDE7DC",
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
  },
  aiIcon: {
    fontSize: 24,
    color: "#927D65",
  },
  aiTextContainer: {
    flex: 1,
  },
  aiTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#292821",
  },
  aiSubtitle: {
    fontSize: 11,
    color: "#898075",
    marginTop: 4,
  },
  bottomSpace: {
    height: 25,
  },
  bottomActions: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 10,
    backgroundColor: "#F7F4EE",
    borderTopWidth: 1,
    borderTopColor: "#E8E2D8",
    gap: 9,
  },
  tryOnButton: {
    height: 51,
    backgroundColor: "#292821",
    alignItems: "center",
    justifyContent: "center",
  },
  tryOnText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 1.2,
  },
  buyButton: {
    height: 48,
    borderWidth: 1,
    borderColor: "#292821",
    alignItems: "center",
    justifyContent: "center",
  },
  buyText: {
    color: "#292821",
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 1.2,
  },
});
