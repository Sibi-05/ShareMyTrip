// // src/screens/home/HomeScreen.tsx

// import React, { useEffect, useState, useCallback, useRef } from "react";
// import AsyncStorage from "@react-native-async-storage/async-storage";

// import {
//   View,
//   Text,
//   StyleSheet,
//   FlatList,
//   Image,
//   Share,
//   TouchableOpacity,
//   ActivityIndicator,
//   RefreshControl,
//   TextInput,
//   Modal,
//   StatusBar,
//   Dimensions,
//   ViewToken,
//   TouchableWithoutFeedback,
// } from "react-native";

// import API from "../../api/axios";
// import { Video, ResizeMode } from "expo-av";
// import { useFocusEffect } from "@react-navigation/native";
// import { Ionicons } from "@expo/vector-icons";
// import { LinearGradient } from "expo-linear-gradient";

// const { width: WINDOW_WIDTH } = Dimensions.get("window");

// const HomeScreen = ({ navigation }: any) => {
//   const [trips, setTrips] = useState<any[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);

//   const [userId, setUserId] = useState("");
//   const [commentModal, setCommentModal] = useState(false);
//   const [selectedTrip, setSelectedTrip] = useState<any>(null);
//   const [commentText, setCommentText] = useState("");

//   const [activeVideo, setActiveVideo] = useState<string | null>(null);
//   const [pausedVideos, setPausedVideos] = useState<Record<string, boolean>>({}); // Tracks manual play/pause toggle per trip
//   const [likingPosts, setLikingPosts] = useState<any>({});
//   const [activeSlides, setActiveSlides] = useState<any>({});

//   // ---------------- USER ----------------
//   const fetchUser = async () => {
//     try {
//       const token = await AsyncStorage.getItem("token");
//       const res = await API.get("/users/profile", {
//         headers: { Authorization: `Bearer ${token}` },
//       });
//       setUserId(res.data._id);
//     } catch (err) {
//       console.error("Error fetching user profile:", err);
//     }
//   };

//   // ---------------- TRIPS ----------------
//   const fetchTrips = async (shouldShuffle = false) => {
//     try {
//       const res = await API.get("/trips");
//       let data = res.data.trips || [];

//       if (shouldShuffle) {
//         data = data.sort(() => Math.random() - 0.5);
//       } else {
//         setTrips((prev) => {
//           const orderMap = new Map(prev.map((item, idx) => [item._id, idx]));
//           return data.sort(
//             (a: any, b: any) =>
//               (orderMap.get(a._id) ?? 0) - (orderMap.get(b._id) ?? 0),
//           );
//         });
//         return;
//       }

//       setTrips(data);
//     } catch (err) {
//       console.error("Error fetching trips:", err);
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   };

//   useEffect(() => {
//     fetchUser();
//   }, []);

//   useFocusEffect(
//     useCallback(() => {
//       fetchTrips(trips.length === 0);
//     }, [trips.length]),
//   );

//   const onRefresh = () => {
//     setRefreshing(true);
//     setPausedVideos({}); // Reset manual pauses on refresh
//     fetchTrips(true);
//   };

//   // ---------------- SHARE ----------------
//   const handleShare = async (trip: any) => {
//     try {
//       const mediaUrl = trip?.media?.[0]?.url || "";

//       await Share.share({
//         message:
//           `🌍 ${trip.title}\n\n` +
//           `${trip.description}\n\n` +
//           `From : ${trip.from}\n\n` +
//           `Destination : ${trip.to}`+
//           `${mediaUrl}`,
//       });
//     } catch (error) {
//       console.error("Error sharing post:", error);
//     }
//   };

//   // ---------------- LIKE ----------------
//   const handleLike = async (tripId: string) => {
//     try {
//       setLikingPosts((prev: any) => ({ ...prev, [tripId]: true }));
//       const token = await AsyncStorage.getItem("token");

//       await API.put(
//         `/trips/${tripId}/like`,
//         {},
//         { headers: { Authorization: `Bearer ${token}` } },
//       );

//       setTrips((prev) =>
//         prev.map((t) => {
//           if (t._id !== tripId) return t;
//           const liked = t.likes?.includes(userId);
//           return {
//             ...t,
//             likes: liked
//               ? t.likes.filter((id: string) => id !== userId)
//               : [...(t.likes || []), userId],
//           };
//         }),
//       );
//     } catch (err) {
//       console.error("Error liking post:", err);
//     } finally {
//       setLikingPosts((prev: any) => ({ ...prev, [tripId]: false }));
//     }
//   };

//   // ---------------- COMMENT ----------------
//   const handleComment = async () => {
//     if (!commentText.trim()) return;
//     try {
//       const token = await AsyncStorage.getItem("token");
//       const res = await API.put(
//         `/trips/${selectedTrip._id}/comment`,
//         { text: commentText },
//         { headers: { Authorization: `Bearer ${token}` } },
//       );

//       const updatedTrip = res.data.trip || {
//         ...selectedTrip,
//         comments: [
//           ...(selectedTrip.comments || []),
//           { text: commentText, user: { _id: userId, username: "me" } },
//         ],
//       };

//       setSelectedTrip(updatedTrip);
//       setTrips((prev) =>
//         prev.map((t) => (t._id === selectedTrip._id ? updatedTrip : t)),
//       );
//       setCommentText("");
//       setCommentModal(false);
//     } catch (err) {
//       console.error("Error posting comment:", err);
//     }
//   };

//   // ---------------- REELS AUTO-PLAY CONFIG ----------------
//   const onViewableItemsChanged = useRef(
//     ({ viewableItems }: { viewableItems: ViewToken[] }) => {
//       if (viewableItems.length > 0) {
//         const visiblePost = viewableItems[0].item;
//         setActiveVideo(visiblePost._id);
//       }
//     },
//   ).current;

//   const viewabilityConfig = useRef({
//     itemVisiblePercentThreshold: 60,
//   }).current;

//   // ---------------- TOGGLE PLAY / PAUSE ----------------
//   const togglePlayPause = (tripId: string) => {
//     setPausedVideos((prev) => ({
//       ...prev,
//       [tripId]: !prev[tripId],
//     }));
//   };

//   if (loading) {
//     return (
//       <View style={styles.loader}>
//         <ActivityIndicator size="large" color="#3B82F6" />
//       </View>
//     );
//   }

//   return (
//     <View style={styles.container}>
//       <StatusBar barStyle="light-content" />

//       {/* HEADER */}
//       <View style={styles.header}>
//         <Text style={styles.logo}>ShareMyTrip</Text>
//         <Text style={styles.sub}>Explore journeys 🌍</Text>
//       </View>

//       {/* FEED */}
//       <FlatList
//         data={trips}
//         keyExtractor={(item) => item._id}
//         refreshControl={
//           <RefreshControl
//             refreshing={refreshing}
//             onRefresh={onRefresh}
//             tintColor="#fff"
//           />
//         }
//         onViewableItemsChanged={onViewableItemsChanged}
//         viewabilityConfig={viewabilityConfig}
//         showsVerticalScrollIndicator={false}
//         removeClippedSubviews={true}
//         renderItem={({ item }) => {
//           const mediaArray = item.media || [];
//           if (mediaArray.length === 0) return null;

//           const isLiked = item.likes?.includes(userId);
//           const currentSlideIndex = activeSlides[item._id] || 0;

//           // Determine if video should actually play based on focus AND lack of manual pause state
//           const isVideoPlaying =
//             activeVideo === item._id && !pausedVideos[item._id];

//           return (
//             <View style={styles.modernCard}>
//               <View style={styles.mediaWrapper}>
//                 {/* HORIZONTAL CAROUSEL FOR MULTIPLE IMAGES / VIDEOS */}
//                 <FlatList
//                   data={mediaArray}
//                   horizontal
//                   pagingEnabled
//                   showsHorizontalScrollIndicator={false}
//                   keyExtractor={(_, index) => index.toString()}
//                   disableIntervalMomentum={true}
//                   snapToInterval={WINDOW_WIDTH}
//                   snapToAlignment="center"
//                   decelerationRate="fast"
//                   nestedScrollEnabled={true}
//                   onMomentumScrollEnd={(e) => {
//                     const slideIndex = Math.round(
//                       e.nativeEvent.contentOffset.x / WINDOW_WIDTH,
//                     );
//                     setActiveSlides((prev: any) => ({
//                       ...prev,
//                       [item._id]: slideIndex,
//                     }));
//                   }}
//                   renderItem={({ item: mediaItem }) => (
//                     <View style={styles.mediaContainer}>
//                       {mediaItem.mediaType === "video" ? (
//                         /* Wrapped in TouchableWithoutFeedback so it registers taps without highlighting visually */
//                         <TouchableWithoutFeedback
//                           onPress={() => togglePlayPause(item._id)}
//                         >
//                           <View style={{ position: "relative" }}>
//                             <Video
//                               source={{ uri: mediaItem.url }}
//                               style={styles.modernMedia}
//                               resizeMode={ResizeMode.COVER}
//                               shouldPlay={isVideoPlaying}
//                               isMuted={false}
//                               isLooping
//                               useNativeControls={false}
//                             />
//                             {/* Visual Pause Icon overlayed temporarily when user pauses */}
//                             {pausedVideos[item._id] && (
//                               <View style={styles.playOverlay}>
//                                 <Ionicons
//                                   name="play"
//                                   size={50}
//                                   color="rgba(255,255,255,0.7)"
//                                 />
//                               </View>
//                             )}
//                           </View>
//                         </TouchableWithoutFeedback>
//                       ) : (
//                         <Image
//                           source={{ uri: mediaItem.url }}
//                           style={styles.modernMedia}
//                         />
//                       )}
//                     </View>
//                   )}
//                 />

//                 {/* CAROUSEL INDICATOR (DOTS) */}
//                 {mediaArray.length > 1 && (
//                   <View style={styles.indicatorContainer}>
//                     {mediaArray.map((_: any, index: number) => (
//                       <View
//                         key={index}
//                         style={[
//                           styles.indicatorDot,
//                           currentSlideIndex === index &&
//                             styles.indicatorDotActive,
//                         ]}
//                       />
//                     ))}
//                   </View>
//                 )}

//                 {/* BACKGROUND GRADIENT OVERLAY */}
//                 <LinearGradient
//                   colors={[
//                     "transparent",
//                     "rgba(0,0,0,0.1)",
//                     "rgba(0,0,0,0.85)",
//                   ]}
//                   style={styles.overlay}
//                 />

//                 {/* OVERLAY HEADER DETAILS */}
//                 <View style={styles.overlayTop}>
//                   <TouchableOpacity
//                     style={styles.userInfo}
//                     activeOpacity={0.7}
//                     onPress={() =>
//                       navigation.navigate("UserProfile", {
//                         userId: item.user?._id,
//                       })
//                     }
//                   >
//                     <Image
//                       source={{
//                         uri:
//                           item.user?.profilePic ||
//                           "https://i.pinimg.com/736x/7e/b4/56/7eb4567657b2ff39de528ec948b79797.jpg",
//                       }}
//                       style={styles.overlayAvatar}
//                     />
//                     <View>
//                       <Text style={styles.overlayUsername}>
//                         {item.user?.username || "traveler"}
//                       </Text>
//                       <Text style={styles.overlayLocation}>
//                         {item.destination || "Adventure"}
//                       </Text>
//                     </View>
//                   </TouchableOpacity>

//                   <TouchableOpacity style={styles.menuBtn}>
//                     <Ionicons name="ellipsis-vertical" size={20} color="#fff" />
//                   </TouchableOpacity>
//                 </View>

//                 {/* OVERLAY FOOTER DETAILS */}
//                 <View style={styles.overlayBottom}>
//                   <Text style={styles.overlayTitle}>{item.title}</Text>
//                   <Text style={styles.overlayDesc} numberOfLines={2}>
//                     {item.description}
//                   </Text>

//                   {/* ACTION FOOTER BAR */}
//                   <View style={styles.floatingActions}>
//                     <TouchableOpacity
//                       style={styles.glassBtn}
//                       onPress={() => handleLike(item._id)}
//                     >
//                       {likingPosts[item._id] ? (
//                         <ActivityIndicator color="#fff" size="small" />
//                       ) : (
//                         <Ionicons
//                           name={isLiked ? "heart" : "heart-outline"}
//                           size={22}
//                           color={isLiked ? "#FF3B5C" : "#fff"}
//                         />
//                       )}
//                       <Text style={styles.glassText}>
//                         {item.likes?.length || 0}
//                       </Text>
//                     </TouchableOpacity>

//                     <TouchableOpacity
//                       style={styles.glassBtn}
//                       onPress={() => {
//                         setSelectedTrip(item);
//                         setCommentModal(true);
//                       }}
//                     >
//                       <Ionicons
//                         name="chatbubble-outline"
//                         size={20}
//                         color="#fff"
//                       />
//                       <Text style={styles.glassText}>
//                         {item.comments?.length || 0}
//                       </Text>
//                     </TouchableOpacity>

//                     <TouchableOpacity
//               style={styles.glassBtn}
//               onPress={() => handleShare(item)}
//             >
//               <Ionicons name="paper-plane-outline" size={20} color="#fff" />
//             </TouchableOpacity>
//                   </View>
//                 </View>
//               </View>
//             </View>
//           );
//         }}
//       />

//       {/* ================= COMMENT MODAL ================= */}
//       <Modal
//         visible={commentModal}
//         animationType="slide"
//         transparent
//         statusBarTranslucent
//       >
//         <View style={styles.modalOverlay}>
//           <TouchableOpacity
//             style={StyleSheet.absoluteFill}
//             onPress={() => setCommentModal(false)}
//           />
//           <View style={styles.sheet}>
//             <View style={styles.handle} />
//             <View style={styles.modalHeader}>
//               <Text style={styles.modalTitle}>Comments</Text>
//               <TouchableOpacity onPress={() => setCommentModal(false)}>
//                 <Ionicons name="close" size={24} color="#fff" />
//               </TouchableOpacity>
//             </View>

//             <FlatList
//               data={selectedTrip?.comments || []}
//               keyExtractor={(_, i) => i.toString()}
//               showsVerticalScrollIndicator={false}
//               renderItem={({ item }) => (
//                 <View style={styles.commentBox}>
//                   <Text style={styles.commentUser}>
//                     @{item.user?.username || "user"}
//                   </Text>
//                   <Text style={styles.commentText}>{item.text}</Text>
//                 </View>
//               )}
//             />

//             <View style={styles.inputRow}>
//               <TextInput
//                 style={styles.input}
//                 placeholder="Write comment..."
//                 placeholderTextColor="#64748B"
//                 value={commentText}
//                 onChangeText={setCommentText}
//               />
//               <TouchableOpacity style={styles.sendBtn} onPress={handleComment}>
//                 <Ionicons name="send" size={18} color="#fff" />
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>
//     </View>
//   );
// };

// export default HomeScreen;

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#0F9F7A",
//   },
//   loader: {
//     flex: 1,
//     backgroundColor: "#0F9F7A",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   header: {
//     paddingTop: 60,
//     marginBottom: 20,
//     paddingHorizontal: 16,
//   },
//   logo: {
//     color: "#fff",
//     fontSize: 28,
//     fontWeight: "800",
//   },
//   sub: {
//     color: "#64748B",
//     marginTop: 4,
//   },
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.6)",
//     justifyContent: "flex-end",
//   },
//   sheet: {
//     backgroundColor: "#111827",
//     height: "85%",
//     borderTopLeftRadius: 24,
//     borderTopRightRadius: 24,
//     padding: 16,
//   },
//   handle: {
//     width: 50,
//     height: 5,
//     backgroundColor: "#374151",
//     borderRadius: 20,
//     alignSelf: "center",
//     marginBottom: 10,
//   },
//   commentBox: {
//     backgroundColor: "#1E293B",
//     padding: 10,
//     borderRadius: 12,
//     marginBottom: 10,
//   },
//   commentUser: {
//     color: "#3B82F6",
//     fontWeight: "700",
//   },
//   commentText: {
//     color: "#E2E8F0",
//   },
//   inputRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginTop: 10,
//   },
//   input: {
//     flex: 1,
//     backgroundColor: "#1E293B",
//     borderRadius: 12,
//     padding: 10,
//     color: "#fff",
//   },
//   sendBtn: {
//     width: 42,
//     height: 42,
//     backgroundColor: "#2563EB",
//     borderRadius: 12,
//     justifyContent: "center",
//     alignItems: "center",
//     marginLeft: 10,
//   },
//   modernHeader: {
//     paddingTop: 58,
//     paddingBottom: 18,
//     paddingHorizontal: 18,
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     backgroundColor: "#050816",
//   },
//   modernLogo: {
//     color: "#fff",
//     fontSize: 30,
//     fontWeight: "800",
//   },
//   modernSub: {
//     color: "#94A3B8",
//     marginTop: 4,
//     fontSize: 13,
//   },
//   notificationBtn: {
//     width: 44,
//     height: 44,
//     borderRadius: 22,
//     backgroundColor: "rgba(255,255,255,0.08)",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   modernCard: {
//     marginBottom: 20,
//     width: WINDOW_WIDTH,
//   },
//   mediaWrapper: {
//     overflow: "hidden",
//     backgroundColor: "#111",
//     position: "relative",
//   },
//   mediaContainer: {
//     width: WINDOW_WIDTH,
//   },
//   modernMedia: {
//     width: WINDOW_WIDTH,
//     height: 580,
//   },
//   playOverlay: {
//     position: "absolute",
//     top: 0,
//     left: 0,
//     right: 0,
//     bottom: 0,
//     justifyContent: "center",
//     alignItems: "center",
//     backgroundColor: "rgba(0,0,0,0.15)",
//   },
//   indicatorContainer: {
//     position: "absolute",
//     top: 80,
//     right: 18,
//     flexDirection: "row",
//     zIndex: 10,
//     backgroundColor: "rgba(0,0,0,0.4)",
//     paddingHorizontal: 8,
//     paddingVertical: 5,
//     borderRadius: 12,
//   },
//   indicatorDot: {
//     width: 6,
//     height: 6,
//     borderRadius: 3,
//     backgroundColor: "rgba(255,255,255,0.4)",
//     marginHorizontal: 3,
//   },
//   indicatorDotActive: {
//     backgroundColor: "#fff",
//     width: 8,
//   },
//   overlay: {
//     position: "absolute",
//     width: "100%",
//     height: "100%",
//     zIndex: 2,
//     pointerEvents: "none",
//   },
//   overlayTop: {
//     position: "absolute",
//     top: 18,
//     left: 18,
//     right: 18,
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     zIndex: 5,
//   },
//   userInfo: {
//     flexDirection: "row",
//     alignItems: "center",
//   },
//   overlayAvatar: {
//     width: 42,
//     height: 42,
//     borderRadius: 21,
//     marginRight: 12,
//     borderWidth: 1.5,
//     borderColor: "#fff",
//   },
//   overlayUsername: {
//     color: "#fff",
//     fontWeight: "800",
//     fontSize: 15,
//     textShadowColor: "rgba(0, 0, 0, 0.6)",
//     textShadowOffset: { width: 1, height: 1 },
//     textShadowRadius: 3,
//   },
//   overlayLocation: {
//     color: "#E2E8F0",
//     fontSize: 12,
//     marginTop: 1,
//   },
//   menuBtn: {
//     width: 36,
//     height: 36,
//     borderRadius: 18,
//     backgroundColor: "rgba(0,0,0,0.35)",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   overlayBottom: {
//     position: "absolute",
//     bottom: 20,
//     left: 16,
//     right: 16,
//     zIndex: 5,
//   },
//   overlayTitle: {
//     color: "#fff",
//     fontSize: 24,
//     fontWeight: "800",
//   },
//   overlayDesc: {
//     color: "#E2E8F0",
//     fontSize: 14,
//     marginTop: 6,
//     lineHeight: 20,
//   },
//   floatingActions: {
//     flexDirection: "row",
//     marginTop: 16,
//   },
//   glassBtn: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingHorizontal: 14,
//     paddingVertical: 8,
//     borderRadius: 50,
//     backgroundColor: "rgba(255,255,255,0.2)",
//     marginRight: 10,
//   },
//   glassText: {
//     color: "#fff",
//     marginLeft: 6,
//     fontWeight: "700",
//     fontSize: 13,
//   },
//   modalHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     marginBottom: 10,
//     alignItems: "center",
//   },
//   modalTitle: { color: "#fff", fontSize: 20, fontWeight: "700" },
// });

// src/screens/home/HomeScreen.tsx

import React, { useEffect, useState, useCallback, useRef } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  Share,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  TextInput,
  Modal,
  StatusBar,
  Dimensions,
  ViewToken,
  TouchableWithoutFeedback,
} from "react-native";

import API from "../../api/axios";
import { Video, ResizeMode } from "expo-av";
import { useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

const { width: WINDOW_WIDTH } = Dimensions.get("window");
// Account for margins: 16px left + 16px right = 32px total spacing offset
const CARD_WIDTH = WINDOW_WIDTH - 32;

const HomeScreen = ({ navigation }: any) => {
  const [trips, setTrips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [userId, setUserId] = useState("");
  const [commentModal, setCommentModal] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState<any>(null);
  const [commentText, setCommentText] = useState("");

  const [activeVideo, setActiveVideo] = useState<string | null>(null);
  const [pausedVideos, setPausedVideos] = useState<Record<string, boolean>>({});
  const [likingPosts, setLikingPosts] = useState<any>({});
  const [activeSlides, setActiveSlides] = useState<any>({});

  // ---------------- USER ----------------
  const fetchUser = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      const res = await API.get("/users/profile", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUserId(res.data._id);
    } catch (err) {
      console.error("Error fetching user profile:", err);
    }
  };

  // ---------------- TRIPS ----------------
  const fetchTrips = async (shouldShuffle = false) => {
    try {
      const res = await API.get("/trips");
      let data = res.data.trips || [];

      if (shouldShuffle) {
        data = data.sort(() => Math.random() - 0.5);
      } else {
        setTrips((prev) => {
          const orderMap = new Map(prev.map((item, idx) => [item._id, idx]));
          return data.sort(
            (a: any, b: any) =>
              (orderMap.get(a._id) ?? 0) - (orderMap.get(b._id) ?? 0),
          );
        });
        return;
      }

      setTrips(data);
    } catch (err) {
      console.error("Error fetching trips:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchTrips(trips.length === 0);
    }, [trips.length]),
  );

  const onRefresh = () => {
    setRefreshing(true);
    setPausedVideos({});
    fetchTrips(true);
  };

  // ---------------- SHARE ----------------
  const handleShare = async (trip: any) => {
    try {
      const mediaUrl = trip?.media?.[0]?.url || "";

      await Share.share({
        message:
          `🌍 ${trip.title}\n\n` +
          `${trip.description}\n\n` +
          `From : ${trip.from}\n\n` +
          `Destination : ${trip.to}\n\n` +
          `${mediaUrl}`,
      });
    } catch (error) {
      console.error("Error sharing post:", error);
    }
  };

  // ---------------- LIKE ----------------
  const handleLike = async (tripId: string) => {
    try {
      setLikingPosts((prev: any) => ({ ...prev, [tripId]: true }));
      const token = await AsyncStorage.getItem("token");

      await API.put(
        `/trips/${tripId}/like`,
        {},
        { headers: { Authorization: `Bearer ${token}` } },
      );

      setTrips((prev) =>
        prev.map((t) => {
          if (t._id !== tripId) return t;
          const liked = t.likes?.includes(userId);
          return {
            ...t,
            likes: liked
              ? t.likes.filter((id: string) => id !== userId)
              : [...(t.likes || []), userId],
          };
        }),
      );
    } catch (err) {
      console.error("Error liking post:", err);
    } finally {
      setLikingPosts((prev: any) => ({ ...prev, [tripId]: false }));
    }
  };

  // ---------------- COMMENT ----------------
  const handleComment = async () => {
    if (!commentText.trim()) return;
    try {
      const token = await AsyncStorage.getItem("token");
      const res = await API.put(
        `/trips/${selectedTrip._id}/comment`,
        { text: commentText },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      const updatedTrip = res.data.trip || {
        ...selectedTrip,
        comments: [
          ...(selectedTrip.comments || []),
          { text: commentText, user: { _id: userId, username: "me" } },
        ],
      };

      setSelectedTrip(updatedTrip);
      setTrips((prev) =>
        prev.map((t) => (t._id === selectedTrip._id ? updatedTrip : t)),
      );
      setCommentText("");
      setCommentModal(false);
    } catch (err) {
      console.error("Error posting comment:", err);
    }
  };

  // ---------------- REELS AUTO-PLAY CONFIG ----------------
  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0) {
        const visiblePost = viewableItems[0].item;
        setActiveVideo(visiblePost._id);
      }
    },
  ).current;

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 60,
  }).current;

  // ---------------- TOGGLE PLAY / PAUSE ----------------
  const togglePlayPause = (tripId: string) => {
    setPausedVideos((prev) => ({
      ...prev,
      [tripId]: !prev[tripId],
    }));
  };

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.logo}>ShareMyTrip</Text>
        <Text style={styles.sub}>Explore journeys 🌍</Text>
      </View>

      {/* FEED */}
      <FlatList
        data={trips}
        keyExtractor={(item) => item._id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#fff"
          />
        }
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        showsVerticalScrollIndicator={false}
        removeClippedSubviews={true}
        renderItem={({ item }) => {
          const mediaArray = item.media || [];
          if (mediaArray.length === 0) return null;

          const isLiked = item.likes?.includes(userId);
          const currentSlideIndex = activeSlides[item._id] || 0;
          const isVideoPlaying =
            activeVideo === item._id && !pausedVideos[item._id];

          return (
            <View style={styles.modernCard}>
              <View style={styles.mediaWrapper}>
                {/* HORIZONTAL CAROUSEL FOR MULTIPLE IMAGES / VIDEOS */}
                <FlatList
                  data={mediaArray}
                  horizontal
                  pagingEnabled
                  showsHorizontalScrollIndicator={false}
                  keyExtractor={(_, index) => index.toString()}
                  disableIntervalMomentum={true}
                  snapToInterval={CARD_WIDTH}
                  snapToAlignment="center"
                  decelerationRate="fast"
                  nestedScrollEnabled={true}
                  onMomentumScrollEnd={(e) => {
                    const slideIndex = Math.round(
                      e.nativeEvent.contentOffset.x / CARD_WIDTH,
                    );
                    setActiveSlides((prev: any) => ({
                      ...prev,
                      [item._id]: slideIndex,
                    }));
                  }}
                  renderItem={({ item: mediaItem }) => (
                    <View style={styles.mediaContainer}>
                      {mediaItem.mediaType === "video" ? (
                        <TouchableWithoutFeedback
                          onPress={() => togglePlayPause(item._id)}
                        >
                          <View style={{ position: "relative" }}>
                            <Video
                              source={{ uri: mediaItem.url }}
                              style={styles.modernMedia}
                              resizeMode={ResizeMode.COVER}
                              shouldPlay={isVideoPlaying}
                              isMuted={false}
                              isLooping
                              useNativeControls={false}
                            />
                            {pausedVideos[item._id] && (
                              <View style={styles.playOverlay}>
                                <Ionicons
                                  name="play"
                                  size={50}
                                  color="rgba(255,255,255,0.7)"
                                />
                              </View>
                            )}
                          </View>
                        </TouchableWithoutFeedback>
                      ) : (
                        <Image
                          source={{ uri: mediaItem.url }}
                          style={styles.modernMedia}
                        />
                      )}
                    </View>
                  )}
                />

                {/* CAROUSEL INDICATOR (DOTS) */}
                {mediaArray.length > 1 && (
                  <View style={styles.indicatorContainer}>
                    {mediaArray.map((_: any, index: number) => (
                      <View
                        key={index}
                        style={[
                          styles.indicatorDot,
                          currentSlideIndex === index &&
                            styles.indicatorDotActive,
                        ]}
                      />
                    ))}
                  </View>
                )}

                {/* GLASSMORPHISM BOTTOM PANEL OVERLAY */}
                <View style={styles.glassContentCard}>
                  <Text style={styles.overlayTitle}>{item.title}</Text>
                  <Text style={styles.overlayDesc} numberOfLines={2}>
                    {item.description}
                  </Text>

                  {/* ACTION FOOTER BAR */}
                  <View style={styles.floatingActions}>
                    <TouchableOpacity
                      style={styles.glassBtn}
                      onPress={() => handleLike(item._id)}
                    >
                      {likingPosts[item._id] ? (
                        <ActivityIndicator color="#fff" size="small" />
                      ) : (
                        <Ionicons
                          name={isLiked ? "heart" : "heart-outline"}
                          size={20}
                          color={isLiked ? "#FF3B5C" : "#fff"}
                        />
                      )}
                      <Text style={styles.glassText}>
                        {item.likes?.length || 0}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.glassBtn}
                      onPress={() => {
                        setSelectedTrip(item);
                        setCommentModal(true);
                      }}
                    >
                      <Ionicons
                        name="chatbubble-outline"
                        size={18}
                        color="#fff"
                      />
                      <Text style={styles.glassText}>
                        {item.comments?.length || 0}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.glassBtn}
                      onPress={() => handleShare(item)}
                    >
                      <Ionicons
                        name="paper-plane-outline"
                        size={18}
                        color="#fff"
                      />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* OVERLAY TOP HEADER DETAILS */}
                <View style={styles.overlayTop}>
                  <TouchableOpacity
                    style={styles.userInfo}
                    activeOpacity={0.7}
                    onPress={() =>
                      navigation.navigate("UserProfile", {
                        userId: item.user?._id,
                      })
                    }
                  >
                    <Image
                      source={{
                        uri:
                          item.user?.profilePic ||
                          "https://i.pinimg.com/736x/7e/b4/56/7eb4567657b2ff39de528ec948b79797.jpg",
                      }}
                      style={styles.overlayAvatar}
                    />
                    <View>
                      <Text style={styles.overlayUsername}>
                        {item.user?.username || "traveler"}
                      </Text>
                      {/* <Text style={styles.overlayLocation}>
                        {item.bio || "Adventure"}
                      </Text> */}
                    </View>
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.menuBtn}>
                    <Ionicons name="ellipsis-vertical" size={18} color="#fff" />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          );
        }}
      />

      {/* ================= COMMENT MODAL ================= */}
      <Modal
        visible={commentModal}
        animationType="slide"
        transparent
        statusBarTranslucent
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            onPress={() => setCommentModal(false)}
          />
          <View style={styles.sheet}>
            <View style={styles.handle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Comments</Text>
              <TouchableOpacity onPress={() => setCommentModal(false)}>
                <Ionicons name="close" size={24} color="#fff" />
              </TouchableOpacity>
            </View>
            {selectedTrip?.comments?.length === 0 ? (
              <Text style={styles.commentText}>No Comments</Text>
            ) : (
              <FlatList
                data={selectedTrip?.comments || []}
                keyExtractor={(item, i) => item?._id || i.toString()}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => (
                  <View style={styles.commentBox}>
                    <Text style={styles.commentUser}>
                      @{item.user?.username || "user"}
                    </Text>
                    <Text style={styles.commentText}>{item.text}</Text>
                  </View>
                )}
              />
            )}

            <View style={styles.inputRow}>
              <TextInput
                style={styles.input}
                placeholder="Write comment..."
                placeholderTextColor="#64748B"
                value={commentText}
                onChangeText={setCommentText}
              />
              <TouchableOpacity style={styles.sendBtn} onPress={handleComment}>
                <Ionicons name="send" size={18} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0A0E17", // Swapped to an aesthetic true dark background
  },
  loader: {
    flex: 1,
    backgroundColor: "#0A0E17",
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    paddingTop: 60,
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  logo: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  sub: {
    color: "#64748B",
    marginTop: 2,
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: "#111827",
    height: "85%",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 16,
  },
  handle: {
    width: 50,
    height: 5,
    backgroundColor: "#374151",
    borderRadius: 20,
    alignSelf: "center",
    marginBottom: 10,
  },
  commentBox: {
    backgroundColor: "#1E293B",
    padding: 12,
    borderRadius: 14,
    marginBottom: 10,
  },
  commentUser: {
    color: "#3B82F6",
    fontWeight: "700",
  },
  commentText: {
    color: "#E2E8F0",
    marginTop: 2,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
  },
  input: {
    flex: 1,
    backgroundColor: "#1E293B",
    borderRadius: 12,
    padding: 12,
    color: "#fff",
  },
  sendBtn: {
    width: 44,
    height: 44,
    backgroundColor: "#2563EB",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 10,
  },
  modernCard: {
    marginBottom: 24,
    width: WINDOW_WIDTH,
    paddingHorizontal: 16, // 🔥 Adds spacing on left & right sides
  },
  mediaWrapper: {
    borderRadius: 24, // Matches floating card aesthetic
    overflow: "hidden",
    backgroundColor: "#111",
    position: "relative",
    // Premium structural drop-shadow configuration
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  mediaContainer: {
    width: CARD_WIDTH, // Match exact inner card calculation bounds
  },
  modernMedia: {
    width: CARD_WIDTH,
    height: 560,
  },
  playOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.2)",
  },
  indicatorContainer: {
    position: "absolute",
    top: 80,
    right: 18,
    flexDirection: "row",
    zIndex: 10,
    backgroundColor: "rgba(0,0,0,0.5)",
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 12,
  },
  indicatorDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: "rgba(255,255,255,0.4)",
    marginHorizontal: 2.5,
  },
  indicatorDotActive: {
    backgroundColor: "#fff",
    width: 10,
  },
  overlayTop: {
    position: "absolute",
    top: 18,
    left: 18,
    right: 18,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    zIndex: 5,
  },
  userInfo: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  overlayAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    marginRight: 8,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.6)",
  },
  overlayUsername: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 13,
  },
  overlayLocation: {
    color: "#CBD5E1",
    fontSize: 11,
    marginTop: 1,
  },
  menuBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  glassContentCard: {
    position: "absolute",
    bottom: 16,
    left: 16,
    right: 16,
    zIndex: 5,
    padding: 16,
    borderRadius: 20,
    // backgroundColor: "rgba(255, 255, 255, 0.12)", // 🔥 Frosted Glass Effect
    // borderWidth: 1,
    // borderColor: "rgba(255, 255, 255, 0.18)", // Crisp high-fidelity glass edge
  },
  overlayTitle: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "800",
    textShadowColor: "rgba(0, 0, 0, 0.3)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  overlayDesc: {
    color: "#E2E8F0",
    fontSize: 13,
    marginTop: 6,
    lineHeight: 18,
  },
  floatingActions: {
    flexDirection: "row",
    marginTop: 14,
  },
  glassBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 30,
    backgroundColor: "rgba(255, 255, 255, 0.15)", // Translucent interactive targets
    borderWidth: 0.5,
    borderColor: "rgba(255, 255, 255, 0.25)",
    marginRight: 8,
  },
  glassText: {
    color: "#fff",
    marginLeft: 5,
    fontWeight: "600",
    fontSize: 12,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
    alignItems: "center",
  },
  modalTitle: { color: "#fff", fontSize: 20, fontWeight: "700" },
});
