import React from "react";

import { createNativeStackNavigator }
from "@react-navigation/native-stack";

import HomeScreen from "../screens/home/HomeScreen";

import TripDetailsScreen
from "../screens/trip/TripDetailsScreen";

const Stack = createNativeStackNavigator();

const HomeStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen
        name="HomeScreen"
        component={HomeScreen}
      />

      <Stack.Screen
        name="TripDetails"
        component={TripDetailsScreen}
      />
    </Stack.Navigator>
  );
};

export default HomeStack;