// src/screens/map/MapScreen.tsx

import React, {
  useEffect,
  useState,
} from "react";

import {
  View,
  StyleSheet,
  Text,
} from "react-native";

import MapView, {
  Marker,
  Polyline,
} from "react-native-maps";

import * as Location from "expo-location";

const MapScreen = () => {
  const [location, setLocation] =
    useState<any>(null);

  useEffect(() => {
    getLocation();
  }, []);

  const getLocation = async () => {
    const { status } =
      await Location.requestForegroundPermissionsAsync();

    if (status !== "granted") {
      return;
    }

    const currentLocation =
      await Location.getCurrentPositionAsync(
        {}
      );

    setLocation(
      currentLocation.coords
    );
  };

  const routeCoordinates = [
    {
      latitude: 11.0168,
      longitude: 76.9558,
    },

    {
      latitude: 11.4102,
      longitude: 76.6950,
    },
  ];

  return (
    <View style={styles.container}>
      {location ? (
        <MapView
          style={styles.map}
          initialRegion={{
            latitude: location.latitude,
            longitude: location.longitude,
            latitudeDelta: 0.5,
            longitudeDelta: 0.5,
          }}
        >
          {/* Current Location */}

          <Marker
            coordinate={{
              latitude: location.latitude,
              longitude: location.longitude,
            }}
            title="You"
            description="Current Location"
          />

          {/* Start Marker */}

          <Marker
            coordinate={routeCoordinates[0]}
            title="Start"
            description="Coimbatore"
          />

          {/* End Marker */}

          <Marker
            coordinate={routeCoordinates[1]}
            title="Destination"
            description="Ooty"
          />

          {/* Route Line */}

          <Polyline
            coordinates={routeCoordinates}
            strokeWidth={5}
            strokeColor="#3B82F6"
          />
        </MapView>
      ) : (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>
            Loading Map...
          </Text>
        </View>
      )}
    </View>
  );
};

export default MapScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  map: {
    flex: 1,
  },

  loadingContainer: {
    flex: 1,
    backgroundColor: "#0F172A",
    justifyContent: "center",
    alignItems: "center",
  },

  loadingText: {
    color: "#fff",
    fontSize: 20,
  },
});