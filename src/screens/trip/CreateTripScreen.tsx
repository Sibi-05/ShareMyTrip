// src/screens/trips/CreateTripScreen.tsx

import React, { useState } from "react";
import { Platform } from "react-native";
import * as ImageManipulator from "expo-image-manipulator";

import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  StatusBar,
  ActivityIndicator,
} from "react-native";

import * as ImagePicker from "expo-image-picker";
import { Video, ResizeMode } from "expo-av";
import { Ionicons } from "@expo/vector-icons";

import AsyncStorage from "@react-native-async-storage/async-storage";
import API from "../../api/axios";

const CreateTripScreen = ({ navigation }: any) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [media, setMedia] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const pickMedia = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert("Permission required", "Please allow access to your media library to share moments.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      allowsMultipleSelection: true,
      quality: 1,
    });

    if (!result.canceled) {
      setMedia((prev) => [...prev, ...(result.assets || [])]);
    }
  };

  const removeMediaItem = (indexToRemove: number) => {
    setMedia((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleCreateTrip = async () => {
    try {
      if (!title || !from || !to) {
        Alert.alert("Required Fields Missing", "Please provide a Title, Origin, and Destination.");
        return;
      }

      setLoading(true);
      const token = await AsyncStorage.getItem("token");
      const formData = new FormData();

      formData.append("title", title);
      formData.append("description", description);
      formData.append("from", from);
      formData.append("to", to);

      for (let i = 0; i < media.length; i++) {
        let item = media[i];
        let uri = item.uri;

        if (!item.mimeType?.startsWith("video")) {
          const compressed = await ImageManipulator.manipulateAsync(
            item.uri,
            [],
            {
              compress: 0.6,
              format: ImageManipulator.SaveFormat.JPEG,
            },
          );
          uri = compressed.uri;
        }

        formData.append("media", {
          uri: Platform.OS === "ios" ? uri.replace("file://", "") : uri,
          name: item.fileName || `media-${Date.now()}-${i}.jpg`,
          type: item.mimeType || "image/jpeg",
        } as any);
      }

      await API.post("/trips/create", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      Alert.alert("Success", "Your journey has been shared!", [
        { text: "Awesome", onPress: () => navigation?.goBack() }
      ]);

      setTitle("");
      setDescription("");
      setFrom("");
      setTo("");
      setMedia([]);
    } catch (error: any) {
      console.error("UPLOAD ERROR:", error?.response?.data || error);
      Alert.alert("Upload Failed", "Something went wrong while posting your trip.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.mainWrapper}>
      <StatusBar barStyle="light-content" />
      
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* HEADER */}
        <View style={styles.headerBlock}>
          <Text style={styles.headerTitle}>Share Journey</Text>
          <Text style={styles.headerSubtitle}>Document your adventures for the world 🌍</Text>
        </View>

        {/* MEDIA PICKER DROPZONE */}
        <Text style={styles.inputLabel}>Media Assets</Text>
        <TouchableOpacity style={styles.dropZoneContainer} onPress={pickMedia} activeOpacity={0.8}>
          <Ionicons name="cloud-upload-outline" size={32} color="#3B82F6" />
          <Text style={styles.dropZoneText}>Select Photos or Videos</Text>
          <Text style={styles.dropZoneSubText}>Supports high-fidelity files up to 4K</Text>
          {media.length > 0 && (
            <View style={styles.badgeContainer}>
              <Text style={styles.badgeText}>{media.length} Selected</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* HORIZONTAL STREAM PREVIEW ROW */}
        {media.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.previewContainer}
            contentContainerStyle={{ paddingRight: 20 }}
          >
            {media.map((item, index) => (
              <View key={index} style={styles.previewBox}>
                {item?.mimeType?.startsWith("video") ? (
                  <Video
                    source={{ uri: item.uri }}
                    style={styles.previewMedia}
                    resizeMode={ResizeMode.COVER}
                    shouldPlay={false}
                    isMuted={true}
                  />
                ) : (
                  <Image source={{ uri: item.uri }} style={styles.previewMedia} />
                )}
                <TouchableOpacity 
                  style={styles.removeMediaBtn} 
                  onPress={() => removeMediaItem(index)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="close-circle" size={22} color="#EF4444" />
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
        )}

        {/* FORM INPUT FIELDS */}
        <View style={styles.formContainer}>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Trip Title</Text>
            <TextInput
              placeholder="e.g., Summer in Santorini"
              placeholderTextColor="#64748B"
              style={styles.inputField}
              value={title}
              onChangeText={setTitle}
            />
          </View>

          <View style={styles.rowLayout}>
            <View style={[styles.inputGroup, { flex: 1, marginRight: 12 }]}>
              <Text style={styles.inputLabel}>Origin</Text>
              <TextInput
                placeholder="From (e.g., Athens)"
                placeholderTextColor="#64748B"
                style={styles.inputField}
                value={from}
                onChangeText={setFrom}
              />
            </View>

            <View style={[styles.inputGroup, { flex: 1 }]}>
              <Text style={styles.inputLabel}>Destination</Text>
              <TextInput
                placeholder="To (e.g., Oia)"
                placeholderTextColor="#64748B"
                style={styles.inputField}
                value={to}
                onChangeText={setTo}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Description / Itinerary</Text>
            <TextInput
              placeholder="Share details, restaurant spots, or travel budget recommendations..."
              placeholderTextColor="#64748B"
              style={[styles.inputField, styles.textAreaField]}
              multiline
              numberOfLines={4}
              value={description}
              onChangeText={setDescription}
            />
          </View>
        </View>

        {/* ACTION SUBMIT BUTTON */}
        <TouchableOpacity
          style={[styles.submitButton, loading && styles.submitButtonDisabled]}
          onPress={handleCreateTrip}
          disabled={loading}
          activeOpacity={0.9}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <>
              <Text style={styles.submitButtonText}>Publish Post</Text>
              <Ionicons name="paper-plane" size={18} color="#fff" style={{ marginLeft: 8 }} />
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

export default CreateTripScreen;

const styles = StyleSheet.create({
  mainWrapper: {
    flex: 1,
    backgroundColor: "#0A0E17",
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  headerBlock: {
    paddingTop: 60,
    marginBottom: 24,
  },
  headerTitle: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    color: "#64748B",
    fontSize: 14,
    marginTop: 4,
    lineHeight: 20,
  },
  formContainer: {
    marginTop: 8,
  },
  inputGroup: {
    marginBottom: 18,
  },
  inputLabel: {
    color: "#94A3B8",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  inputField: {
    backgroundColor: "#111827",
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: "#fff",
    fontSize: 15,
    borderWidth: 1,
    borderColor: "#1F2937",
  },
  rowLayout: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  textAreaField: {
    height: 110,
    textAlignVertical: "top",
    lineHeight: 22,
  },
  dropZoneContainer: {
    backgroundColor: "#111827",
    borderRadius: 16,
    paddingVertical: 28,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "#2563EB",
    borderStyle: "dashed",
    marginBottom: 20,
    position: "relative",
  },
  dropZoneText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
    marginTop: 10,
  },
  dropZoneSubText: {
    color: "#475569",
    fontSize: 12,
    marginTop: 4,
  },
  badgeContainer: {
    position: "absolute",
    top: 12,
    right: 12,
    backgroundColor: "#2563EB",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  badgeText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "700",
  },
  previewContainer: {
    marginBottom: 20,
    flexDirection: "row",
  },
  previewBox: {
    position: "relative",
    marginRight: 12,
  },
  previewMedia: {
    width: 110,
    height: 110,
    borderRadius: 14,
    backgroundColor: "#1F2937",
  },
  removeMediaBtn: {
    position: "absolute",
    top: -6,
    right: -6,
    backgroundColor: "#000",
    borderRadius: 100,
    zIndex: 10,
  },
  submitButton: {
    backgroundColor: "#2563EB",
    height: 54,
    borderRadius: 14,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 12,
    marginBottom: 45,
    shadowColor: "#2563EB",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 5,
  },
  submitButtonDisabled: {
    opacity: 0.6,
    shadowOpacity: 0,
    elevation: 0,
  },
  submitButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: -0.2,
  },
});