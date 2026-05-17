import React, { useState } from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
  Alert,
} from "react-native";

import * as ImagePicker from "expo-image-picker";

const CreateTripScreen = () => {
  const [image, setImage] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [distance, setDistance] = useState("");
  const [description, setDescription] = useState("");

  const pickImage = async () => {
    const permission =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        "Permission Required",
        "Please allow gallery access"
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
  mediaTypes: ["images"],
  allowsEditing: true,
  aspect: [16, 9],
  quality: 1,
});

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const handlePostTrip = () => {
    console.log({
      title,
      from,
      to,
      distance,
      description,
      image,
    });

    Alert.alert("Success", "Trip Posted");
  };

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.header}>Create Trip</Text>

      <TouchableOpacity
        style={styles.imagePicker}
        onPress={pickImage}
      >
        {image ? (
          <Image
            source={{ uri: image }}
            style={styles.image}
          />
        ) : (
          <Text style={styles.imageText}>
            Upload Trip Image
          </Text>
        )}
      </TouchableOpacity>

      <TextInput
        placeholder="Trip Title"
        placeholderTextColor="#94A3B8"
        style={styles.input}
        value={title}
        onChangeText={setTitle}
      />

      <TextInput
        placeholder="From"
        placeholderTextColor="#94A3B8"
        style={styles.input}
        value={from}
        onChangeText={setFrom}
      />

      <TextInput
        placeholder="Destination"
        placeholderTextColor="#94A3B8"
        style={styles.input}
        value={to}
        onChangeText={setTo}
      />

      <TextInput
        placeholder="Distance (KM)"
        placeholderTextColor="#94A3B8"
        style={styles.input}
        keyboardType="numeric"
        value={distance}
        onChangeText={setDistance}
      />

      <TextInput
        placeholder="Trip Description"
        placeholderTextColor="#94A3B8"
        style={[styles.input, styles.textArea]}
        multiline
        numberOfLines={5}
        value={description}
        onChangeText={setDescription}
      />

      <TouchableOpacity
        style={styles.postButton}
        onPress={handlePostTrip}
      >
        <Text style={styles.postButtonText}>
          Post Trip
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

export default CreateTripScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0F172A",
    padding: 16,
  },

  header: {
    color: "#fff",
    fontSize: 30,
    fontWeight: "bold",
    marginBottom: 20,
    marginTop: 10,
  },

  imagePicker: {
    height: 220,
    backgroundColor: "#1E293B",
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    marginBottom: 20,
  },

  image: {
    width: "100%",
    height: "100%",
  },

  imageText: {
    color: "#94A3B8",
    fontSize: 18,
  },

  input: {
    backgroundColor: "#1E293B",
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 16,
    color: "#fff",
    marginBottom: 16,
    fontSize: 16,
  },

  textArea: {
    height: 130,
    textAlignVertical: "top",
  },

  postButton: {
    backgroundColor: "#3B82F6",
    height: 58,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 40,
  },

  postButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
});