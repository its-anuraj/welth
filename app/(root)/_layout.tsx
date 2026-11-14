import { useAuth } from "@clerk/expo";
import { Redirect, Slot } from "expo-router";

export default function RootGroupLayout() {
  const { isSignedIn, isLoaded } = useAuth();

  if (!isLoaded) {
    return null;
  }

  // Only authenticated users can access root routes
  if (!isSignedIn) {
    return <Redirect href="/sign-in" />;
  }

  return <Slot />;
}
