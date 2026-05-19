import React from "react";

import { createNativeStackNavigator } from "@react-navigation/native-stack";

import EditProfileScreen from "../screens/profile/EditProfileScreen";

import HomeScreen from "../screens/home/HomeScreen";

import TripDetailsScreen from "../screens/trip/TripDetailsScreen";

import UserProfileScreen from "../screens/profile/UserProfileScreen";

const Stack = createNativeStackNavigator();

const HomeStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="HomeScreen" component={HomeScreen} />

      <Stack.Screen name="TripDetails" component={TripDetailsScreen} />

      <Stack.Screen name="EditProfile" component={EditProfileScreen} />

      <Stack.Screen name="UserProfile" component={UserProfileScreen} />
    </Stack.Navigator>
  );
};

export default HomeStack;
