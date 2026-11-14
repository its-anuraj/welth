import { useAuth, useUser } from "@clerk/expo";
import { useRouter } from "expo-router";
import { Alert, Text, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ProfileScreen() {
  const { user } = useUser();
  const router = useRouter();

  const { signOut } = useAuth();

  const handleSignOut = () => {
    Alert.alert("Sign Out", "Are your sure you want to sign out?", [
      { text: "cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          await signOut();
          router.replace("/sign-in");
        },
      },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-brand-body" edges={["top"]}>
      <TouchableOpacity>
        <Text onPress={signOut}>Log Out</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}
