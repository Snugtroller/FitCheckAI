import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

export default function LoginScreen() {
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const verticalScale = Math.max(0.58, Math.min(1, height / 820));
  const headingFontSize = Math.max(
    28,
    Math.min(43, width * 0.12, height * 0.075),
  );
  const responsive = {
    content: {
      paddingHorizontal: Math.max(16, Math.min(28, width * 0.06)),
      paddingTop: 12 * verticalScale,
      paddingBottom: 12 * verticalScale,
    },
    headingContainer: {
      marginTop: 40 * verticalScale,
      marginBottom: 26 * verticalScale,
    },
    eyebrow: {
      marginBottom: 12 * verticalScale,
    },
    heading: {
      fontSize: headingFontSize,
      lineHeight: headingFontSize * 1.16,
    },
    description: {
      marginTop: 12 * verticalScale,
    },
    form: {
      gap: 20 * verticalScale,
    },
    inputGroup: {
      gap: 8 * verticalScale,
    },
    input: {
      height: Math.max(42, 55 * verticalScale),
      paddingHorizontal: Math.max(12, Math.min(16, width * 0.045)),
    },
    passwordContainer: {
      height: Math.max(42, 55 * verticalScale),
      paddingHorizontal: Math.max(12, Math.min(16, width * 0.045)),
    },
    loginButton: {
      height: Math.max(44, 57 * verticalScale),
    },
    socialButton: {
      height: Math.max(40, 50 * verticalScale),
    },
    footer: {
      paddingTop: 20 * verticalScale,
      gap: 18 * verticalScale,
    },
  };

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = () => {
    if (!email.trim() || !password) {
      alert("Please enter your email and password.");
      return;
    }
    router.replace("/home");

    // TODO: Integrate authentication API / Supabase Auth here.
    console.log("Login attempted:", email);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <KeyboardAvoidingView
        style={[styles.keyboardView, styles.content, responsive.content]}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()}>
            <Text style={styles.backButton}>←</Text>
          </Pressable>

          <View style={styles.brandContainer}>
            <Text style={styles.logo}>fitcheck.</Text>
            <Text style={styles.logoTag}>AI</Text>
          </View>

          <View style={styles.headerSpacer} />
        </View>

        {/* Heading */}
        <View style={[styles.headingContainer, responsive.headingContainer]}>
          <Text style={[styles.eyebrow, responsive.eyebrow]}>WELCOME BACK</Text>

          <Text style={[styles.heading, responsive.heading]}>
            Good to see{"\n"}
            <Text style={styles.headingItalic}>you again.</Text>
          </Text>

          <Text style={[styles.description, responsive.description]}>
            Sign in to continue your virtual fitting experience.
          </Text>
        </View>

        {/* Form */}
        <View style={[styles.form, responsive.form]}>
          <View style={[styles.inputGroup, responsive.inputGroup]}>
            <Text style={styles.label}>EMAIL ADDRESS</Text>

            <TextInput
              style={[styles.input, responsive.input]}
              placeholder="you@example.com"
              placeholderTextColor="#AAA196"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              value={email}
              onChangeText={setEmail}
            />
          </View>

          <View style={[styles.inputGroup, responsive.inputGroup]}>
            <View style={styles.passwordLabelRow}>
              <Text style={styles.label}>PASSWORD</Text>

              <Pressable onPress={() => router.push("/forgot-password")}>
                <Text style={styles.forgotPassword}>Forgot password?</Text>
              </Pressable>
            </View>

            <View
              style={[styles.passwordContainer, responsive.passwordContainer]}
            >
              <TextInput
                style={styles.passwordInput}
                placeholder="Enter your password"
                placeholderTextColor="#AAA196"
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                value={password}
                onChangeText={setPassword}
              />

              <Pressable onPress={() => setShowPassword(!showPassword)}>
                <Text style={styles.showPassword}>
                  {showPassword ? "HIDE" : "SHOW"}
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Login Button */}
          <Pressable
            style={[styles.loginButton, responsive.loginButton]}
            onPress={handleLogin}
          >
            <Text style={styles.loginButtonText}>Log in</Text>
            <Text style={styles.arrow}>→</Text>
          </Pressable>

          {/* Divider */}
          <View style={styles.dividerContainer}>
            <View style={styles.divider} />
            <Text style={styles.dividerText}>OR CONTINUE WITH</Text>
            <View style={styles.divider} />
          </View>

          {/* Social Login */}
          <View style={styles.socialContainer}>
            <Pressable style={[styles.socialButton, responsive.socialButton]}>
              <Text style={styles.socialButtonText}>Google</Text>
            </Pressable>

            <Pressable style={[styles.socialButton, responsive.socialButton]}>
              <Text style={styles.socialButtonText}>Apple</Text>
            </Pressable>
          </View>
        </View>

        {/* Footer */}
        <View style={[styles.footer, responsive.footer]}>
          <Pressable onPress={() => router.push("/signup")}>
            <Text style={styles.signupText}>
              Don't have an account?{" "}
              <Text style={styles.signupLink}>Create account</Text>
            </Text>
          </Pressable>

          <Text style={styles.privacy}>YOUR PHOTOS ARE PRIVATE AND SECURE</Text>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#F7F4EE",
    flex: 1,
  },

  keyboardView: {
    flex: 1,
  },

  content: {
    flexGrow: 1,
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    paddingHorizontal: "6%",
    paddingTop: 1,
    paddingBottom: 1,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  backButton: {
    fontSize: 26,
    color: "#292821",
  },

  brandContainer: {
    flexDirection: "row",
    alignItems: "center",
  },

  logo: {
    fontSize: 24,
    fontWeight: "700",
    color: "#24231F",
    letterSpacing: -1,
  },

  logoTag: {
    fontSize: 9,
    fontWeight: "700",
    color: "#FFFFFF",
    backgroundColor: "#A58D70",
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 4,
    marginLeft: 5,
  },

  headerSpacer: {
    width: 26,
  },

  headingContainer: {
    marginTop: 48,
    marginBottom: 32,
  },

  eyebrow: {
    fontSize: 10,
    letterSpacing: 2.5,
    color: "#9A8874",
    fontWeight: "600",
    marginBottom: 18,
  },

  heading: {
    fontSize: 43,
    lineHeight: 50,
    letterSpacing: -1.8,
    fontWeight: "700",
    color: "#24231F",
    flexShrink: 1,
  },

  headingItalic: {
    fontWeight: "400",
    fontStyle: "italic",
    color: "#9A8065",
  },

  description: {
    fontSize: 14,
    lineHeight: 22,
    color: "#777168",
    marginTop: 16,
  },

  form: {
    gap: 25,
  },

  inputGroup: {
    gap: 11,
  },

  label: {
    fontSize: 10,
    letterSpacing: 1.8,
    fontWeight: "600",
    color: "#817568",
  },

  input: {
    height: 55,
    borderWidth: 1,
    borderColor: "#DED7CC",
    borderRadius: 4,
    paddingHorizontal: 16,
    fontSize: 14,
    color: "#292821",
    backgroundColor: "#FBF9F5",
  },

  passwordLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },

  forgotPassword: {
    fontSize: 11,
    fontWeight: "600",
    color: "#9A8065",
    flexShrink: 1,
    textAlign: "right",
  },

  passwordContainer: {
    height: 55,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#DED7CC",
    borderRadius: 4,
    paddingHorizontal: 16,
    backgroundColor: "#FBF9F5",
  },

  passwordInput: {
    flex: 1,
    fontSize: 14,
    color: "#292821",
  },

  showPassword: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
    color: "#9A8065",
  },

  loginButton: {
    height: 57,
    backgroundColor: "#292821",
    borderRadius: 4,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    marginTop: 5,
  },

  loginButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },

  arrow: {
    position: "absolute",
    right: 20,
    color: "#FFFFFF",
    fontSize: 20,
  },

  dividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  divider: {
    flex: 1,
    height: 1,
    backgroundColor: "#DED7CC",
  },

  dividerText: {
    fontSize: 9,
    letterSpacing: 1.4,
    color: "#A69C8E",
  },

  socialContainer: {
    flexDirection: "row",
    gap: 12,
  },

  socialButton: {
    flex: 1,
    height: 50,
    borderWidth: 1,
    borderColor: "#DED7CC",
    borderRadius: 4,
    justifyContent: "center",
    alignItems: "center",
  },

  socialButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#292821",
  },

  footer: {
    marginTop: "auto",
    paddingTop: 32,
    alignItems: "center",
    gap: 28,
  },

  signupText: {
    fontSize: 12,
    color: "#777168",
  },

  signupLink: {
    fontWeight: "700",
    color: "#292821",
  },

  privacy: {
    fontSize: 9,
    letterSpacing: 1.4,
    color: "#A69C8E",
    textAlign: "center",
  },
});
