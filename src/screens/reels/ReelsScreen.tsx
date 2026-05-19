// src/screens/reels/ReelsScreen.tsx

import React, { useEffect, useState } from "react";

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  Dimensions,
  TextInput,
  StatusBar,
  ActivityIndicator,
  Modal,
  ScrollView,
} from "react-native";

import { Video, ResizeMode } from "expo-av";

import API from "../../api/axios";

import { Ionicons } from "@expo/vector-icons";

import { LinearGradient } from "expo-linear-gradient";

import AsyncStorage from "@react-native-async-storage/async-storage";

const { width, height } = Dimensions.get("window");

const ITEM_SIZE = (width - 4) / 3;

const ReelsScreen = ({ navigation }: any) => {
  const [trips, setTrips] = useState<any[]>([]);
  const [filteredTrips, setFilteredTrips] = useState<any[]>([]);

  const [search, setSearch] = useState("");

  const [selectedTrip, setSelectedTrip] = useState<any>(null);

  const [modalVisible, setModalVisible] = useState(false);

  const [activeIndex, setActiveIndex] = useState(0);

  const [loading, setLoading] = useState(true);

  const [commentText, setCommentText] = useState("");

  const [loadingLike, setLoadingLike] = useState(false);

  const [loadingComment, setLoadingComment] = useState(false);

  const [userId, setUserId] = useState("");

  // ================= FETCH USER =================

  const fetchUser = async () => {
    try {
      const token = await AsyncStorage.getItem("token");

      const res = await API.get("/users/profile", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setUserId(res.data._id);
    } catch (err) {
      console.log(err);
    }
  };

  // ================= FETCH TRIPS =================

  const fetchTrips = async () => {
    try {
      const res = await API.get("/trips");

      const allTrips = Array.isArray(res.data.trips)
        ? res.data.trips
        : [];

      setTrips(allTrips);

      setFilteredTrips(allTrips);
    } catch (err) {
      console.error("Error fetching trips:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrips();

    fetchUser();
  }, []);

  // ================= SEARCH =================

  useEffect(() => {
    let updatedList = trips;

    if (search.trim()) {
      const q = search.toLowerCase();

      updatedList = updatedList.filter(
        (t) =>
          t.title?.toLowerCase().includes(q) ||
          t.destination?.toLowerCase().includes(q) ||
          t.user?.username?.toLowerCase().includes(q),
      );
    }

    setFilteredTrips(updatedList);
  }, [search, trips]);

  // ================= LIKE =================

  const handleLike = async (tripId: string) => {
    try {
      setLoadingLike(true);

      const token = await AsyncStorage.getItem("token");

      const res = await API.put(
        `/trips/${tripId}/like`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const updated = res.data.trip;

      const updateListState = (prev: any[]) =>
        prev.map((t) =>
          t._id === tripId ? updated : t,
        );

      setTrips(updateListState);

      setFilteredTrips(updateListState);

      setSelectedTrip(updated);
    } catch (err) {
      console.error("Error liking trip:", err);
    } finally {
      setLoadingLike(false);
    }
  };

  // ================= COMMENT =================

  const handleComment = async () => {
    if (!commentText.trim()) return;

    try {
      setLoadingComment(true);

      const token = await AsyncStorage.getItem("token");

      const res = await API.put(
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

      const updated = res.data.trip;

      const updateListState = (prev: any[]) =>
        prev.map((t) =>
          t._id === updated._id ? updated : t,
        );

      setTrips(updateListState);

      setFilteredTrips(updateListState);

      setSelectedTrip(updated);

      setCommentText("");
    } catch (err) {
      console.error("Error adding comment:", err);
    } finally {
      setLoadingComment(false);
    }
  };

  // ================= NAVIGATION =================

  const handleProfileNavigation = (
    profileUserId: string,
  ) => {
    setModalVisible(false);

    setTimeout(() => {
    navigation.navigate("Home", {
      screen: "UserProfile",
      params: {
        userId,
      },
    });
  }, 300);
  };

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator
          color="#fff"
          size="large"
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* SEARCH BAR */}

      <View style={styles.searchHeaderContainer}>
        <View style={styles.searchBox}>
          <Ionicons
            name="search"
            size={16}
            color="#94A3B8"
          />

          <TextInput
            placeholder="Search"
            placeholderTextColor="#94A3B8"
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
            returnKeyType="search"
          />

          {search.length > 0 && (
            <TouchableOpacity
              onPress={() => setSearch("")}
            >
              <Ionicons
                name="close-circle"
                size={16}
                color="#94A3B8"
              />
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity
          style={styles.headerIconBtn}
        >
          <Ionicons
            name="scan-outline"
            size={22}
            color="#fff"
          />
        </TouchableOpacity>
      </View>

      {/* GRID */}

      <FlatList
        data={filteredTrips}
        numColumns={3}
        keyExtractor={(item) => item._id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={
          styles.gridContainer
        }
        initialNumToRender={12}
        maxToRenderPerBatch={12}
        windowSize={5}
        removeClippedSubviews
        renderItem={({ item }) => {
          const media = item.media?.[0];

          if (!media) return null;

          return (
            <TouchableOpacity
              activeOpacity={0.95}
              onPress={() => {
                setSelectedTrip(item);

                setModalVisible(true);

                setActiveIndex(0);
              }}
              style={[
                styles.card,
                {
                  height: ITEM_SIZE,
                },
              ]}
            >
              {media.mediaType === "video" ? (
                <View style={{ flex: 1 }}>
                  <Video
                    source={{
                      uri: media.url,
                    }}
                    style={
                      StyleSheet.absoluteFillObject
                    }
                    resizeMode={
                      ResizeMode.COVER
                    }
                    shouldPlay={false}
                    isMuted
                  />

                  <View
                    style={styles.videoBadge}
                  >
                    <Ionicons
                      name="play"
                      size={12}
                      color="#fff"
                    />
                  </View>
                </View>
              ) : (
                <Image
                  source={{
                    uri: media.url,
                  }}
                  style={styles.media}
                />
              )}

              <LinearGradient
                colors={[
                  "transparent",
                  "rgba(0,0,0,0.45)",
                ]}
                style={styles.overlay}
              >
                <View
                  style={styles.tileMetricRow}
                >
                  <Ionicons
                    name="heart"
                    size={11}
                    color="#fff"
                    style={{
                      marginRight: 3,
                    }}
                  />

                  <Text
                    style={
                      styles.tileMetricText
                    }
                  >
                    {item.likes?.length || 0}
                  </Text>
                </View>
              </LinearGradient>
            </TouchableOpacity>
          );
        }}
      />

      {/* MODAL */}

      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() =>
          setModalVisible(false)
        }
      >
        <View style={styles.modalContainer}>
          {/* HEADER */}

          <View style={styles.modalHeader}>
            <TouchableOpacity
              onPress={() =>
                setModalVisible(false)
              }
              style={styles.modalBackBtn}
            >
              <Ionicons
                name="chevron-back"
                size={26}
                color="#fff"
              />
            </TouchableOpacity>

            <Text
              style={styles.modalHeaderTitle}
            >
              Explore
            </Text>

            <View style={{ width: 40 }} />
          </View>

          {/* MEDIA */}

          <View
            style={{
              height: height * 0.55,
            }}
          >
            <ScrollView
              horizontal
              pagingEnabled
              decelerationRate="fast"
              snapToInterval={width}
              disableIntervalMomentum
              showsHorizontalScrollIndicator={
                false
              }
              onMomentumScrollEnd={(e) => {
                const i = Math.round(
                  e.nativeEvent.contentOffset.x /
                    width,
                );

                setActiveIndex(i);
              }}
            >
              {selectedTrip?.media?.map(
                (m: any, i: number) => (
                  <View
                    key={i}
                    style={styles.slide}
                  >
                    {m.mediaType ===
                    "video" ? (
                      modalVisible && (
                        <Video
                          source={{
                            uri: m.url,
                          }}
                          style={
                            styles.fullMedia
                          }
                          resizeMode={
                            ResizeMode.COVER
                          }
                          shouldPlay={
                            activeIndex === i
                          }
                          isLooping
                          useNativeControls
                        />
                      )
                    ) : (
                      <Image
                        source={{
                          uri: m.url,
                        }}
                        style={
                          styles.fullMedia
                        }
                      />
                    )}
                  </View>
                ),
              )}
            </ScrollView>
          </View>

          {/* DETAILS */}

          <ScrollView
            style={styles.infoBox}
            showsVerticalScrollIndicator={
              false
            }
          >
            <TouchableOpacity
              style={styles.userRow}
              activeOpacity={0.7}
              onPress={() =>
                handleProfileNavigation(
                  selectedTrip?.user?._id,
                )
              }
            >
              <Image
                source={{
                  uri:
                    selectedTrip?.user
                      ?.profilePic ||
                    "https://i.pinimg.com/736x/7e/b4/56/7eb4567657b2ff39de528ec948b79797.jpg",
                }}
                style={styles.modalAvatar}
              />

              <Text style={styles.username}>
                @
                {selectedTrip?.user
                  ?.username || "traveler"}
              </Text>
            </TouchableOpacity>

            <Text style={styles.modalTitle}>
              {selectedTrip?.title}
            </Text>

            <Text style={styles.desc}>
              {selectedTrip?.description}
            </Text>

            {/* ACTIONS */}

            <View style={styles.actions}>
              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() =>
                  handleLike(
                    selectedTrip._id,
                  )
                }
              >
                {loadingLike ? (
                  <ActivityIndicator
                    color="#fff"
                    size="small"
                  />
                ) : (
                  <Ionicons
                    name={
                      selectedTrip?.likes?.includes(
                        userId,
                      )
                        ? "heart"
                        : "heart-outline"
                    }
                    size={24}
                    color={
                      selectedTrip?.likes?.includes(
                        userId,
                      )
                        ? "#FF3B5C"
                        : "#fff"
                    }
                  />
                )}

                <Text style={styles.count}>
                  {selectedTrip?.likes
                    ?.length || 0}
                </Text>
              </TouchableOpacity>

              <View style={styles.actionBtn}>
                <Ionicons
                  name="chatbubble-outline"
                  size={22}
                  color="#fff"
                />

                <Text style={styles.count}>
                  {selectedTrip?.comments
                    ?.length || 0}
                </Text>
              </View>
            </View>

            {/* COMMENT */}

            <View style={styles.commentRow}>
              <TextInput
                style={styles.input}
                placeholder="Add a comment..."
                placeholderTextColor="#64748B"
                value={commentText}
                onChangeText={
                  setCommentText
                }
              />

              <TouchableOpacity
                style={styles.send}
                onPress={handleComment}
              >
                {loadingComment ? (
                  <ActivityIndicator
                    color="#fff"
                    size="small"
                  />
                ) : (
                  <Ionicons
                    name="send"
                    size={16}
                    color="#fff"
                  />
                )}
              </TouchableOpacity>
            </View>

            {/* COMMENTS */}

            <View
              style={{
                marginTop: 20,
                paddingBottom: 40,
              }}
            >
              {selectedTrip?.comments?.map(
                (c: any, i: number) => (
                  <View
                    key={i}
                    style={styles.commentBox}
                  >
                    <Text style={styles.user}>
                      @
                      {c.user?.username ||
                        "user"}
                    </Text>

                    <Text style={styles.text}>
                      {c.text}
                    </Text>
                  </View>
                ),
              )}
            </View>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
};

export default ReelsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },

  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#000",
  },

  searchHeaderContainer: {
    flexDirection: "row",
    paddingTop: 55,
    paddingBottom: 14,
    paddingHorizontal: 12,
    alignItems: "center",
  },

  searchBox: {
    flex: 1,
    flexDirection: "row",
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: "#262626",
    borderRadius: 10,
    alignItems: "center",
  },

  searchInput: {
    flex: 1,
    color: "#fff",
    marginLeft: 8,
    fontSize: 15,
    padding: 0,
  },

  headerIconBtn: {
    marginLeft: 14,
    padding: 4,
  },

  gridContainer: {
    paddingHorizontal: 1,
  },

  card: {
    width: ITEM_SIZE,
    margin: 1,
    backgroundColor: "#1c1c1c",
    position: "relative",
    overflow: "hidden",
  },

  media: {
    width: "100%",
    height: "100%",
  },

  videoBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "rgba(0,0,0,0.6)",
    padding: 4,
    borderRadius: 100,
  },

  overlay: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    height: 35,
    justifyContent: "flex-end",
    padding: 6,
  },

  tileMetricRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  tileMetricText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "600",
  },

  modalContainer: {
    flex: 1,
    backgroundColor: "#000",
  },

  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 50,
    paddingBottom: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: "#1c1c1c",
  },

  modalBackBtn: {
    padding: 4,
  },

  modalHeaderTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
  },

  slide: {
    width,
    height: height * 0.55,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#000",
  },

  fullMedia: {
    width,
    height: height * 0.55,
  },

  infoBox: {
    padding: 16,
    flex: 1,
  },

  userRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },

  modalAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 10,
  },

  username: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },

  modalTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
  },

  desc: {
    color: "#E5E7EB",
    marginTop: 6,
    fontSize: 14,
    lineHeight: 20,
  },

  actions: {
    flexDirection: "row",
    marginTop: 18,
    paddingBottom: 14,
    borderBottomWidth: 0.5,
    borderBottomColor: "#1c1c1c",
  },

  actionBtn: {
    flexDirection: "row",
    marginRight: 24,
    alignItems: "center",
  },

  count: {
    color: "#fff",
    marginLeft: 6,
    fontWeight: "600",
    fontSize: 14,
  },

  commentRow: {
    flexDirection: "row",
    marginTop: 16,
    alignItems: "center",
  },

  input: {
    flex: 1,
    backgroundColor: "#1c1c1c",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 20,
    color: "#fff",
    fontSize: 14,
    borderWidth: 1,
    borderColor: "#262626",
  },

  send: {
    marginLeft: 10,
    backgroundColor: "#3897f0",
    padding: 10,
    borderRadius: 100,
  },

  commentBox: {
    backgroundColor: "#1c1c1c",
    padding: 12,
    borderRadius: 12,
    marginTop: 8,
  },

  user: {
    color: "#3897f0",
    fontWeight: "700",
    fontSize: 13,
  },

  text: {
    color: "#F3F4F6",
    marginTop: 2,
    fontSize: 13,
  },
});