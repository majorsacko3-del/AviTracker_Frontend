import React, { useEffect, useRef, useState } from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native";

import Ionicons from "@expo/vector-icons/Ionicons";
import { useTheme } from "../context/ThemeContext";

export default function VerificationCodeScreen({
  navigation,
  route,
}) {
  const { colors } = useTheme();

  const phone =
    route?.params?.phone ||
    "+223 •• •• •• ••";

  const [otp, setOtp] = useState([
    "",
    "",
    "",
    "",
    "",
    "",
  ]);

  const [timer, setTimer] = useState(60);

  const inputRefs = useRef([]);

  useEffect(() => {
    if (timer <= 0) return;

    const interval = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timer]);

  const handleChange = (value, index) => {
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (
    e,
    index
  ) => {
    if (
      e.nativeEvent.key === "Backspace" &&
      !otp[index] &&
      index > 0
    ) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const resendCode = () => {
    setTimer(60);

    // TODO:
    // Appeler votre API d'envoi SMS ici
  };

  const verifyCode = () => {
    const code = otp.join("");

    if (code.length !== 6) return;

    console.log("Code OTP :", code);

    // TODO:
    // Vérifier le code avec votre backend

    navigation.replace("Home");
  };

  const isCodeComplete =
    otp.join("").length === 6;

  const shadowStyle = {
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  };

  return (
    <TouchableWithoutFeedback
      onPress={Keyboard.dismiss}
    >
      <View
        style={{
          flex: 1,
          backgroundColor:
            colors.background,
        }}
      >
        {/* Back Button */}
        <TouchableOpacity
          onPress={() =>
            navigation.goBack()
          }
          style={{
            position: "absolute",
            top: 55,
            left: 25,
            width: 48,
            height: 48,
            borderRadius: 24,
            backgroundColor:
              colors.card,
            justifyContent: "center",
            alignItems: "center",
            zIndex: 999,
            ...shadowStyle,
          }}
        >
          <Ionicons
            name="arrow-back"
            size={22}
            color={colors.text}
          />
        </TouchableOpacity>

        <View
          style={{
            flex: 1,
            paddingHorizontal: 25,
            paddingTop: 125,
            alignItems: "center",
          }}
        >
          {/* Icon */}
          <View
            style={{
              width: 90,
              height: 90,
              borderRadius: 45,
              backgroundColor: `${colors.primary}15`,
              justifyContent:
                "center",
              alignItems: "center",
              marginBottom: 24,
            }}
          >
            <Ionicons
              name="shield-checkmark"
              size={42}
              color={colors.primary}
            />
          </View>

          {/* Header */}
          <Text
            style={{
              color: colors.text,
              fontSize: 28,
              fontWeight: "bold",
              textAlign: "center",
            }}
          >
            Vérification
          </Text>

          <Text
            style={{
              color: colors.muted,
              fontSize: 15,
              textAlign: "center",
              marginTop: 12,
              lineHeight: 22,
              paddingHorizontal: 10,
            }}
          >
            Entrez le code à 6 chiffres
            envoyé au numéro
          </Text>

          <Text
            style={{
              color: colors.primary,
              fontSize: 16,
              fontWeight: "600",
              marginTop: 8,
            }}
          >
            {phone}
          </Text>

          {/* OTP Inputs */}
          <View
            style={{
              flexDirection: "row",
              justifyContent:
                "space-between",
              width: "100%",
              marginTop: 40,
            }}
          >
            {otp.map(
              (digit, index) => (
                <TextInput
                  key={index}
                  ref={(ref) =>
                    (inputRefs.current[
                      index
                    ] = ref)
                  }
                  value={digit}
                  onChangeText={(
                    value
                  ) =>
                    handleChange(
                      value,
                      index
                    )
                  }
                  onKeyPress={(e) =>
                    handleKeyPress(
                      e,
                      index
                    )
                  }
                  keyboardType="number-pad"
                  maxLength={1}
                  textAlign="center"
                  style={{
                    width: 48,
                    height: 58,
                    borderRadius: 14,
                    backgroundColor:
                      colors.card,
                    color: colors.text,
                    fontSize: 22,
                    fontWeight: "bold",
                    ...shadowStyle,
                  }}
                />
              )
            )}
          </View>

          {/* Timer */}
          <View
            style={{
              marginTop: 35,
              alignItems: "center",
            }}
          >
            {timer > 0 ? (
              <>
                <Text
                  style={{
                    color:
                      colors.muted,
                    fontSize: 14,
                  }}
                >
                  Renvoyer le code dans
                </Text>

                <Text
                  style={{
                    color:
                      colors.primary,
                    fontSize: 20,
                    fontWeight:
                      "bold",
                    marginTop: 6,
                  }}
                >
                  00:
                  {timer
                    .toString()
                    .padStart(
                      2,
                      "0"
                    )}
                </Text>
              </>
            ) : (
              <TouchableOpacity
                onPress={
                  resendCode
                }
              >
                <Text
                  style={{
                    color:
                      colors.primary,
                    fontWeight:
                      "600",
                    fontSize: 15,
                  }}
                >
                  Renvoyer le code
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Verify Button */}
        <TouchableOpacity
          onPress={verifyCode}
          disabled={!isCodeComplete}
          style={{
            position: "absolute",
            left: 25,
            right: 25,
            bottom: 30,
            backgroundColor:
              isCodeComplete
                ? colors.primary
                : colors.muted,
            paddingVertical: 16,
            borderRadius: 16,
            alignItems: "center",
            justifyContent:
              "center",
            shadowColor:
              colors.primary,
            shadowOffset: {
              width: 0,
              height: 6,
            },
            shadowOpacity: 0.25,
            shadowRadius: 10,
            elevation: 6,
          }}
        >
          <Text
            style={{
              color: "#FFFFFF",
              fontWeight: "bold",
              fontSize: 16,
            }}
          >
            Vérifier
          </Text>
        </TouchableOpacity>
      </View>
    </TouchableWithoutFeedback>
  );
}