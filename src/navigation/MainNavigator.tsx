// src/navigation/MainNavigator.tsx

import React from "react";

import { createBottomTabNavigator }
from "@react-navigation/bottom-tabs";

import HomeStack from "./HomeStack";

import ReelsScreen
from "../screens/reels/ReelsScreen";

import CreateTripScreen
from "../screens/trip/CreateTripScreen";

import MapScreen
from "../screens/map/MapScreen";

import ProfileScreen
from "../screens/profile/ProfileScreen";

import {
  Ionicons,
  MaterialIcons,
} from "@expo/vector-icons";

const Tab = createBottomTabNavigator();

const MainNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,

        tabBarStyle: {
          backgroundColor: "#111827",
          borderTopWidth: 0,
          height: 65,
        },

        tabBarActiveTintColor: "#3B82F6",
        tabBarInactiveTintColor: "#94A3B8",
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeStack}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="home"
              color={color}
              size={size}
            />
          ),
        }}
      />

      <Tab.Screen
        name="Reels"
        component={ReelsScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons
              name="video-library"
              color={color}
              size={size}
            />
          ),
        }}
      />

      <Tab.Screen
        name="Create"
        component={CreateTripScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="add-circle"
              color={color}
              size={size}
            />
          ),
        }}
      />

      <Tab.Screen
        name="Map"
        component={MapScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="map"
              color={color}
              size={size}
            />
          ),
        }}
      />

      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="person"
              color={color}
              size={size}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

export default MainNavigator;