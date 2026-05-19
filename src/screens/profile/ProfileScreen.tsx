// src/screens/profile/ProfileScreen.tsx

import React, { useEffect, useRef, useState } from "react";

import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  FlatList,
  Dimensions,
  Modal,
  ScrollView,
  StatusBar,
  TextInput,
  Alert,
  ActivityIndicator,
} from "react-native";

import API from "../../api/axios";

import AsyncStorage from "@react-native-async-storage/async-storage";

import { useDispatch } from "react-redux";

import { logout } from "../../redux/slices/authSlice";

import { Video, ResizeMode } from "expo-av";

import { Ionicons } from "@expo/vector-icons";

import { LinearGradient } from "expo-linear-gradient";

const { width, height } = Dimensions.get("window");

const CARD_SIZE = width / 2 - 20;

const ProfileScreen = ({ navigation }: any) => {
  const dispatch = useDispatch();

  const [user, setUser] = useState<any>(null);

  const [selectedTrip, setSelectedTrip] = useState<any>(null);

  const [modalVisible, setModalVisible] = useState(false);

  const [activeIndex, setActiveIndex] = useState(0);

  const [commentText, setCommentText] = useState("");

  const [loadingLike, setLoadingLike] = useState(false);

  const [loadingComment, setLoadingComment] = useState(false);

  const [userId, setUserId] = useState("");

  const scrollRef = useRef<any>(null);

  // FETCH PROFILE

  const fetchProfile = async () => {
    try {
      const token = await AsyncStorage.getItem("token");

      const response = await API.get("/users/profile", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setUser(response.data);

      setUserId(response.data?._id);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // LOGOUT

  const handleLogout = async () => {
    await AsyncStorage.removeItem("token");

    dispatch(logout());
  };

  // LIKE

  const handleLike = async (tripId: string) => {
    try {
      setLoadingLike(true);

      const token = await AsyncStorage.getItem("token");

      const response = await API.put(
        `/trips/${tripId}/like`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const updatedTrip = response.data.trip;

      // UPDATE USER TRIPS

      setUser((prev: any) => ({
        ...prev,

        trips: prev.trips.map((trip: any) =>
          trip._id === tripId ? updatedTrip : trip,
        ),
      }));

      setSelectedTrip(updatedTrip);
    } catch (error) {
      console.log(error);
    } finally {
      setLoadingLike(false);
    }
  };

  // COMMENT

  const handleComment = async () => {
    if (!commentText.trim()) {
      return;
    }

    try {
      setLoadingComment(true);

      const token = await AsyncStorage.getItem("token");

      const response = await API.put(
        `/trips/${selectedTrip._id}/comment`,
        {
          text: commentText,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const updatedTrip = response.data.trip;

      setUser((prev: any) => ({
        ...prev,

        trips: prev.trips.map((trip: any) =>
          trip._id === updatedTrip._id ? updatedTrip : trip,
        ),
      }));

      setSelectedTrip(updatedTrip);

      setCommentText("");
    } catch (error) {
      console.log(error);
    } finally {
      setLoadingComment(false);
    }
  };

  const trips = user?.trips || [];

  // DELETE TRIP

const handleDeleteTrip = async (tripId: string) => {
  try {
    Alert.alert(
      "Delete Trip",
      "Are you sure you want to delete this trip?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },

        {
          text: "Delete",
          style: "destructive",

          onPress: async () => {
            try {
              const token = await AsyncStorage.getItem("token");

              await API.delete(`/trips/${tripId}`, {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              });

              // REMOVE FROM UI

              setUser((prev: any) => ({
                ...prev,

                trips: prev.trips.filter(
                  (trip: any) => trip._id !== tripId,
                ),
              }));

              setModalVisible(false);

              setSelectedTrip(null);
            } catch (error) {
              console.log(error);
            }
          },
        },
      ],
    );
  } catch (error) {
    console.log(error);
  }
};

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <FlatList
        data={trips}
        keyExtractor={(item) => item._id}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: 40,
        }}
        ListHeaderComponent={
          <>
            {/* COVER */}

            <View style={styles.coverContainer}>
              <Image
                source={{
                  uri: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee",
                }}
                style={styles.coverImage}
              />

              <LinearGradient
                colors={["transparent", "rgba(9,13,22,0.5)", "#090d16"]}
                style={styles.coverOverlay}
              />
            </View>

            {/* PROFILE */}

            <View style={styles.profileSection}>
              <Image
                source={{
                  uri: user?.profilePic || "https://sharemytrip-media.s3.ap-southeast-2.amazonaws.com/7eb4567657b2ff39de528ec948b79797.jpg",
                }}
                style={styles.profileImage}
              />

              <Text style={styles.name}>{user?.fullName}</Text>

              <Text style={styles.username}>@{user?.username}</Text>

              <Text style={styles.bio}>
                {user?.bio || "Travel • Explore • Share"}
              </Text>

              {/* STATS */}

              <View style={styles.statsContainer}>
                <View style={styles.statBox}>
                  <Text style={styles.statNumber}>{trips.length}</Text>

                  <Text style={styles.statLabel}>Trips</Text>
                </View>

                <View style={styles.divider} />

                <View style={styles.statBox}>
                  <Text style={styles.statNumber}>{user?.followers?.length || 0}</Text>

                  <Text style={styles.statLabel}>Followers</Text>
                </View>

                <View style={styles.divider} />

                <View style={styles.statBox}>
                  <Text style={styles.statNumber}>{user?.following?.length || 0}</Text>

                  <Text style={styles.statLabel}>Following</Text>
                </View>
              </View>

              {/* BUTTONS */}

              <View style={styles.buttonRow}>
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={() => navigation.navigate("EditProfile")}
                >
                  <Text style={styles.buttonText}>Edit Profile</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.logoutButton}
                  onPress={handleLogout}
                >
                  <Ionicons name="log-out-outline" size={20} color="#EF4444" />
                </TouchableOpacity>
              </View>

              <View style={styles.tripHeader}>
                <Text style={styles.tripTitle}>My Trips</Text>
              </View>
            </View>
          </>
        }
        renderItem={({ item }) => {
          const mediaItem = item.media?.[0];

          if (!mediaItem) return null;

          return (
            <TouchableOpacity
              activeOpacity={0.9}
              style={styles.card}
              onPress={() => {
                setSelectedTrip(item);

                setActiveIndex(0);

                setModalVisible(true);
              }}
            >
              {mediaItem.mediaType === "video" ? (
                <Video
                  source={{
                    uri: mediaItem.url,
                  }}
                  style={styles.tripImage}
                  resizeMode={ResizeMode.COVER}
                  shouldPlay={false}
                  isMuted
                />
              ) : (
                <Image
                  source={{
                    uri: mediaItem.url,
                  }}
                  style={styles.tripImage}
                />
              )}

              {/* MULTIPLE */}

              {item.media.length > 1 && (
                <View style={styles.countBadge}>
                  <Ionicons name="copy-outline" size={14} color="#fff" />

                  <Text style={styles.countText}>{item.media.length}</Text>
                </View>
              )}

              <LinearGradient
                colors={["transparent", "rgba(0,0,0,0.8)"]}
                style={styles.cardOverlay}
              >
                <Text style={styles.cardTitle}>{item.title}</Text>
              </LinearGradient>
            </TouchableOpacity>
          );
        }}
      />

      {/* MODAL */}

      <Modal visible={modalVisible} animationType="slide">
        <View style={styles.modalContainer}>
          {/* CLOSE */}

          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => setModalVisible(false)}
          >
            <Ionicons name="close" size={26} color="#fff" />
          </TouchableOpacity>

          {/* SLIDER */}

          <ScrollView
            ref={scrollRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={(e) => {
              const index = Math.round(e.nativeEvent.contentOffset.x / width);

              setActiveIndex(index);
            }}
            scrollEventThrottle={16}
          >
            {selectedTrip?.media?.map((mediaItem: any, index: number) => (
              <View key={index} style={styles.slide}>
                {mediaItem.mediaType === "video" ? (
                  <Video
                    source={{
                      uri: mediaItem.url,
                    }}
                    style={styles.fullMedia}
                    resizeMode={ResizeMode.CONTAIN}
                    useNativeControls
                  />
                ) : (
                  <Image
                    source={{
                      uri: mediaItem.url,
                    }}
                    style={styles.fullMedia}
                  />
                )}
              </View>
            ))}
          </ScrollView>

          {/* DOTS */}

          {selectedTrip?.media?.length > 1 && (
            <View style={styles.dotsContainer}>
              {selectedTrip?.media?.map((_: any, index: number) => (
                <View
                  key={index}
                  style={[
                    styles.dot,

                    activeIndex === index && styles.activeDot,
                  ]}
                />
              ))}
            </View>
          )}

          {/* INFO */}

          <ScrollView style={styles.modalInfo}>
            <Text style={styles.modalTitle}>{selectedTrip?.title}</Text>

            <View style={styles.locationRow}>
              <Ionicons name="location" size={18} color="#3B82F6" />

              <Text style={styles.location}>
                {selectedTrip?.from}
                {" → "}
                {selectedTrip?.to}
              </Text>
            </View>

            <Text style={styles.description}>{selectedTrip?.description}</Text>

            {/* ACTIONS */}

            <View style={styles.actionsRow}>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => handleLike(selectedTrip._id)}
              >
                {loadingLike ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Ionicons
                    name={
                      selectedTrip?.likes?.includes(userId)
                        ? "heart"
                        : "heart-outline"
                    }
                    size={24}
                    color={
                      selectedTrip?.likes?.includes(userId) ? "#EF4444" : "#fff"
                    }
                  />
                )}

                <Text style={styles.actionText}>
                  {selectedTrip?.likes?.length || 0}
                </Text>
              </TouchableOpacity>

              <View style={styles.actionButton}>
                <Ionicons name="chatbubble-outline" size={22} color="#fff" />

                <Text style={styles.actionText}>
                  {selectedTrip?.comments?.length || 0}
                </Text>
              </View>
              <TouchableOpacity
  style={styles.actionButton}
  onPress={() => handleDeleteTrip(selectedTrip._id)}
>
  <Ionicons
    name="trash-outline"
    size={22}
    color="#EF4444"
  />

  <Text
    style={[
      styles.actionText,
      { color: "#EF4444" },
    ]}
  >
    Delete
  </Text>
</TouchableOpacity>
            </View>

            {/* COMMENT INPUT */}

            <View style={styles.commentInputRow}>
              <TextInput
                style={styles.commentInput}
                placeholder="Write comment..."
                placeholderTextColor="#64748B"
                value={commentText}
                onChangeText={setCommentText}
              />

              <TouchableOpacity
                style={styles.sendButton}
                onPress={handleComment}
              >
                {loadingComment ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Ionicons name="send" size={18} color="#fff" />
                )}
              </TouchableOpacity>
            </View>

            {/* COMMENTS */}

            <View style={styles.commentsContainer}>
              <Text style={styles.commentTitle}>Comments</Text>

              {selectedTrip?.comments?.length > 0 ? (
                selectedTrip.comments.map((comment: any, index: number) => (
                  <View key={index} style={styles.commentBox}>
                    <Text style={styles.commentUser}>
                      @{comment.user?.username}
                    </Text>

                    <Text style={styles.commentText}>{comment.text}</Text>
                  </View>
                ))
              ) : (
                <Text style={styles.noComments}>No comments yet</Text>
              )}
            </View>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
};

export default ProfileScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#090d16",
  },

  columnWrapper: {
    justifyContent: "space-between",
    paddingHorizontal: 12,
  },

  coverContainer: {
    width: "100%",
    height: 230,
  },

  coverImage: {
    width: "100%",
    height: "100%",
  },

  coverOverlay: {
    position: "absolute",
    width: "100%",
    height: "100%",
  },

  profileSection: {
    alignItems: "center",
    marginTop: -65,
    paddingHorizontal: 16,
  },

  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: "#090d16",
  },

  name: {
    color: "#fff",
    fontSize: 26,
    fontWeight: "700",
    marginTop: 12,
  },

  username: {
    color: "#64748B",
    fontSize: 15,
    marginTop: 4,
  },

  bio: {
    color: "#94A3B8",
    fontSize: 14,
    textAlign: "center",
    marginTop: 12,
    lineHeight: 22,
  },

  statsContainer: {
    flexDirection: "row",
    width: "100%",
    backgroundColor: "#111726",
    borderRadius: 18,
    marginTop: 24,
    paddingVertical: 16,
    alignItems: "center",
  },

  statBox: {
    flex: 1,
    alignItems: "center",
  },

  statNumber: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
  },

  statLabel: {
    color: "#64748B",
    fontSize: 12,
    marginTop: 4,
  },

  divider: {
    width: 1,
    height: 24,
    backgroundColor: "#1E293B",
  },

  buttonRow: {
    flexDirection: "row",
    width: "100%",
    marginTop: 18,
  },

  editButton: {
    flex: 1,
    backgroundColor: "#2563EB",
    height: 48,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },

  logoutButton: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "#151B28",
    justifyContent: "center",
    alignItems: "center",
  },

  buttonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },

  tripHeader: {
    width: "100%",
    marginTop: 32,
    marginBottom: 14,
  },

  tripTitle: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "700",
  },

  card: {
    width: CARD_SIZE,
    height: CARD_SIZE + 40,
    borderRadius: 22,
    overflow: "hidden",
    marginBottom: 14,
    backgroundColor: "#111726",
  },

  tripImage: {
    width: "100%",
    height: "100%",
  },

  cardOverlay: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    padding: 12,
  },

  cardTitle: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },

  countBadge: {
    position: "absolute",
    top: 10,
    left: 10,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },

  countText: {
    color: "#fff",
    marginLeft: 4,
  },

  modalContainer: {
    flex: 1,
    backgroundColor: "#000",
  },

  closeButton: {
    position: "absolute",
    top: 50,
    right: 20,
    zIndex: 100,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(255,255,255,0.15)",
    justifyContent: "center",
    alignItems: "center",
  },

  slide: {
    width,
    justifyContent: "center",
    alignItems: "center",
  },

  fullMedia: {
    width,
    height: height * 0.45,
  },

  dotsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 14,
  },

  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#475569",
    marginHorizontal: 4,
  },

  activeDot: {
    backgroundColor: "#fff",
    width: 20,
  },

  modalInfo: {
    flex: 1,
    padding: 22,
  },

  modalTitle: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "700",
  },

  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
  },

  location: {
    color: "#3B82F6",
    marginLeft: 6,
  },

  description: {
    color: "#CBD5E1",
    marginTop: 16,
    lineHeight: 24,
  },

  actionsRow: {
    flexDirection: "row",
    marginTop: 22,
  },

  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 24,
  },

  actionText: {
    color: "#fff",
    marginLeft: 6,
    fontWeight: "600",
  },

  commentInputRow: {
    flexDirection: "row",
    marginTop: 22,
    alignItems: "center",
  },

  commentInput: {
    flex: 1,
    backgroundColor: "#111827",
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: "#fff",
    marginRight: 10,
  },

  sendButton: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "#2563EB",
    justifyContent: "center",
    alignItems: "center",
  },

  commentsContainer: {
    marginTop: 24,
    paddingBottom: 80,
  },

  commentTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 14,
  },

  commentBox: {
    backgroundColor: "#111827",
    padding: 14,
    borderRadius: 14,
    marginBottom: 12,
  },

  commentUser: {
    color: "#3B82F6",
    fontWeight: "700",
    marginBottom: 6,
  },

  commentText: {
    color: "#E2E8F0",
    lineHeight: 22,
  },

  noComments: {
    color: "#94A3B8",
  },
});
