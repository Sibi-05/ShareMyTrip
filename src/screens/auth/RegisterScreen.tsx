// src/screens/auth/RegisterScreen.tsx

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
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import API from "../../api/axios";

const RegisterScreen = ({ navigation }: any) => {
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleRegister = async () => {
  try {
    if (
      !fullName ||
      !username ||
      !email ||
      !password
    ) {
      Alert.alert(
        "Error",
        "Please fill all fields"
      );

      return;
    }

    const response = await API.post(
      "/users/register",
      {
        fullName,
        username,
        email,
        password,
      }
    );

    Alert.alert(
      "Success",
      "Account Created"
    );

    console.log(response.data);

    navigation.navigate("Login");

  } catch (error: any) {
    Alert.alert(
      "Register Failed",
      error.response?.data?.message ||
      "Something went wrong"
    );
  }
};

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topSection}>
          <Text style={styles.logo}>ShareMyTrip</Text>
          <Text style={styles.subtitle}>
            Create your travel profile
          </Text>
        </View>

        <View style={styles.formContainer}>
          <Text style={styles.heading}>Register</Text>

          <TextInput
            placeholder="Full Name"
            placeholderTextColor="#999"
            style={styles.input}
            value={fullName}
            onChangeText={setFullName}
          />

          <TextInput
            placeholder="Username"
            placeholderTextColor="#999"
            style={styles.input}
            autoCapitalize="none"
            value={username}
            onChangeText={setUsername}
          />

          <TextInput
            placeholder="Email"
            placeholderTextColor="#999"
            style={styles.input}
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />

          <TextInput
            placeholder="Password"
            placeholderTextColor="#999"
            style={styles.input}
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          <TouchableOpacity
            style={styles.button}
            onPress={handleRegister}
          >
            <Text style={styles.buttonText}>
              Create Account
            </Text>
          </TouchableOpacity>

          <View style={styles.bottomContainer}>
            <Text style={styles.bottomText}>
              Already have an account?
            </Text>

            <TouchableOpacity
              onPress={() => navigation.navigate("Login")}
            >
              <Text style={styles.linkText}> Login</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default RegisterScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0F172A",
    paddingHorizontal: 24,
  },

  topSection: {
    marginTop: 60,
    marginBottom: 40,
  },

  logo: {
    color: "#fff",
    fontSize: 38,
    fontWeight: "bold",
  },

  subtitle: {
    color: "#94A3B8",
    marginTop: 10,
    fontSize: 16,
  },

  formContainer: {
    marginBottom: 40,
  },

  heading: {
    color: "#fff",
    fontSize: 30,
    fontWeight: "600",
    marginBottom: 30,
  },

  input: {
    backgroundColor: "#1E293B",
    height: 58,
    borderRadius: 14,
    paddingHorizontal: 18,
    color: "#fff",
    marginBottom: 18,
    fontSize: 16,
  },

  button: {
    backgroundColor: "#3B82F6",
    height: 58,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
  },

  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },

  bottomContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 30,
  },

  bottomText: {
    color: "#CBD5E1",
    fontSize: 15,
  },

  linkText: {
    color: "#3B82F6",
    fontWeight: "600",
    fontSize: 15,
  },
});