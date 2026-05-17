import React from "react";

import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

const TripDetailsScreen = () => {
  return (
    <ScrollView style={styles.container}>
      <Image
        source={{
          uri: "https://images.unsplash.com/photo-1506744038136-46273834b3fb",
        }}
        style={styles.image}
      />

      <View style={styles.content}>
        <Text style={styles.title}>
          Ooty Bike Ride
        </Text>

        <View style={styles.routeContainer}>
          <Ionicons
            name="location"
            size={20}
            color="#3B82F6"
          />

          <Text style={styles.route}>
            Coimbatore → Ooty
          </Text>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>
              120 KM
            </Text>

            <Text style={styles.statLabel}>
              Distance
            </Text>
          </View>

          <View style={styles.statBox}>
            <Text style={styles.statValue}>
              5 HRS
            </Text>

            <Text style={styles.statLabel}>
              Duration
            </Text>
          </View>

          <View style={styles.statBox}>
            <Text style={styles.statValue}>
              ₹1500
            </Text>

            <Text style={styles.statLabel}>
              Budget
            </Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>
          Description
        </Text>

        <Text style={styles.description}>
          Amazing ride through mountain roads
          with beautiful viewpoints, tea
          estates, and cold weather. Perfect
          destination for weekend bikers.
        </Text>

        <View style={styles.actionContainer}>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons
              name="heart-outline"
              size={24}
              color="#fff"
            />

            <Text style={styles.actionText}>
              2.4K Likes
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <Ionicons
              name="chatbubble-outline"
              size={24}
              color="#fff"
            />

            <Text style={styles.actionText}>
              Comments
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

export default TripDetailsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0F172A",
  },

  image: {
    width: "100%",
    height: 320,
  },

  content: {
    padding: 20,
  },

  title: {
    color: "#fff",
    fontSize: 30,
    fontWeight: "bold",
  },

  routeContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
  },

  route: {
    color: "#CBD5E1",
    fontSize: 17,
    marginLeft: 5,
  },

  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 25,
  },

  statBox: {
    backgroundColor: "#1E293B",
    width: "30%",
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: "center",
  },

  statValue: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },

  statLabel: {
    color: "#94A3B8",
    marginTop: 6,
  },

  sectionTitle: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "600",
    marginTop: 30,
    marginBottom: 12,
  },

  description: {
    color: "#CBD5E1",
    fontSize: 16,
    lineHeight: 28,
  },

  actionContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 35,
    marginBottom: 40,
  },

  actionButton: {
    backgroundColor: "#1E293B",
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 22,
    borderRadius: 16,
  },

  actionText: {
    color: "#fff",
    marginLeft: 10,
    fontSize: 16,
    fontWeight: "600",
  },
});