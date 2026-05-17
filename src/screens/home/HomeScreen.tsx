// src/screens/home/HomeScreen.tsx

import React from "react";

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
} from "react-native";

const trips = [
  {
    id: "1",
    title: "Ooty Ride",
    from: "Coimbatore",
    to: "Ooty",
    image:
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb",
  },
  {
    id: "2",
    title: "Kerala Trip",
    from: "Pollachi",
    to: "Munnar",
    image:
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee",
  },
];

const HomeScreen = ({ navigation }: any) => {
  return (
    <View style={styles.container}>
      <Text style={styles.header} >
        ShareMyTrip
      </Text>

      <FlatList
        data={trips}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            activeOpacity={0.9}
            onPress={() =>
              navigation.navigate(
                "TripDetails"
              )
            }
          >
            <Image
              source={{ uri: item.image }}
              style={styles.image}
            />

            <View style={styles.content}>
              <Text style={styles.title}>
                {item.title}
              </Text>

              <Text style={styles.route}>
                {item.from} → {item.to}
              </Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

export default HomeScreen;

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

  card: {
    backgroundColor: "#1E293B",
    borderRadius: 18,
    marginBottom: 20,
    overflow: "hidden",
  },

  image: {
    width: "100%",
    height: 220,
  },

  content: {
    padding: 15,
  },

  title: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "600",
  },

  route: {
    color: "#94A3B8",
    marginTop: 5,
    fontSize: 16,
  },
});