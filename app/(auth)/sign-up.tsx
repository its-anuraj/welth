import { useAuth, useSignUp } from "@clerk/expo";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useRouter } from "expo-router";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { codeSchema, signUpSchema } from "../../lib/schemas/auth";

import React from "react";
import type { signUpFormValues } from "../../lib/schemas/auth";

export default function SignUpScreen() {
  const { signUp, errors, fetchStatus } = useSignUp();
  const { isSignedIn } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [localError, setLocalError] = useState("");
  const [isResending, setIsResending] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  const isLoading = fetchStatus === "fetching";

  // Signup form
  const {
    control,
    handleSubmit,
    reset: resetSignupForm,
    formState: { errors: formErrors },
  } = useForm<signUpFormValues>({
    resolver: zodResolver(signUpSchema),
    mode: "onBlur",
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
    },
  });

  // Email verification form
  const {
    control: codeControl,
    handleSubmit: handleCodeSubmit,
    reset: resetCodeForm,
    formState: { errors: codeErrors },
  } = useForm<{ code: string }>({
    resolver: zodResolver(codeSchema),
    mode: "onBlur",
    defaultValues: {
      code: "",
    },
  });

  // Create account
  const onSignUpPress = async (values: signUpFormValues) => {
    try {
      setLocalError("");
      setEmail(values.email);

      const { error } = await signUp.password({
        emailAddress: values.email,
        password: values.password,
        firstName: values.firstName,
        lastName: values.lastName,
      });

      if (error) {
        console.error("Signup error:", error);
        setLocalError("Unable to create account. Please try again.");
        return;
      }

      const result = await signUp.verifications.sendEmailCode();

      if (result.error) {
        console.error("Email verification error:", result.error);
        setLocalError("Unable to send verification code. Please try again.");
      }
    } catch (error) {
      console.error("Signup failed:", error);
      setLocalError("Something went wrong. Please try again.");
    }
  };

  // Verify email
  const onVerifyPress = async ({ code }: { code: string }) => {
    try {
      setLocalError("");

      const { error } = await signUp.verifications.verifyEmailCode({ code });

      if (error) {
        console.error("Verification error:", error);
        setLocalError("Invalid verification code. Please try again.");
        return;
      }

      if (signUp.status === "complete") {
        await signUp.finalize({
          navigate: ({ session, decorateUrl }) => {
            if (session?.currentTask) return;

            router.replace(decorateUrl("/") as any);
          },
        });
      } else {
        console.error("Sign-up attempt not complete:", signUp.status);

        setLocalError("Verification is not complete. Please try again.");
      }
    } catch (error) {
      console.error("Verification failed:", error);
      setLocalError("Verification failed. Please try again.");
    }
  };

  // Resend verification code
  const onResendCode = async () => {
    try {
      setLocalError("");
      setIsResending(true);

      const { error } = await signUp.verifications.sendEmailCode();

      if (error) {
        console.error("Resend error:", error);
        setLocalError("Unable to resend code. Please try again.");
      }
    } catch (error) {
      console.error("Failed to resend code:", error);
      setLocalError("Something went wrong while resending the code.");
    } finally {
      setIsResending(false);
    }
  };

  // Reset signup process
  const onStartOver = async () => {
    try {
      setIsResetting(true);
      setLocalError("");

      await signUp.reset();

      setEmail("");
      resetSignupForm();
      resetCodeForm();
    } catch (error) {
      console.error("Reset failed:", error);
      setLocalError("Unable to restart signup. Please try again.");
    } finally {
      setIsResetting(false);
    }
  };

  // Already authenticated
  if (signUp.status === "complete" || isSignedIn) {
    return null;
  }

  // Email verification screen
  if (
    signUp.status === "missing_requirements" &&
    signUp.unverifiedFields.includes("email_address") &&
    signUp.missingFields.length === 0
  ) {
    return (
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1 bg-brand-body"
      >
        <View className="flex-1 justify-center px-6 -mt-16">
          <Image
            source={require("../../assets/images/welth.png")}
            className="w-36 h-16 mb-8"
            resizeMode="contain"
          />

          <Text className="text-3xl font-bold text-[#1A1D26] mb-2 leading-tight">
            Verify your account
          </Text>

          <Text className="text-brand-text-muted text-base mb-8">
            We sent a code to {email}
          </Text>

          <Controller
            control={codeControl}
            name="code"
            render={({ field: { value, onChange } }) => (
              <TextInput
                className="border border-[#E8E6DF] bg-white rounded-xl px-4 py-3 mb-2 text-[#1A1D26]"
                placeholder="Enter verification code"
                placeholderTextColor="#8A8D96"
                value={value}
                onChangeText={onChange}
                keyboardType="number-pad"
                autoComplete="one-time-code"
              />
            )}
          />

          {codeErrors.code && (
            <Text className="text-brand-coral mb-4 text-sm">
              {codeErrors.code.message}
            </Text>
          )}

          {errors.fields.code && (
            <Text className="text-brand-coral mb-4 text-sm">
              {errors.fields.code.message}
            </Text>
          )}

          {localError !== "" && (
            <Text className="text-brand-coral mb-4 text-sm">{localError}</Text>
          )}

          <TouchableOpacity
            onPress={() => {
              void handleCodeSubmit(onVerifyPress)();
            }}
            disabled={isLoading || isResending || isResetting}
            className="w-full bg-brand-blue py-4 rounded-xl items-center mb-4"
          >
            {isLoading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white font-semibold text-base">Verify</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              void onResendCode();
            }}
            disabled={isResending || isLoading || isResetting}
            className="py-2"
          >
            {isResending ? (
              <ActivityIndicator color="#2563EB" />
            ) : (
              <Text className="text-brand-blue text-sm">I need a new code</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              void onStartOver();
            }}
            disabled={isResetting || isLoading}
            className="py-2"
          >
            <Text className="text-brand-blue text-sm">
              {isResetting ? "Starting over..." : "Start over"}
            </Text>
          </TouchableOpacity>

          {/* Clerk bot protection */}
          <View nativeID="clerk-captcha" />
        </View>
      </KeyboardAvoidingView>
    );
  }

  // Signup screen
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-brand-body"
    >
      <View className="flex-1 justify-center px-6 -mt-16">
        <Image
          source={require("../../assets/images/welth.png")}
          className="w-36 h-16 mb-8"
          resizeMode="contain"
        />

        <Text className="text-3xl font-bold text-[#1A1D26] mb-2 leading-tight">
          Create account
        </Text>

        <Text className="text-brand-text-muted text-base mb-8">
          Track your money, powered by AI
        </Text>

        {/* First name and last name */}
        <View className="flex-row gap-3 mb-2">
          <Controller
            control={control}
            name="firstName"
            render={({ field: { value, onChange } }) => (
              <TextInput
                className="flex-1 border border-[#E8E6DF] bg-white rounded-xl px-4 py-3 text-[#1A1D26]"
                placeholder="First name"
                placeholderTextColor="#8A8D96"
                value={value}
                onChangeText={onChange}
                autoCapitalize="words"
                autoComplete="given-name"
              />
            )}
          />

          <Controller
            control={control}
            name="lastName"
            render={({ field: { value, onChange } }) => (
              <TextInput
                className="flex-1 border border-[#E8E6DF] bg-white rounded-xl px-4 py-3 text-[#1A1D26]"
                placeholder="Last name"
                placeholderTextColor="#8A8D96"
                value={value}
                onChangeText={onChange}
                autoCapitalize="words"
                autoComplete="family-name"
              />
            )}
          />
        </View>

        {(formErrors.firstName || formErrors.lastName) && (
          <Text className="text-brand-coral mb-4 text-sm">
            {formErrors.firstName?.message || formErrors.lastName?.message}
          </Text>
        )}

        {/* Email */}
        <Controller
          control={control}
          name="email"
          render={({ field: { value, onChange } }) => (
            <TextInput
              className="border border-[#E8E6DF] bg-white rounded-xl px-4 py-3 mb-2 text-[#1A1D26]"
              placeholder="Email Address"
              placeholderTextColor="#8A8D96"
              value={value}
              onChangeText={onChange}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              autoComplete="email"
            />
          )}
        />

        {formErrors.email && (
          <Text className="text-brand-coral mb-4 text-sm">
            {formErrors.email.message}
          </Text>
        )}

        {errors.fields.emailAddress && (
          <Text className="text-brand-coral mb-4 text-sm">
            {errors.fields.emailAddress.message}
          </Text>
        )}

        {/* Password */}
        <Controller
          control={control}
          name="password"
          render={({ field: { value, onChange } }) => (
            <TextInput
              className="border border-[#E8E6DF] bg-white rounded-xl px-4 py-3 mb-2 text-[#1A1D26]"
              placeholder="Password"
              placeholderTextColor="#8A8D96"
              value={value}
              onChangeText={onChange}
              secureTextEntry
              autoCapitalize="none"
              autoComplete="new-password"
            />
          )}
        />

        {formErrors.password && (
          <Text className="text-brand-coral mb-4 text-sm">
            {formErrors.password.message}
          </Text>
        )}

        {errors.fields.password && (
          <Text className="text-brand-coral mb-4 text-sm">
            {errors.fields.password.message}
          </Text>
        )}

        {localError !== "" && (
          <Text className="text-brand-coral mb-4 text-sm">{localError}</Text>
        )}

        {/* Signup button */}
        <TouchableOpacity
          onPress={() => {
            void handleSubmit(onSignUpPress)();
          }}
          disabled={isLoading || isResending || isResetting}
          className="w-full bg-brand-blue py-4 rounded-xl items-center mb-4"
        >
          {isLoading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white font-semibold text-base">Sign Up</Text>
          )}
        </TouchableOpacity>

        {/* Sign in link */}
        <View className="flex-row justify-center">
          <Text className="text-brand-text-muted">
            Already have an account?{" "}
          </Text>

          <Link href="/sign-in">
            <Text className="text-brand-blue font-semibold">Sign In</Text>
          </Link>
        </View>

        {/* Clerk bot protection */}
        <View nativeID="clerk-captcha" />
      </View>
    </KeyboardAvoidingView>
  );
}
