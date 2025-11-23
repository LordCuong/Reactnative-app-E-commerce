// OrderSuccessScreen.tsx
import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import LottieView from "lottie-react-native";

import animationSuccess from "../../assets/images/paysuceesani.json";

export default function CheckOutCompl({ navigation }: { navigation: any }) {
  return (
    <View style={styles.container}>
      {animationSuccess && animationSuccess.layers ? (
        <LottieView
          source={animationSuccess}
          autoPlay
          loop={false}
          style={{ width: 250, height: 250 }}
          
        />
      ) : (
        <Text>Animation load failed</Text>
      )}

      <Text style={styles.title}>Đặt hàng thành công!</Text>
      <Text style={styles.subtitle}>
        Cảm ơn bạn đã mua sắm. Chúng tôi sẽ giao hàng sớm nhất.
      </Text>
      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate("Home")}
      >
        <Text style={styles.buttonText}>Quay lại trang chủ</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", justifyContent: "center", alignItems: "center" },
  title: { fontSize: 22, fontWeight: "bold", marginTop: 20, color: "#000" },
  subtitle: { fontSize: 16, color: "#666", textAlign: "center", marginTop: 8, paddingHorizontal: 40 },
  button: { marginTop: 30, backgroundColor: "#000", paddingHorizontal: 24, paddingVertical: 14, borderRadius: 8 },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
}
);