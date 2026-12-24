import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";

export default function WelcomeScreen() {
  const router = useRouter();
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />

      <View style={styles.content}>
        {/* Brand */}
        <View style={styles.header}>
          <Text style={styles.logo}>fitcheck.</Text>
          <Text style={styles.logoTag}>AI</Text>
        </View>

        {/* Hero section */}
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>THE FUTURE OF TRYING ON</Text>

          <Text style={styles.heading}>
            Your style.{"\n"}
            <Text style={styles.headingItalic}>Your fit.</Text>
            {"\n"}
            Before you buy.
          </Text>

          <Text style={styles.description}>
            See how clothes look on you before making them yours. Your virtual
            fitting room starts here.
          </Text>

          {/* Visual placeholder */}
          <View style={styles.visual}>
            <View style={styles.visualInner}>
              <View style={styles.fabricOne} />
              <View style={styles.fabricTwo} />
              <View style={styles.fabricThree} />

              <View style={styles.visualTextContainer}>
                <Text style={styles.visualTitle}>A better way</Text>
                <Text style={styles.visualSubtitle}>to find your fit.</Text>
              </View>
            </View>

            <Text style={styles.visualCaption}>YOUR VIRTUAL FITTING ROOM</Text>
          </View>
        </View>

        {/* Bottom actions */}
        <View style={styles.footer}>
          <Pressable
            style={styles.primaryButton}
            onPress={() => router.push("/Signup")}
          >
            <Text style={styles.primaryButtonText}>Get started</Text>
            <Text style={styles.arrow}>→</Text>
          </Pressable>

          <Pressable
            style={styles.loginButton}
            onPress={() => router.push("/login")}
          >
            <Text style={styles.loginText}>
              Already have an account?{" "}
              <Text style={styles.loginLink}>Log in</Text>
            </Text>
          </Pressable>

          <Text style={styles.privacy}>YOUR PHOTOS ARE PRIVATE AND SECURE</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F4EE",
  },

  content: {
    flex: 1,
    paddingHorizontal: 28,
    paddingTop: 18,
    paddingBottom: 18,
    justifyContent: "space-between",
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
  },

  logo: {
    fontSize: 25,
    fontWeight: "700",
    color: "#24231F",
    letterSpacing: -1.2,
  },

  logoTag: {
    fontSize: 10,
    fontWeight: "700",
    color: "#F7F4EE",
    backgroundColor: "#A58D70",
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 4,
    marginLeft: 6,
  },

  hero: {
    flex: 1,
    justifyContent: "center",
    paddingTop: 24,
  },

  eyebrow: {
    fontSize: 10,
    letterSpacing: 2.5,
    color: "#9A8874",
    fontWeight: "600",
    marginBottom: 20,
  },

  heading: {
    fontSize: 45,
    lineHeight: 51,
    letterSpacing: -2,
    fontWeight: "700",
    color: "#24231F",
  },

  headingItalic: {
    fontWeight: "400",
    fontStyle: "italic",
    color: "#9A8065",
  },

  description: {
    fontSize: 14,
    lineHeight: 23,
    color: "#777168",
    marginTop: 18,
    maxWidth: 290,
  },

  visual: {
    marginTop: 30,
  },

  visualInner: {
    height: 205,
    backgroundColor: "#EAE3D8",
    borderRadius: 5,
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
  },

  fabricOne: {
    position: "absolute",
    width: 145,
    height: 240,
    backgroundColor: "#C8B7A2",
    transform: [{ rotate: "25deg" }],
    left: 35,
    top: -35,
    borderRadius: 80,
  },

  fabricTwo: {
    position: "absolute",
    width: 120,
    height: 230,
    backgroundColor: "#B2A18D",
    transform: [{ rotate: "-20deg" }],
    right: 35,
    top: -30,
    borderRadius: 80,
  },

  fabricThree: {
    position: "absolute",
    width: 90,
    height: 200,
    backgroundColor: "#D8CDBD",
    transform: [{ rotate: "10deg" }],
    right: 105,
    top: 20,
    borderRadius: 80,
  },

  visualTextContainer: {
    backgroundColor: "rgba(247,244,238,0.88)",
    paddingVertical: 16,
    paddingHorizontal: 22,
    alignItems: "center",
  },

  visualTitle: {
    fontSize: 21,
    color: "#292721",
    fontWeight: "600",
    letterSpacing: -0.5,
  },

  visualSubtitle: {
    fontSize: 15,
    color: "#776B5E",
    fontStyle: "italic",
    marginTop: 3,
  },

  visualCaption: {
    fontSize: 9,
    letterSpacing: 2,
    color: "#9A8874",
    marginTop: 12,
    textAlign: "center",
  },

  footer: {
    paddingTop: 18,
  },

  primaryButton: {
    height: 58,
    backgroundColor: "#292821",
    borderRadius: 4,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },

  arrow: {
    color: "#FFFFFF",
    fontSize: 20,
    position: "absolute",
    right: 20,
  },

  loginButton: {
    alignItems: "center",
    paddingVertical: 20,
  },

  loginText: {
    fontSize: 13,
    color: "#777168",
  },

  loginLink: {
    color: "#292821",
    fontWeight: "700",
  },

  privacy: {
    fontSize: 9,
    letterSpacing: 1.5,
    color: "#A69C8E",
    textAlign: "center",
  },
});
