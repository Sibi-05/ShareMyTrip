import React from "react";

import {
  NavigationContainer,
} from "@react-navigation/native";

import { Provider, useSelector }
from "react-redux";

import { store }
from "./src/redux/store";

import MainNavigator
from "./src/navigation/MainNavigator";

import AuthNavigator
from "./src/navigation/AuthNavigator";

import { RootState }
from "./src/redux/store";

const AppContent = () => {
  const isAuthenticated =
    useSelector(
      (state: RootState) =>
        state.auth.isAuthenticated
    );

  return (
    <NavigationContainer>
      {isAuthenticated ? (
        <MainNavigator />
      ) : (
        <AuthNavigator />
      )}
    </NavigationContainer>
  );
};

export default function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}