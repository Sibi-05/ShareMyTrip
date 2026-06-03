import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Alert,
  ScrollView,
  ActivityIndicator,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import API from "../../api/axios";

const RegisterScreen = ({ navigation }: any) => {
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [focusedInput, setFocusedInput] = useState<
    "fullName" | "username" | "email" | "password" | null
  >(null);

  const handleRegister = async () => {
    try {
      if (!fullName || !username || !email || !password) {
        Alert.alert("Error", "Please fill all fields");
        return;
      }

      setLoading(true);
      Keyboard.dismiss();

      const response = await API.post("/users/register", {
        fullName,
        username,
        email,
        password,
      });

      Alert.alert("Success", "Account Created");
      console.log(response.data);
      navigation.navigate("Login");
    } catch (error: any) {
      Alert.alert(
        "Register Failed",
        error.response?.data?.message || "Something went wrong"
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
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.scrollContainer}
            >
              <SafeAreaView style={styles.container}>
                <View style={styles.topSection}>
                  <Text style={styles.brandKicker}>SHAREMYTRIP</Text>
                  <Text style={styles.logo}>Create account</Text>
                  <Text style={styles.subtitle}>
                    Join a calmer travel community built around scenic routes,
                    shared rides, and memorable journeys.
                  </Text>
                </View>

                <View style={styles.card}>
                  <View style={styles.cardHeader}>
                    <Text style={styles.heading}>Start your journey</Text>
                    <Text style={styles.smallText}>Join the travel community today</Text>
                  </View>

                  <View style={styles.inputContainer}>
                    <Text style={styles.label}>Full name</Text>
                    <TextInput
                      placeholder="Enter your full name"
                      placeholderTextColor="rgba(255,255,255,0.28)"
                      style={[
                        styles.input,
                        focusedInput === "fullName" && styles.inputFocused,
                      ]}
                      value={fullName}
                      onChangeText={setFullName}
                      onFocus={() => setFocusedInput("fullName")}
                      onBlur={() => setFocusedInput(null)}
                      returnKeyType="next"
                    />
                  </View>

                  <View style={styles.inputContainer}>
                    <Text style={styles.label}>Username</Text>
                    <TextInput
                      placeholder="Choose a username"
                      placeholderTextColor="rgba(255,255,255,0.28)"
                      style={[
                        styles.input,
                        focusedInput === "username" && styles.inputFocused,
                      ]}
                      autoCapitalize="none"
                      autoCorrect={false}
                      value={username}
                      onChangeText={setUsername}
                      onFocus={() => setFocusedInput("username")}
                      onBlur={() => setFocusedInput(null)}
                      returnKeyType="next"
                    />
                  </View>

                  <View style={styles.inputContainer}>
                    <Text style={styles.label}>Email address</Text>
                    <TextInput
                      placeholder="Enter your email"
                      placeholderTextColor="rgba(255,255,255,0.28)"
                      style={[
                        styles.input,
                        focusedInput === "email" && styles.inputFocused,
                      ]}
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
                    <Text style={styles.label}>Password</Text>
                    <TextInput
                      placeholder="Create a password"
                      placeholderTextColor="rgba(255,255,255,0.28)"
                      style={[
                        styles.input,
                        focusedInput === "password" && styles.inputFocused,
                      ]}
                      secureTextEntry
                      autoCapitalize="none"
                      autoCorrect={false}
                      value={password}
                      onChangeText={setPassword}
                      onFocus={() => setFocusedInput("password")}
                      onBlur={() => setFocusedInput(null)}
                      returnKeyType="done"
                      onSubmitEditing={handleRegister}
                    />
                  </View>

                  <TouchableOpacity
                    style={[styles.registerButton, loading && styles.registerButtonDisabled]}
                    onPress={handleRegister}
                    activeOpacity={0.9}
                    disabled={loading}
                  >
                    {loading ? (
                      <ActivityIndicator color="#07140D" />
                    ) : (
                      <Text style={styles.registerButtonText}>Create account</Text>
                    )}
                  </TouchableOpacity>

                  <View style={styles.bottomContainer}>
                    <Text style={styles.bottomText}>Already have an account?</Text>
                    <TouchableOpacity onPress={() => navigation.navigate("Login")}>
                      <Text style={styles.loginText}> Login</Text>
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

export default RegisterScreen;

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
  label: {
    color: "#C6D7CA",
    marginBottom: 8,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.4,
    textTransform: "uppercase",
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
  inputFocused: {
    borderColor: "rgba(180, 230, 190, 0.45)",
    backgroundColor: "rgba(10, 24, 16, 0.82)",
  },
  registerButton: {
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
  registerButtonDisabled: {
    opacity: 0.72,
  },
  registerButtonText: {
    color: "#07140D",
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: -0.2,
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
  loginText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
});