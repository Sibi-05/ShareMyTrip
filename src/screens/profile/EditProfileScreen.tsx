// src/screens/profile/EditProfileScreen.tsx

import React, {
  useEffect,
  useState,
} from "react";

import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
  Dimensions,
  ActivityIndicator,
} from "react-native";

const { width } = Dimensions.get("window");

import * as ImagePicker
from "expo-image-picker";

import AsyncStorage
from "@react-native-async-storage/async-storage";

import API
from "../../api/axios";

import { Ionicons }
from "@expo/vector-icons";

const EditProfileScreen = ({
  navigation,
}: any) => {

  const [loading, setLoading] =
    useState(false);

  const [image, setImage] =
    useState(
      "https://sharemytrip-media.s3.ap-southeast-2.amazonaws.com/7eb4567657b2ff39de528ec948b79797.jpg"
    );

  const [fullName, setFullName] =
    useState("");

  const [username, setUsername] =
    useState("");

  const [bio, setBio] =
    useState("");

  // FETCH PROFILE

  const fetchProfile =
    async () => {

    try {

      const token =
        await AsyncStorage.getItem(
          "token"
        );

      const response =
        await API.get(
          "/users/profile",
          {
            headers: {
              Authorization:
                `Bearer ${token}`,
            },
          }
        );

      const user =
        response.data;

      setFullName(
        user.fullName || ""
      );

      setUsername(
        user.username || ""
      );

      setBio(
        user.bio || ""
      );

      setImage(
        user.profilePic ||
          "https://sharemytrip-media.s3.ap-southeast-2.amazonaws.com/7eb4567657b2ff39de528ec948b79797.jpg"
      );

    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // PICK IMAGE

  const pickImage =
    async () => {

    const permission =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {

      Alert.alert(
        "Permission Required"
      );

      return;
    }

    const result =
      await ImagePicker.launchImageLibraryAsync(
        {
          mediaTypes:
            ImagePicker.MediaTypeOptions.Images,

          allowsEditing: true,

          aspect: [1, 1],

          quality: 0.7,
        }
      );

    if (!result.canceled) {

      setImage(
        result.assets[0].uri
      );
    }
  };

  // SAVE PROFILE

  const handleSave = async () => {
  try {

    setLoading(true);

    const token = await AsyncStorage.getItem("token");

    const formData = new FormData();

    formData.append("fullName", fullName);

    formData.append("username", username);

    formData.append("bio", bio);

    // IMAGE

    if (image && !image.startsWith("http")) {

      formData.append(
        "profilePic",
        {
          uri: image,
          type: "image/jpeg",
          name: "profile.jpg",
        } as any
      );

    }

    const response = await API.put(
      "/users/update-profile",
      formData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      }
    );

    Alert.alert(
      "Success",
      "Profile updated successfully"
    );

    navigation.goBack();

  } catch (error: any) {

    console.log(error?.response?.data || error);

    Alert.alert(
      "Error",
      "Failed to update profile"
    );

  } finally {

    setLoading(false);

  }
};

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={
        false
      }
    >
      {/* HEADER */}

      <View style={styles.headerRow}>

        <TouchableOpacity
          onPress={() =>
            navigation.goBack()
          }
        >
          <Ionicons
            name="arrow-back"
            size={28}
            color="#fff"
          />
        </TouchableOpacity>

        <Text style={styles.header}>
          Edit Profile
        </Text>

        <View
          style={{ width: 28 }}
        />
      </View>

      {/* IMAGE */}

      <TouchableOpacity
        onPress={pickImage}
        style={
          styles.imageContainer
        }
        activeOpacity={0.8}
      >
        <Image
          source={{ uri: image }}
          style={
            styles.profileImage
          }
        />

        <View
          style={styles.cameraIcon}
        >
          <Ionicons
            name="camera"
            size={20}
            color="#fff"
          />
        </View>

        <Text
          style={
            styles.changePhoto
          }
        >
          Change Photo
        </Text>
      </TouchableOpacity>

      {/* FULL NAME */}

      <View style={styles.inputBox}>
        <Text
          style={styles.label}
        >
          Full Name
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Full Name"
          placeholderTextColor="#64748B"
          value={fullName}
          onChangeText={
            setFullName
          }
        />
      </View>

      {/* USERNAME */}

      <View style={styles.inputBox}>
        <Text
          style={styles.label}
        >
          Username
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Username"
          placeholderTextColor="#64748B"
          value={username}
          onChangeText={
            setUsername
          }
          autoCapitalize="none"
        />
      </View>

      {/* BIO */}

      <View style={styles.inputBox}>
        <Text
          style={styles.label}
        >
          Bio
        </Text>

        <TextInput
          style={[
            styles.input,
            styles.bioInput,
          ]}
          multiline
          value={bio}
          onChangeText={setBio}
          placeholder="Tell something about yourself..."
          placeholderTextColor="#64748B"
        />
      </View>

      {/* SAVE BUTTON */}

      <TouchableOpacity
        style={styles.saveButton}
        onPress={handleSave}
        activeOpacity={0.8}
        disabled={loading}
      >
        {loading ? (

          <ActivityIndicator
            color="#fff"
          />

        ) : (

          <>
            <Ionicons
              name="checkmark-circle"
              size={20}
              color="#fff"
            />

            <Text
              style={
                styles.saveText
              }
            >
              Save Changes
            </Text>
          </>

        )}
      </TouchableOpacity>
    </ScrollView>
  );
};

export default EditProfileScreen;

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor:
      "#090d16",
    paddingHorizontal: 20,
  },

  headerRow: {
    flexDirection: "row",
    justifyContent:
      "space-between",
    alignItems: "center",
    marginTop: 60,
    marginBottom: 30,
  },

  header: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "700",
  },

  imageContainer: {
    alignItems: "center",
    marginBottom: 35,
  },

  profileImage: {
    width: 130,
    height: 130,
    borderRadius: 65,
    borderWidth: 4,
    borderColor:
      "#1E293B",
  },

  cameraIcon: {
    position: "absolute",
    bottom: 28,
    right: width / 2 - 80,
    backgroundColor:
      "#2563EB",
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent:
      "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor:
      "#090d16",
  },

  changePhoto: {
    color: "#3B82F6",
    fontSize: 15,
    marginTop: 12,
    fontWeight: "600",
  },

  inputBox: {
    marginBottom: 18,
  },

  label: {
    color: "#CBD5E1",
    marginBottom: 10,
    fontSize: 14,
    fontWeight: "600",
  },

  input: {
    backgroundColor:
      "#111827",
    borderRadius: 18,
    paddingHorizontal: 18,
    paddingVertical: 16,
    color: "#fff",
    fontSize: 16,
    borderWidth: 1,
    borderColor:
      "#1E293B",
  },

  bioInput: {
    height: 120,
    textAlignVertical:
      "top",
  },

  saveButton: {
    backgroundColor:
      "#2563EB",
    height: 58,
    borderRadius: 18,
    justifyContent:
      "center",
    alignItems: "center",
    flexDirection: "row",
    marginTop: 20,
    marginBottom: 40,
  },

  saveText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "700",
    marginLeft: 8,
  },
});