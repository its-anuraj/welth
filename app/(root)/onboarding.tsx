import React from "react";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function onboarding() {
  return (
    <SafeAreaView className="flex-1 bg-brand-body" edges={["top"]}>
      <View>
        <Text>onboarding Screen</Text>
      </View>
    </SafeAreaView>
  );
}
