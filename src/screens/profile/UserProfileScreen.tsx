// src/screens/profile/UserProfileScreen.tsx

import React, {
  useEffect,
  useRef,
  useState,
} from "react";

import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  View,
  Text,
  Image,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  ActivityIndicator,
  Modal,
  ScrollView,
  TextInput,
} from "react-native";

import API from "../../api/axios";

import { Video, ResizeMode } from "expo-av";

import { Ionicons } from "@expo/vector-icons";

import { LinearGradient } from "expo-linear-gradient";

const { width, height } =
  Dimensions.get("window");

const CARD_SIZE =
  width / 2 - 22;

const UserProfileScreen = ({
  route,
  navigation,
}: any) => {

  const { userId } = route.params;

  const [user, setUser] =
    useState<any>(null);

  const [loading, setLoading] =
    useState(true);

  const [isFollowing, setIsFollowing] =
    useState(false);

  const [currentUserId,
    setCurrentUserId] =
    useState("");

  const [selectedTrip,
    setSelectedTrip] =
    useState<any>(null);

  const [modalVisible,
    setModalVisible] =
    useState(false);

  const [activeIndex,
    setActiveIndex] =
    useState(0);

  const [commentText,
    setCommentText] =
    useState("");

  const [loadingLike,
    setLoadingLike] =
    useState(false);

  const [loadingComment,
    setLoadingComment] =
    useState(false);

  const scrollRef =
    useRef<any>(null);

  // FETCH USER

  const fetchUser = async () => {

    try {

      const token =
        await AsyncStorage.getItem(
          "token"
        );

      // CURRENT USER

      const me =
        await API.get(
          "/users/profile",
          {
            headers: {
              Authorization:
                `Bearer ${token}`,
            },
          }
        );

      setCurrentUserId(
        me.data._id
      );

      // VISITED USER

      const response =
        await API.get(
          `/users/${userId}`
        );

      setUser(response.data);

      // CHECK FOLLOWING

      const following =
        response.data.followers?.includes(
          me.data._id
        );

      setIsFollowing(following);

    } catch (error) {

      console.log(error);

    } finally {

      setLoading(false);

    }
  };

  // FOLLOW / UNFOLLOW

  const handleFollow =
    async () => {

    try {

      const token =
        await AsyncStorage.getItem(
          "token"
        );

      await API.put(
        `/users/follow/${userId}`,
        {},
        {
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

      setIsFollowing(
        !isFollowing
      );

      setUser((prev: any) => ({
        ...prev,
        followers: isFollowing
          ? prev.followers.filter(
              (id: string) =>
                id !== currentUserId
            )
          : [
              ...prev.followers,
              currentUserId,
            ],
      }));

    } catch (error) {

      console.log(error);

    }
  };

  // LIKE

  const handleLike =
    async (tripId: string) => {

    try {

      setLoadingLike(true);

      const token =
        await AsyncStorage.getItem(
          "token"
        );

      const response =
        await API.put(
          `/trips/${tripId}/like`,
          {},
          {
            headers: {
              Authorization:
                `Bearer ${token}`,
            },
          }
        );

      const updatedTrip =
        response.data.trip;

      setUser((prev: any) => ({
        ...prev,

        trips:
          prev.trips.map(
            (trip: any) =>
              trip._id === tripId
                ? updatedTrip
                : trip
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

  const handleComment =
    async () => {

    if (!commentText.trim()) {
      return;
    }

    try {

      setLoadingComment(true);

      const token =
        await AsyncStorage.getItem(
          "token"
        );

      const response =
        await API.put(
          `/trips/${selectedTrip._id}/comment`,
          {
            text: commentText,
          },
          {
            headers: {
              Authorization:
                `Bearer ${token}`,
            },
          }
        );

      const updatedTrip =
        response.data.trip;

      setUser((prev: any) => ({
        ...prev,

        trips:
          prev.trips.map(
            (trip: any) =>
              trip._id ===
              updatedTrip._id
                ? updatedTrip
                : trip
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

  useEffect(() => {

    fetchUser();

  }, []);

  // LOADING

  if (loading) {

    return (
      <View style={styles.loader}>
        <ActivityIndicator
          size="large"
          color="#3B82F6"
        />
      </View>
    );
  }

  if (!user) return null;

  const isMyProfile =
    currentUserId === user._id;

  return (
    <View style={styles.container}>

      <StatusBar
        barStyle="light-content"
      />

      <FlatList
        data={user.trips}
        numColumns={2}
        keyExtractor={(item) =>
          item._id
        }
        showsVerticalScrollIndicator={
          false
        }
        columnWrapperStyle={
          styles.row
        }
        contentContainerStyle={{
          paddingBottom: 40,
        }}
        ListHeaderComponent={
          <>

            {/* COVER */}

            <View
              style={
                styles.coverContainer
              }
            >

              <Image
                source={{
                  uri:
                    user.coverImage ||
                    "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee",
                }}
                style={
                  styles.coverImage
                }
              />

              <LinearGradient
                colors={[
                  "transparent",
                  "rgba(9,13,22,0.7)",
                  "#090d16",
                ]}
                style={
                  styles.overlay
                }
              />

              {/* BACK */}

              <TouchableOpacity
                style={
                  styles.backButton
                }
                onPress={() =>
                  navigation.goBack()
                }
              >

                <Ionicons
                  name="arrow-back"
                  size={24}
                  color="#fff"
                />

              </TouchableOpacity>

            </View>

            {/* PROFILE */}

            <View
              style={
                styles.profileSection
              }
            >

              <Image
                source={{
                  uri:
                    user.profilePic ||
                    "https://i.pravatar.cc/300",
                }}
                style={
                  styles.profile
                }
              />

              <Text style={styles.name}>
                {user.fullName}
              </Text>

              <Text
                style={
                  styles.username
                }
              >
                @{user.username}
              </Text>

              <Text style={styles.bio}>
                {
                  user.bio ||
                  "Traveler • Explorer • Adventure Lover 🌍"
                }
              </Text>

              {/* STATS */}

              <View
                style={
                  styles.statsContainer
                }
              >

                <View
                  style={
                    styles.statBox
                  }
                >

                  <Text
                    style={
                      styles.statNumber
                    }
                  >
                    {
                      user.trips
                        ?.length || 0
                    }
                  </Text>

                  <Text
                    style={
                      styles.statLabel
                    }
                  >
                    Trips
                  </Text>

                </View>

                <View
                  style={
                    styles.divider
                  }
                />

                <View
                  style={
                    styles.statBox
                  }
                >

                  <Text
                    style={
                      styles.statNumber
                    }
                  >
                    {
                      user.followers
                        ?.length || 0
                    }
                  </Text>

                  <Text
                    style={
                      styles.statLabel
                    }
                  >
                    Followers
                  </Text>

                </View>

                <View
                  style={
                    styles.divider
                  }
                />

                <View
                  style={
                    styles.statBox
                  }
                >

                  <Text
                    style={
                      styles.statNumber
                    }
                  >
                    {
                      user.following
                        ?.length || 0
                    }
                  </Text>

                  <Text
                    style={
                      styles.statLabel
                    }
                  >
                    Following
                  </Text>

                </View>

              </View>

              {/* BUTTONS */}

              {
                !isMyProfile && (

                  <View
                    style={
                      styles.buttonRow
                    }
                  >

                    <TouchableOpacity
                      style={[
                        styles.followButton,

                        isFollowing && {
                          backgroundColor:
                            "#1E293B",
                        },
                      ]}
                      onPress={
                        handleFollow
                      }
                    >

                      <Ionicons
                        name={
                          isFollowing
                            ? "checkmark"
                            : "person-add"
                        }
                        size={18}
                        color="#fff"
                      />

                      <Text
                        style={
                          styles.followText
                        }
                      >
                        {
                          isFollowing
                            ? "Following"
                            : "Follow"
                        }
                      </Text>

                    </TouchableOpacity>

                    <TouchableOpacity
                      style={
                        styles.messageButton
                      }
                    >

                      <Ionicons
                        name="chatbubble-ellipses-outline"
                        size={20}
                        color="#fff"
                      />

                    </TouchableOpacity>

                  </View>

                )
              }

              {/* TRIPS TITLE */}

              <View
                style={
                  styles.tripHeader
                }
              >

                <Text
                  style={
                    styles.tripTitle
                  }
                >
                  Trips
                </Text>

              </View>

            </View>

          </>
        }
        renderItem={({ item }) => {

          const media =
            item.media?.[0];

          if (!media) return null;

          return (

            <TouchableOpacity
              style={styles.card}
              activeOpacity={0.9}
              onPress={() => {

                setSelectedTrip(
                  item
                );

                setActiveIndex(0);

                setModalVisible(
                  true
                );

              }}
            >

              {
                media.mediaType ===
                "video" ? (

                  <Video
                    source={{
                      uri:
                        media.url,
                    }}
                    style={
                      styles.image
                    }
                    resizeMode={
                      ResizeMode.COVER
                    }
                    shouldPlay={
                      false
                    }
                    isMuted
                  />

                ) : (

                  <Image
                    source={{
                      uri:
                        media.url,
                    }}
                    style={
                      styles.image
                    }
                  />

                )
              }

              <LinearGradient
                colors={[
                  "transparent",
                  "rgba(0,0,0,0.9)",
                ]}
                style={
                  styles.cardOverlay
                }
              >

                <Text
                  style={
                    styles.cardTitle
                  }
                  numberOfLines={1}
                >
                  {item.title}
                </Text>

              </LinearGradient>

            </TouchableOpacity>

          );
        }}
      />

      {/* MODAL */}

      <Modal
        visible={modalVisible}
        animationType="slide"
      >

        <View
          style={
            styles.modalContainer
          }
        >

          {/* CLOSE */}

          <TouchableOpacity
            style={
              styles.closeButton
            }
            onPress={() =>
              setModalVisible(
                false
              )
            }
          >

            <Ionicons
              name="close"
              size={26}
              color="#fff"
            />

          </TouchableOpacity>

          {/* SLIDER */}

          <ScrollView
            ref={scrollRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={
              false
            }
            onScroll={(e) => {

              const index =
                Math.round(
                  e.nativeEvent
                    .contentOffset.x /
                    width
                );

              setActiveIndex(
                index
              );

            }}
            scrollEventThrottle={
              16
            }
          >

            {selectedTrip?.media?.map(
              (
                mediaItem: any,
                index: number
              ) => (

                <View
                  key={index}
                  style={
                    styles.slide
                  }
                >

                  {mediaItem.mediaType ===
                  "video" ? (

                    <Video
                      source={{
                        uri:
                          mediaItem.url,
                      }}
                      style={
                        styles.fullMedia
                      }
                      resizeMode={
                        ResizeMode.CONTAIN
                      }
                      useNativeControls
                    />

                  ) : (

                    <Image
                      source={{
                        uri:
                          mediaItem.url,
                      }}
                      style={
                        styles.fullMedia
                      }
                    />

                  )}

                </View>

              )
            )}

          </ScrollView>

          {/* INFO */}

          <ScrollView
            style={
              styles.modalInfo
            }
          >

            <Text
              style={
                styles.modalTitle
              }
            >
              {
                selectedTrip?.title
              }
            </Text>

            <Text
              style={
                styles.description
              }
            >
              {
                selectedTrip?.description
              }
            </Text>

            {/* ACTIONS */}

            <View
              style={
                styles.actionsRow
              }
            >

              <TouchableOpacity
                style={
                  styles.actionButton
                }
                onPress={() =>
                  handleLike(
                    selectedTrip._id
                  )
                }
              >

                {
                  loadingLike ? (

                    <ActivityIndicator
                      color="#fff"
                    />

                  ) : (

                    <Ionicons
                      name={
                        selectedTrip?.likes?.includes(
                          currentUserId
                        )
                          ? "heart"
                          : "heart-outline"
                      }
                      size={24}
                      color={
                        selectedTrip?.likes?.includes(
                          currentUserId
                        )
                          ? "#EF4444"
                          : "#fff"
                      }
                    />

                  )
                }

                <Text
                  style={
                    styles.actionText
                  }
                >
                  {
                    selectedTrip
                      ?.likes
                      ?.length || 0
                  }
                </Text>

              </TouchableOpacity>

              <View
                style={
                  styles.actionButton
                }
              >

                <Ionicons
                  name="chatbubble-outline"
                  size={22}
                  color="#fff"
                />

                <Text
                  style={
                    styles.actionText
                  }
                >
                  {
                    selectedTrip
                      ?.comments
                      ?.length || 0
                  }
                </Text>

              </View>

            </View>

            {/* COMMENT INPUT */}

            <View
              style={
                styles.commentInputRow
              }
            >

              <TextInput
                style={
                  styles.commentInput
                }
                placeholder="Write comment..."
                placeholderTextColor="#64748B"
                value={
                  commentText
                }
                onChangeText={
                  setCommentText
                }
              />

              <TouchableOpacity
                style={
                  styles.sendButton
                }
                onPress={
                  handleComment
                }
              >

                {
                  loadingComment ? (

                    <ActivityIndicator
                      color="#fff"
                    />

                  ) : (

                    <Ionicons
                      name="send"
                      size={18}
                      color="#fff"
                    />

                  )
                }

              </TouchableOpacity>

            </View>

            {/* COMMENTS */}

            <View
              style={
                styles.commentsContainer
              }
            >

              <Text
                style={
                  styles.commentTitle
                }
              >
                Comments
              </Text>

              {
                selectedTrip?.comments
                  ?.length > 0 ? (

                  selectedTrip.comments.map(
                    (
                      comment: any,
                      index: number
                    ) => (

                      <View
                        key={index}
                        style={
                          styles.commentBox
                        }
                      >

                        <Text
                          style={
                            styles.commentUser
                          }
                        >
                          @
                          {
                            comment.user
                              ?.username
                          }
                        </Text>

                        <Text
                          style={
                            styles.commentText
                          }
                        >
                          {
                            comment.text
                          }
                        </Text>

                      </View>

                    )
                  )

                ) : (

                  <Text
                    style={
                      styles.noComments
                    }
                  >
                    No comments yet
                  </Text>

                )
              }

            </View>

          </ScrollView>

        </View>

      </Modal>

    </View>
  );
};

export default UserProfileScreen;

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#090d16",
  },

  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#090d16",
  },

  coverContainer: {
    width: "100%",
    height: 260,
  },

  coverImage: {
    width: "100%",
    height: "100%",
  },

  overlay: {
    position: "absolute",
    width: "100%",
    height: "100%",
  },

  backButton: {
    position: "absolute",
    top: 50,
    left: 20,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor:
      "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },

  profileSection: {
    alignItems: "center",
    marginTop: -70,
    paddingHorizontal: 16,
  },

  profile: {
    width: 130,
    height: 130,
    borderRadius: 65,
    borderWidth: 4,
    borderColor: "#090d16",
  },

  name: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "700",
    marginTop: 14,
  },

  username: {
    color: "#94A3B8",
    fontSize: 15,
    marginTop: 4,
  },

  bio: {
    color: "#CBD5E1",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 22,
    marginTop: 14,
    paddingHorizontal: 30,
  },

  statsContainer: {
    flexDirection: "row",
    width: "100%",
    backgroundColor: "#111827",
    borderRadius: 20,
    marginTop: 26,
    paddingVertical: 18,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#1E293B",
  },

  statBox: {
    flex: 1,
    alignItems: "center",
  },

  statNumber: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "700",
  },

  statLabel: {
    color: "#64748B",
    marginTop: 4,
    fontSize: 13,
  },

  divider: {
    width: 1,
    height: 28,
    backgroundColor: "#1E293B",
  },

  buttonRow: {
    flexDirection: "row",
    width: "100%",
    marginTop: 18,
  },

  followButton: {
    flex: 1,
    height: 50,
    borderRadius: 16,
    backgroundColor: "#2563EB",
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    marginRight: 10,
  },

  followText: {
    color: "#fff",
    fontWeight: "700",
    marginLeft: 8,
    fontSize: 15,
  },

  messageButton: {
    width: 50,
    height: 50,
    borderRadius: 16,
    backgroundColor: "#151B28",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#334155",
  },

  tripHeader: {
    width: "100%",
    marginTop: 34,
    marginBottom: 18,
  },

  tripTitle: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "700",
  },

  row: {
    justifyContent: "space-between",
    paddingHorizontal: 14,
  },

  card: {
    width: CARD_SIZE,
    height: CARD_SIZE + 45,
    borderRadius: 24,
    overflow: "hidden",
    marginBottom: 16,
    backgroundColor: "#111827",
  },

  image: {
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
    fontWeight: "700",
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
    backgroundColor:
      "rgba(255,255,255,0.15)",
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

  modalInfo: {
    flex: 1,
    padding: 22,
  },

  modalTitle: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "700",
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