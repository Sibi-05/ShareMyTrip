import React, {
  useEffect,
} from "react";

import {
  NavigationContainer,
} from "@react-navigation/native";

import {
  Provider,
  useDispatch,
  useSelector,
} from "react-redux";

import AsyncStorage
from "@react-native-async-storage/async-storage";

import { store }
from "./src/redux/store";

import MainNavigator
from "./src/navigation/MainNavigator";

import AuthNavigator
from "./src/navigation/AuthNavigator";

import {
  RootState,
} from "./src/redux/store";

import {
  setCredentials,
  finishLoading,
} from "./src/redux/slices/authSlice";

import {
  View,
  ActivityIndicator,
} from "react-native";

const AppContent = () => {
  const dispatch = useDispatch();

  const {
    isAuthenticated,
    loading,
  } = useSelector(
    (state: RootState) =>
      state.auth
  );

  useEffect(() => {
    restoreLogin();
  }, []);

  const restoreLogin = async () => {
    try {
      const token =
        await AsyncStorage.getItem(
          "token"
        );

      if (token) {
        dispatch(
          setCredentials({
            user: null,
            token,
          })
        );
      } else {
        dispatch(finishLoading());
      }
    } catch (error) {
      dispatch(finishLoading());
    }
  };

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent:
            "center",
          alignItems: "center",
          backgroundColor:
            "#0F172A",
        }}
      >
        <ActivityIndicator
          size="large"
          color="#3B82F6"
        />
      </View>
    );
  }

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