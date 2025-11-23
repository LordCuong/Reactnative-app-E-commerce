import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import dayjs from "dayjs";
import axios from "axios";
import { GET_ID, GET_IMG, POST_ADD } from '../Api/APIService';
import { handleVNPayPayment } from '../../backend/VNPAY';

type NavigationProp = NativeStackNavigationProp<any>;

type CartItemType = {
  id: number;
  productId: number;
  productName: string;
  description: string;
  price: number;
  specialPrice?: number;
  quantity: number;
  image: string;
  categoryId?: number;
  categoryName?: string;
};

const API_BASE_URL = process.env.API_BASE_URL || "http://10.17.8.233:8080";

export default function CheckoutScreen() {
  const [paymentMethod, setPaymentMethod] = useState("");
  const [cartItems, setCartItems] = useState<CartItemType[]>([]);
  const [loading, setLoading] = useState(true);
  const [address, setAddress] = useState("Địa chỉ giao hàng mặc định");
  const [note, setNote] = useState("");
  const navigation = useNavigation<NavigationProp>();

  // Load giỏ hàng
  const loadCartItems = async () => {
    try {
      setLoading(true);

      // 👉 Ưu tiên lấy từ AsyncStorage
      const localCart = await AsyncStorage.getItem("cart-items");
      if (localCart) {
        setCartItems(JSON.parse(localCart));
        setLoading(false);
        return;
      }

      // Nếu không có thì mới fallback API
      const storedEmail = await AsyncStorage.getItem("user-email");
      if (!storedEmail) {
        setCartItems([]);
        setLoading(false);
        return;
      }
      const userResponse = await GET_ID("public/users/email", encodeURIComponent(storedEmail));
      if (!userResponse.data || !userResponse.data.cart) {
        setCartItems([]);
        setLoading(false);
        return;
      }

      const cartId = userResponse.data.cart.cartId;
      await AsyncStorage.setItem("cartId", String(cartId));

      const cartResponse = await GET_ID(
        `public/users/${encodeURIComponent(storedEmail)}/carts`,
        cartId
      );

      if (cartResponse.data && cartResponse.data.products) {
        setCartItems(cartResponse.data.products.map((p: any) => ({ ...p, quantity: 1 }))); // default = 1
      } else {
        setCartItems([]);
      }
    } catch (error) {
      console.error("❌ Error loading cart items:", error);
      setCartItems([]);
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    loadCartItems();
  }, []);

  const subtotal = cartItems.reduce((sum, p) => {
    const price = p.specialPrice && p.specialPrice < p.price ? p.specialPrice : p.price;
    return sum + price * p.quantity;
  }, 0);

  // ======== HANDLE CHECKOUT ==========
  const handleCheckout = async () => {
    if (!address.trim()) {
      Alert.alert("Thông báo", "Vui lòng nhập địa chỉ giao hàng.");
      return;
    }
    if (!paymentMethod) {
      Alert.alert("Thông báo", "Vui lòng chọn phương thức thanh toán.");
      return;
    }
    if (cartItems.length === 0) {
      Alert.alert("Lỗi", "Giỏ hàng trống.");
      return;
    }

    try {
      setLoading(true);
      const [token, email, cartId] = await Promise.all([
        AsyncStorage.getItem("token"),
        AsyncStorage.getItem("user-email"),
        AsyncStorage.getItem("cartId"),
      ]);

      if (!email || !token || !cartId) {
        Alert.alert("Lỗi", "Không tìm thấy thông tin giỏ hàng hoặc người dùng.");
        return;
      }

      const orderItems = cartItems.map((item) => ({
        product: {
          productId: item.id,
          productName: item.productName,
          image: item.image,
          description: item.description,
          quantity: item.quantity,
          price: item.price,
          discount: 0,
          specialPrice: item.specialPrice || item.price,
          category: {
            categoryId: item.categoryId || 0,
            categoryName: item.categoryName || "",
          },
        },
        quantity: item.quantity,
        discount: 0,
        orderedProductPrice: item.price,
      }));

      // ====== VNPay ======
      if (paymentMethod === "vnpay") {
        const vnpayResult = await handleVNPayPayment(cartItems, navigation);
        if (vnpayResult?.success) {
          await axios.post(
            `${API_BASE_URL}/api/public/users/${email}/carts/${cartId}/payments/VNPay/order`,
            {
              address,
              note,
              orderItems,
              orderDate: dayjs().format("YYYY-MM-DD"),
              payment: { paymentMethod: "VNPay" },
              totalAmount: subtotal,
            },
            { headers: { Authorization: `Bearer ${token}` } }
          );

          await AsyncStorage.removeItem("cart-items");
          // await AsyncStorage.removeItem("cartId");

          Alert.alert("Thành công", "Đơn hàng đã được tạo!");
          navigation.navigate("CheckOutCompl");
        } else {
          Alert.alert("Thanh toán thất bại", vnpayResult?.error);
          navigation.goBack();
        }
        return;
      }

      // ====== COD ======
      const payload = {
        address,
        note,
        orderItems,
        orderDate: dayjs().format("YYYY-MM-DD"),
        payment: { paymentMethod },
        totalAmount: subtotal,
      };
      const endpoint = `public/users/${encodeURIComponent(email)}/carts/${cartId}/payments/${paymentMethod}/order`;
      await POST_ADD(endpoint, payload);

      await AsyncStorage.removeItem("cart-items");
      // await AsyncStorage.removeItem("cartId");

      Alert.alert("Thành công", "Đơn hàng đã được tạo!");
      navigation.navigate("CheckOutCompl");
    } catch (error: any) {
      console.error("Checkout error:", error);
      Alert.alert("Lỗi", error.message || "Không thể đặt hàng");
    } finally {
      setLoading(false);
    }
  };

  // ====== UI ======
  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#8B5CF6" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Thanh toán</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Content */}
      <ScrollView contentContainerStyle={styles.scrollContent} style={{ flex: 1 }}>
        <Text style={styles.title}>XÁC NHẬN ĐƠN HÀNG</Text>

        {cartItems.map((p) => (
          <View key={p.id} style={styles.productRow}>
            <Image
              source={{ uri: GET_IMG("products", p.image) }}
              style={styles.productImage}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.productName}>{p.productName}</Text>
              <Text style={styles.productDesc}>{p.description}</Text>
              <Text style={styles.productDetail}>Số lượng: {p.quantity}</Text>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text style={styles.productPrice}>
                {(
                  p.specialPrice && p.specialPrice < p.price
                    ? p.specialPrice
                    : p.price
                ).toLocaleString()} đ
              </Text>
              {p.specialPrice && p.specialPrice < p.price && (
                <Text style={styles.oldPrice}>{p.price.toLocaleString()} đ</Text>
              )}
            </View>
          </View>
        ))}

        <View style={styles.summary}>
          <Text style={styles.summaryText}>
            Tạm tính ({cartItems.length} sản phẩm)
          </Text>
          <Text style={styles.summaryText}>{subtotal.toLocaleString()} đ</Text>
        </View>
        <View style={styles.summary}>
          <Text style={styles.summaryText}>Phí vận chuyển</Text>
          <Text style={styles.summaryText}>Miễn phí</Text>
        </View>

        {/* Payment methods */}
        <View style={styles.paymentSection}>
          <Text style={styles.paymentLabel}>Phương thức thanh toán:</Text>

          <TouchableOpacity
            style={[styles.paymentOption, paymentMethod === "vnpay" && styles.selectedOption]}
            onPress={() => setPaymentMethod("vnpay")}
          >
            <Text style={paymentMethod === "vnpay" ? styles.selectedText : styles.optionText}>
              Thanh toán qua VNPAY
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.paymentOption, paymentMethod === "cod" && styles.selectedOption]}
            onPress={() => setPaymentMethod("cod")}
          >
            <Text style={paymentMethod === "cod" ? styles.selectedText : styles.optionText}>
              Thanh toán khi nhận hàng
            </Text>
          </TouchableOpacity>

          {/* 👇 Nếu chọn COD thì hiện ô nhập địa chỉ */}
          {paymentMethod === "cod" && (
            <View style={styles.addressContainer}>
              <Text style={styles.addressLabel}>Địa chỉ giao hàng *</Text>
              <TextInput
                style={styles.addressInput}
                placeholder="Nhập địa chỉ giao hàng"
                value={address}
                onChangeText={setAddress}
              />
            </View>
          )}
        </View>
      </ScrollView>
      {/* Footer */}
      <View style={styles.footer}>
        <View style={styles.totalRow}>
          <Text style={styles.totalText}>Tổng cộng</Text>
          <Text style={styles.totalText}>{subtotal.toLocaleString()} đ</Text>
        </View>
        <TouchableOpacity style={styles.checkoutButton} onPress={handleCheckout}>
          <Text style={styles.checkoutButtonText}>THANH TOÁN</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
// ... styles giữ nguyên như cũ
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#8B5CF6',
    paddingHorizontal: 12,
    paddingVertical: 14,
    justifyContent: 'space-between',
  },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  scrollContent: { padding: 16 },
  title: { fontSize: 18, fontWeight: 'bold', marginBottom: 16, textAlign: 'center' },
  productRow: { flexDirection: 'row', marginBottom: 16 },
  productImage: { width: 70, height: 70, borderRadius: 8, marginRight: 12 },
  productName: { fontSize: 16, fontWeight: 'bold' },
  productDesc: { fontSize: 14, color: '#666' },
  productDetail: { fontSize: 12, color: '#999', marginTop: 4 },
  productPrice: { fontSize: 14, fontWeight: 'bold', color: '#8B5CF6' },
  oldPrice: { fontSize: 12, color: '#999', textDecorationLine: 'line-through' },
  summary: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  summaryText: { fontSize: 14 },
  paymentSection: { marginTop: 20 },
  paymentLabel: { fontSize: 15, fontWeight: 'bold', marginBottom: 8 },
  paymentOption: {
    padding: 12,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    marginBottom: 8,
  },
  selectedOption: { borderColor: '#8B5CF6', backgroundColor: '#f3e8ff' },
  optionText: { fontSize: 14, color: '#333' },
  selectedText: { fontSize: 14, color: '#A020F0', fontWeight: 'bold' },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    borderTopWidth: 1,
    paddingTop: 8,
    borderTopColor: '#ddd',
  },
  totalText: { fontSize: 16, fontWeight: 'bold' },
  checkoutButton: {
    backgroundColor: '#8B5CF6',
    padding: 16,
    alignItems: 'center',
    marginTop: 20,
    borderRadius: 8,
  },
  checkoutButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  footer: {
    borderTopWidth: 1,
    borderColor: "#ddd",
    padding: 15,
    backgroundColor: "#fff",
  },
  addressContainer: {
  marginTop: 10,
  padding: 10,
  backgroundColor: "#f9f9f9",
  borderRadius: 8,
},
addressLabel: {
  fontSize: 14,
  fontWeight: "600",
  marginBottom: 6,
  color: "#333",
},
addressInput: {
  borderWidth: 1,
  borderColor: "#ccc",
  borderRadius: 6,
  paddingHorizontal: 12,
  paddingVertical: 8,
  fontSize: 14,
  backgroundColor: "#fff",
},

});
