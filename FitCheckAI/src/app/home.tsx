import React, { useCallback, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  TextInput,
} from "react-native";
import { Image } from "expo-image";

import { useRouter, Stack } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

const categories = ["All", "New In", "Tops", "Pants", "Jeans", "Dresses"];

const products = [
  {
    id: "1",
    name: "Wide Leg Tailored Pants",
    brand: "H&M",
    price: 2499,
    category: "Pants",
    isNew: true,
    color: "#D9CDBB",
    image: require("../../assets/images/photo1.jpg"),
  },
  {
    id: "2",
    name: "Relaxed Linen Shirt",
    brand: "ZARA",
    price: 1799,
    category: "Tops",
    isNew: true,
    color: "#E4DED2",
    image: require("../../assets/images/photo2.jpg"),
  },
  {
    id: "3",
    name: "Classic Straight Jeans",
    brand: "H&M",
    price: 2199,
    category: "Jeans",
    isNew: false,
    color: "#D6DDE0",
    image: require("../../assets/images/photo3.jpg"),
  },
  {
    id: "4",
    name: "Minimal Midi Dress",
    brand: "ZARA",
    price: 2999,
    category: "Dresses",
    isNew: false,
    color: "#DED3C9",
    image: require("../../assets/images/photo4.jpg"),
  },
];

export default function HomeScreen() {
  const router = useRouter();

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      // TODO: Products are hardcoded; replace this delay with the real fetch
      await new Promise((resolve) => setTimeout(resolve, 800));
    } finally {
      setRefreshing(false);
    }
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === "All" ||
        (selectedCategory === "New In"
          ? product.isNew
          : product.category === selectedCategory);

      const matchesSearch =
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        product.brand.toLowerCase().includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, search]);

  const openProduct = (id: string) => {
    router.push({
      pathname: "/product/[id]",
      params: { id },
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen
        options={{
          gestureEnabled: false,
          headerShown: false,
        }}
      />
      <StatusBar barStyle="dark-content" />

      {/* HEADER */}
      <View style={styles.header}>
        <View>
          <Text style={styles.logo}>fitcheck.</Text>
          <Text style={styles.headerSubtitle}>YOUR PERSONAL AI STYLIST</Text>
        </View>

        <Pressable
          style={styles.profileButton}
          onPress={() => router.push("/profile")}
        >
          <Text style={styles.profileInitial}>P</Text>
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#927D65"
            colors={["#927D65"]}
            progressBackgroundColor="#FBF9F3"
          />
        }
      >
        {/* GREETING */}
        <View style={styles.greetingSection}>
          <Text style={styles.greeting}>Discover</Text>
          <Text style={styles.greetingSubtitle}>
            Find pieces. See them on you.
          </Text>
        </View>

        {/* SEARCH */}
        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>⌕</Text>
          <TextInput
            style={styles.input}
            placeholder="Search clothes, styles, brands"
            placeholderTextColor="#AAA196"
            value={search}
            onChangeText={setSearch}
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>

        {/* CATEGORIES */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoryScroll}
        >
          {categories.map((category) => {
            const active = selectedCategory === category;

            return (
              <Pressable
                key={category}
                onPress={() => setSelectedCategory(category)}
                style={[styles.filterButton, active && styles.activeFilter]}
              >
                <Text
                  style={[styles.filterText, active && styles.activeFilterText]}
                >
                  {category}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* SECTION HEADING */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionEyebrow}>CURATED FOR YOU</Text>
            <Text style={styles.sectionTitle}>The everyday edit</Text>
          </View>

          <Pressable>
            <Text style={styles.sortText}>FILTER ⌄</Text>
          </Pressable>
        </View>

        {/* PRODUCT GRID */}
        <View style={styles.productGrid}>
          {filteredProducts.map((item) => (
            <View key={item.id} style={styles.productCard}>
              <Pressable onPress={() => openProduct(item.id)}>
                <View
                  style={[
                    styles.productImageContainer,
                    { backgroundColor: item.color },
                  ]}
                >
                  <Image
                    source={item.image}
                    style={styles.productImage}
                    contentFit="cover"
                    transition={200}
                    onError={(e) =>
                      console.warn("Image failed:", item.id, e.error)
                    }
                  />

                  {item.isNew && (
                    <View style={styles.newBadge}>
                      <Text style={styles.newBadgeText}>NEW</Text>
                    </View>
                  )}

                  <Pressable
                    style={styles.heartButton}
                    onPress={() => {
                      // TODO: Add item to saved products
                    }}
                  >
                    <Text style={styles.heartIcon}>♡</Text>
                  </Pressable>
                </View>

                <Text style={styles.productBrand}>{item.brand}</Text>

                <Text style={styles.productName} numberOfLines={1}>
                  {item.name}
                </Text>

                <Text style={styles.productPrice}>
                  ₹{item.price.toLocaleString("en-IN")}
                </Text>
              </Pressable>

              {/* BUY ACTION */}
              <Pressable
                style={styles.buyButton}
                onPress={() => openProduct(item.id)}
              >
                <Text style={styles.buyText}>VIEW & BUY →</Text>
              </Pressable>
            </View>
          ))}
        </View>

        {filteredProducts.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No pieces found</Text>
            <Text style={styles.emptySubtitle}>
              Try another search or category.
            </Text>
          </View>
        )}

        {/* AI FEATURE BANNER */}
        <View style={styles.aiBanner}>
          <Text style={styles.aiEyebrow}>THE FITCHECK EXPERIENCE</Text>

          <Text style={styles.aiTitle}>
            Love the look.{"\n"}Try it on first.
          </Text>

          <Text style={styles.aiDescription}>
            See how your favourite pieces look on you with AI-powered virtual
            try-on.
          </Text>

          <Pressable
            style={styles.aiButton}
            onPress={() => router.push("/try-on")}
          >
            <Text style={styles.aiButtonText}>START TRYING ON →</Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* BOTTOM NAVIGATION */}
      <View style={styles.bottomNav}>
        <Pressable style={styles.navItem}>
          <Text style={styles.navIconActive}>⌂</Text>
          <Text style={styles.navTextActive}>Shop</Text>
        </Pressable>

        <Pressable
          style={styles.navItem}
          onPress={() => router.push("/wardrobe")}
        >
          <Text style={styles.navIcon}>◇</Text>
          <Text style={styles.navText}>Wardrobe</Text>
        </Pressable>

        <Pressable
          style={styles.navItem}
          onPress={() => router.push("/profile")}
        >
          <Text style={styles.navIcon}>○</Text>
          <Text style={styles.navText}>Profile</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F4EE",
  },

  header: {
    paddingHorizontal: 25,
    paddingVertical: 15,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  logo: {
    fontSize: 25,
    fontWeight: "700",
    letterSpacing: -1,
    color: "#24231F",
  },

  headerSubtitle: {
    fontSize: 8,
    letterSpacing: 1.8,
    color: "#9A8874",
    marginTop: 3,
  },

  profileButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#E7DED1",
    justifyContent: "center",
    alignItems: "center",
  },

  profileInitial: {
    fontSize: 16,
    fontWeight: "600",
    color: "#665442",
  },

  scrollContent: {
    paddingHorizontal: 25,
    paddingBottom: 35,
  },

  greetingSection: {
    marginTop: 22,
    marginBottom: 22,
  },

  greeting: {
    fontSize: 25,
    fontWeight: "600",
    letterSpacing: -0.7,
    color: "#292821",
  },

  greetingSubtitle: {
    fontSize: 13,
    color: "#898075",
    marginTop: 7,
  },

  searchContainer: {
    height: 48,
    borderRadius: 4,
    paddingHorizontal: 14,
    backgroundColor: "#FBF9F3",
    flexDirection: "row",
    alignItems: "center",
  },

  searchIcon: {
    fontSize: 23,
    color: "#8C8276",
    marginRight: 9,
  },

  input: {
    flex: 1,
    fontSize: 13,
    color: "#292821",
  },

  categoryScroll: {
    marginTop: 20,
    flexGrow: 0,
  },

  filterButton: {
    height: 33,
    paddingHorizontal: 17,
    backgroundColor: "#FBF9F3",
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 9,
    borderWidth: 1,
    borderColor: "#E9E2D8",
  },

  activeFilter: {
    backgroundColor: "#292821",
    borderColor: "#292821",
  },

  filterText: {
    fontSize: 11,
    color: "#6E695E",
  },

  activeFilterText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },

  sectionHeader: {
    marginTop: 29,
    marginBottom: 17,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },

  sectionEyebrow: {
    fontSize: 8,
    letterSpacing: 1.5,
    color: "#9A8874",
    marginBottom: 6,
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: "600",
    color: "#292821",
  },

  sortText: {
    fontSize: 9,
    color: "#927D65",
    letterSpacing: 0.7,
    paddingBottom: 3,
  },

  productGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  productCard: {
    width: "48%",
    marginBottom: 25,
  },

  productImageContainer: {
    width: "100%",
    height: 205,
    borderRadius: 4,
    overflow: "hidden",
    position: "relative",
  },

  productImage: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },

  newBadge: {
    position: "absolute",
    top: 10,
    left: 9,
    backgroundColor: "#F7F4EE",
    paddingHorizontal: 8,
    paddingVertical: 5,
  },

  newBadgeText: {
    fontSize: 8,
    fontWeight: "700",
    color: "#665442",
    letterSpacing: 0.7,
  },

  heartButton: {
    position: "absolute",
    top: 8,
    right: 9,
    width: 29,
    height: 29,
    borderRadius: 15,
    backgroundColor: "#F7F4EE",
    justifyContent: "center",
    alignItems: "center",
  },

  heartIcon: {
    fontSize: 19,
    color: "#292821",
  },

  productBrand: {
    fontSize: 9,
    color: "#9A8874",
    marginTop: 10,
    letterSpacing: 1,
  },

  productName: {
    fontSize: 12,
    color: "#292821",
    marginTop: 4,
  },

  productPrice: {
    fontSize: 13,
    fontWeight: "600",
    color: "#292821",
    marginTop: 5,
  },

  tryOnButton: {
    height: 34,
    backgroundColor: "#292821",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 11,
    borderRadius: 3,
  },

  tryOnText: {
    color: "#FFFFFF",
    fontSize: 9,
    fontWeight: "600",
    letterSpacing: 0.8,
  },

  buyButton: {
    height: 31,
    borderWidth: 1,
    borderColor: "#D8CDBE",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 6,
    borderRadius: 3,
  },

  buyText: {
    color: "#665442",
    fontSize: 9,
    fontWeight: "600",
    letterSpacing: 0.5,
  },

  emptyState: {
    paddingVertical: 45,
    alignItems: "center",
  },

  emptyTitle: {
    fontSize: 17,
    color: "#292821",
    fontWeight: "600",
  },

  emptySubtitle: {
    fontSize: 12,
    color: "#898075",
    marginTop: 7,
  },

  aiBanner: {
    backgroundColor: "#E8E0D4",
    padding: 23,
    marginTop: 12,
    borderRadius: 5,
  },

  aiEyebrow: {
    fontSize: 8,
    letterSpacing: 1.5,
    color: "#927D65",
  },

  aiTitle: {
    fontSize: 25,
    fontWeight: "600",
    color: "#292821",
    lineHeight: 31,
    marginTop: 14,
  },

  aiDescription: {
    fontSize: 12,
    color: "#756B5F",
    lineHeight: 19,
    marginTop: 10,
  },

  aiButton: {
    backgroundColor: "#292821",
    paddingVertical: 14,
    paddingHorizontal: 17,
    alignSelf: "flex-start",
    marginTop: 20,
    borderRadius: 3,
  },

  aiButtonText: {
    color: "#FFFFFF",
    fontSize: 9,
    fontWeight: "600",
    letterSpacing: 0.8,
  },

  bottomNav: {
    height: 65,
    backgroundColor: "#FBF9F5",
    borderTopWidth: 1,
    borderTopColor: "#E9E2D8",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },

  navItem: {
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    minWidth: 65,
  },

  navIconActive: {
    fontSize: 23,
    color: "#927D65",
  },

  navIcon: {
    fontSize: 22,
    color: "#A69C8E",
  },

  navTextActive: {
    fontSize: 10,
    fontWeight: "600",
    color: "#927D65",
  },

  navText: {
    fontSize: 10,
    color: "#A69C8E",
  },
});
