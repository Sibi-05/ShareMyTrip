import React from "react";
import { View, Text, StyleSheet } from "react-native";

const ReelsScreen = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Reels Screen</Text>
    </View>
  );
};

export default ReelsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0F172A",
    justifyContent: "center",
    alignItems: "center",
  },

  text: {
    color: "#fff",
    fontSize: 24,
  },
});