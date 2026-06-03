import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Alert,
  ActivityIndicator,
  ImageBackground,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useDispatch } from "react-redux";
import API from "../../api/axios";
import { setCredentials } from "../../redux/slices/authSlice";

const LoginScreen = ({ navigation }: any) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [secureText, setSecureText] = useState(true);
  const [focusedInput, setFocusedInput] = useState<"email" | "password" | null>(null);

  const dispatch = useDispatch();

  const handleLogin = async () => {
    try {
      if (!email || !password) {
        Alert.alert("Missing Information", "Please fill in all fields to continue.");
        return;
      }

      setLoading(true);
      Keyboard.dismiss();

      const response = await API.post("/users/login", {
        email,
        password,
      });

      await AsyncStorage.setItem("token", response.data.token);

      dispatch(
        setCredentials({
          user: response.data.user,
          token: response.data.token,
        })
      );
    } catch (error: any) {
      Alert.alert(
        "Authentication Failed",
        error.response?.data?.message || "An unexpected error occurred. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <ImageBackground
        source={{
          uri: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=1400",
        }}
        style={styles.background}
        resizeMode="cover"
      >
        <View style={styles.overlay} />
        <View style={styles.glowTop} />
        <View style={styles.glowBottom} />

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
        >
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <ScrollView
              contentContainerStyle={styles.scrollContainer}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              <SafeAreaView style={styles.container}>
                <View style={styles.topSection}>
                  <Text style={styles.brandKicker}>SHAREMYTRIP</Text>
                  <Text style={styles.logo}>Welcome back</Text>
                  <Text style={styles.subtitle}>
                    Sign in to continue your journey through calm, scenic, nature-filled routes.
                  </Text>
                </View>

                <View style={styles.card}>
                  <View style={styles.cardHeader}>
                    <Text style={styles.heading}>Continue your journey</Text>
                    <Text style={styles.smallText}>Secure access to your account</Text>
                  </View>

                  <View style={styles.inputContainer}>
                    <Text style={styles.label}>Email address</Text>
                    <TextInput
                      placeholder="name@example.com"
                      placeholderTextColor="rgba(255,255,255,0.28)"
                      style={[styles.input, focusedInput === "email" && styles.inputFocused]}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      value={email}
                      onChangeText={setEmail}
                      onFocus={() => setFocusedInput("email")}
                      onBlur={() => setFocusedInput(null)}
                      returnKeyType="next"
                    />
                  </View>

                  <View style={styles.inputContainer}>
                    <View style={styles.passwordLabelRow}>
                      <Text style={styles.label}>Password</Text>
                      <Pressable onPress={() => {}}>
                        <Text style={styles.forgotText}>Forgot?</Text>
                      </Pressable>
                    </View>

                    <View style={styles.passwordWrapper}>
                      <TextInput
                        placeholder="Enter your password"
                        placeholderTextColor="rgba(255,255,255,0.28)"
                        style={[
                          styles.input,
                          styles.passwordInput,
                          focusedInput === "password" && styles.inputFocused,
                        ]}
                        secureTextEntry={secureText}
                        autoCapitalize="none"
                        autoCorrect={false}
                        value={password}
                        onChangeText={setPassword}
                        onFocus={() => setFocusedInput("password")}
                        onBlur={() => setFocusedInput(null)}
                        returnKeyType="done"
                        onSubmitEditing={handleLogin}
                      />
                      <TouchableOpacity
                        style={styles.eyeButton}
                        onPress={() => setSecureText((prev) => !prev)}
                        activeOpacity={0.7}
                      >
                        <Text style={styles.eyeText}>{secureText ? "SHOW" : "HIDE"}</Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  <TouchableOpacity
                    style={[styles.loginButton, loading && styles.loginButtonDisabled]}
                    onPress={handleLogin}
                    activeOpacity={0.9}
                    disabled={loading}
                  >
                    {loading ? (
                      <ActivityIndicator color="#0A0D14" size="small" />
                    ) : (
                      <Text style={styles.loginButtonText}>Continue</Text>
                    )}
                  </TouchableOpacity>

                  <View style={styles.bottomContainer}>
                    <Text style={styles.bottomText}>New to ShareMyTrip?</Text>
                    <TouchableOpacity onPress={() => navigation.navigate("Register")}>
                      <Text style={styles.signUpText}> Create account</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </SafeAreaView>
            </ScrollView>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
      </ImageBackground>
    </>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  background: {
    flex: 1,
    backgroundColor: "#08140F",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(3, 18, 10, 0.58)",
  },
  glowTop: {
    position: "absolute",
    top: -70,
    left: -40,
    width: 220,
    height: 220,
    borderRadius: 220,
    backgroundColor: "rgba(120, 170, 120, 0.18)",
  },
  glowBottom: {
    position: "absolute",
    bottom: -70,
    right: -50,
    width: 240,
    height: 240,
    borderRadius: 240,
    backgroundColor: "rgba(180, 220, 160, 0.10)",
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
    paddingVertical: 24,
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
  },
  topSection: {
    marginBottom: 22,
    marginTop: Platform.OS === "android" ? 36 : 10,
  },
  brandKicker: {
    color: "#D4E3D7",
    fontSize: 11,
    letterSpacing: 2.6,
    fontWeight: "700",
    marginBottom: 10,
  },
  logo: {
    color: "#FFFFFF",
    fontSize: 34,
    fontWeight: "800",
    letterSpacing: -0.8,
  },
  subtitle: {
    color: "#D4E3D7",
    fontSize: 15,
    marginTop: 10,
    lineHeight: 22,
    maxWidth: "95%",
  },
  card: {
    backgroundColor: "rgba(17, 34, 25, 0.58)",
    borderRadius: 28,
    padding: 24,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.28,
    shadowRadius: 28,
    elevation: 10,
  },
  cardHeader: {
    marginBottom: 22,
  },
  heading: {
    color: "#F7FAF4",
    fontSize: 22,
    fontWeight: "700",
    letterSpacing: -0.4,
  },
  smallText: {
    color: "#B3C7B8",
    marginTop: 6,
    fontSize: 13,
  },
  inputContainer: {
    marginBottom: 18,
  },
  passwordLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  label: {
    color: "#C6D7CA",
    marginBottom: 8,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.4,
    textTransform: "uppercase",
  },
  passwordWrapper: {
    position: "relative",
    justifyContent: "center",
  },
  input: {
    backgroundColor: "rgba(10, 24, 16, 0.55)",
    borderRadius: 16,
    height: 56,
    paddingHorizontal: 16,
    color: "#FFFFFF",
    fontSize: 15,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  passwordInput: {
    paddingRight: 68,
  },
  inputFocused: {
    borderColor: "rgba(180, 230, 190, 0.45)",
    backgroundColor: "rgba(10, 24, 16, 0.82)",
  },
  eyeButton: {
    position: "absolute",
    right: 16,
    height: "100%",
    justifyContent: "center",
  },
  eyeText: {
    color: "#D4E3D7",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
  },
  loginButton: {
    height: 56,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
    backgroundColor: "#B7D7A8",
    shadowColor: "#FFFFFF",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 4,
  },
  loginButtonDisabled: {
    opacity: 0.72,
  },
  loginButtonText: {
    color: "#07140D",
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: -0.2,
  },
  forgotText: {
    color: "#D4E3D7",
    fontSize: 12,
    fontWeight: "600",
  },
  bottomContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 24,
    flexWrap: "wrap",
  },
  bottomText: {
    color: "#B3C7B8",
    fontSize: 13,
  },
  signUpText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
});