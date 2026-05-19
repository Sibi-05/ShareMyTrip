// src/screens/auth/LoginScreen.tsx
import { SafeAreaView } from "react-native-safe-area-context";
import React, { useState } from "react";
import API from "../../api/axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useDispatch } from "react-redux";

import { setCredentials } from "../../redux/slices/authSlice";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Alert,
} from "react-native";

const LoginScreen = ({ navigation }: any) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const dispatch = useDispatch();

  const handleLogin = async () => {
    try {
      if (!email || !password) {
        Alert.alert("Error", "Please fill all fields");

        return;
      }

      const response = await API.post("/users/login", {
        email,
        password,
      });

      await AsyncStorage.setItem("token", response.data.token);

      Alert.alert("Success", "Login Successful");

      dispatch(
        setCredentials({
          user: response.data.user,
          token: response.data.token,
        }),
      );

      console.log(response.data);
    } catch (error: any) {
      Alert.alert(
        "Login Failed",
        error.response?.data?.message || "Something went wrong",
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.topSection}>
        <Text style={styles.logo}>ShareMyTrip</Text>
        <Text style={styles.subtitle}>
          Share your rides and travel memories
        </Text>
      </View>

      <View style={styles.formContainer}>
        <Text style={styles.heading}>Login</Text>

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

        <TouchableOpacity style={styles.button} onPress={handleLogin}>
          <Text style={styles.buttonText}>Login</Text>
        </TouchableOpacity>

        <View style={styles.bottomContainer}>
          <Text style={styles.bottomText}>Don't have an account?</Text>

          <TouchableOpacity onPress={() => navigation.navigate("Register")}>
            <Text style={styles.linkText}> Sign Up</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0F172A",
    paddingHorizontal: 24,
  },

  topSection: {
    flex: 1,
    justifyContent: "center",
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
    flex: 1.5,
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
