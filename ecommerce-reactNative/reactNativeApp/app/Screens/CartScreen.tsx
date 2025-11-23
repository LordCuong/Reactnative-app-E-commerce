import { Ionicons } from '@expo/vector-icons';
import {
  Alert,
  Image,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { GET_ID, DELETE_ID, PUT_EDIT, GET_IMG } from "../Api/APIService";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { GestureHandlerRootView, RectButton, Swipeable } from 'react-native-gesture-handler';
type CartItemType = {
  id: number;
  productId: number;
  productName: string;
  description: string;
  price: number;
  specialPrice?: number;
  quantity: number;
  image: string;
};
const CartScreen = ({ navigation }: { navigation: any }) => {
  const [voucherCode, setVoucherCode] = useState("");
  const [cartItems, setCartItems] = useState<CartItemType[]>([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState<string | null>(null);
  // Trong CartScreen
  const loadCartItems = async () => {
    try {
      setLoading(true);
      const storedEmail = await AsyncStorage.getItem("user-email");
      if (!storedEmail) {
        setCartItems([]);
        setLoading(false);
        return;
      }
      setEmail(storedEmail);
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
        // 👇 Gán quantity = 1 mặc định
        setCartItems(cartResponse.data.products.map((p: any) => ({ ...p, quantity: 1 })));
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

  // Hàm tăng/giảm số lượng
const updateQuantity = async (productId: number, newQuantity: number) => {
  setCartItems((prev) => {
    const updated = prev.map((item) =>
      item.productId === productId
        ? { ...item, quantity: newQuantity > 0 ? newQuantity : 1 }
        : item
    );
    AsyncStorage.setItem("cart-items", JSON.stringify(updated)); // 👈 lưu vào storage
    return updated;
  });
};
  useEffect(() => {
    loadCartItems();
  }, []);
  useEffect(() => {
    const unsubscribe = navigation?.addListener("focus", () => {
      loadCartItems();
    });
    return unsubscribe;
  }, [navigation]);
  const removeItem = async (productId: number) => {
    try {
      const email = await AsyncStorage.getItem('user-email');
      const cartId = await AsyncStorage.getItem('cartId');
      if (!email || !cartId) {
        Alert.alert('Lỗi', 'Không tìm thấy thông tin giỏ hàng');
        return;
      }
      const endpoint = `public/carts/${cartId}/product`; // giống code cũ
      await DELETE_ID(endpoint, productId);
      setCartItems(prev => prev.filter(item => item.productId !== productId));
    } catch (error: any) {
      console.error('Error removing item:', error);
      if (error.response?.status === 401) {
        Alert.alert(
          'Phiên đăng nhập đã hết hạn',
          'Vui lòng thử lại hoặc đăng nhập lại nếu cần.',
          [
            { text: 'Thử lại', onPress: () => removeItem(productId) },
            {
              text: 'Đăng nhập lại',
              onPress: async () => {
                await AsyncStorage.multiRemove(['token', 'user-email', 'cart-id']);
                navigation.navigate('Login');
              }
            },
            { text: 'Hủy', style: 'cancel' }
          ]
        );
      } else {
        Alert.alert('Lỗi', 'Không thể xóa sản phẩm. Vui lòng thử lại.');
        loadCartItems();
      }
    }
  };
const subtotal = cartItems.reduce((sum, item) => {
    const price = item.specialPrice && item.specialPrice < item.price ? item.specialPrice : item.price;
    return sum + (price * item.quantity);
  }, 0);

  const shipping = subtotal > 500 ? 0 : 25;
  const total = subtotal + shipping;
  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  if (!loading && cartItems.length === 0) {
    return (
      <GestureHandlerRootView style={styles.container}>
        <Text style={{ padding: 20 }}>Giỏ hàng trống...</Text>
      </GestureHandlerRootView>
    );
  }
  return (
    <GestureHandlerRootView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#8B5CF6" />
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Giỏ hàng {itemCount}</Text>
        <TouchableOpacity>
          <Text style={styles.editButton}>Sửa</Text>
        </TouchableOpacity>
      </View>

      {/* Product List */}
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.productList}>
          {cartItems.map((item) => (
            <CartItem
              key={item.id}
              image={{ uri: GET_IMG("products", item.image) }}
              name={item.productName}
              description={item.description}
              currentPrice={`$${item.price}`}
              originalPrice={item.specialPrice ? `$${item.specialPrice}` : ""}
              quantity={item.quantity}
              onDelete={() => removeItem(item.productId)}
              onQuantityChange={(newQty) => updateQuantity(item.productId, newQty)}
            />
          ))}       
           </View>
      </ScrollView>

      {/* Bottom Section */}
      <View style={styles.fixedBottom}>
        {/* Voucher */}
        <View style={styles.voucherSection}>
          <View style={styles.voucherContainer}>
            <TextInput
              style={styles.voucherInput}
              placeholder="Thẻ giảm giá"
              value={voucherCode}
              onChangeText={setVoucherCode}
            />
            <TouchableOpacity style={styles.applyButton}>
              <Text style={styles.applyButtonText}>Áp dụng</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Order Summary */}
        <View style={styles.orderSummary}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>
              Tổng ({cartItems.length} sản phẩm)
            </Text>
            <Text style={styles.summaryValue}>${subtotal.toFixed(2)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Phí vận chuyển</Text>
            {shipping === 0 ? (
              <Text style={styles.freeShipping}>FREE</Text>
            ) : (
              <Text style={styles.summaryValue}>${shipping}</Text>
            )}
          </View>
          <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Tổng tiền</Text>
            <Text style={styles.totalValue}>${total.toFixed(2)}</Text>
          </View>
        </View>

        {/* Checkout */}
        <View style={styles.checkoutContainer}>
          <TouchableOpacity style={styles.checkoutButton} onPress={() => navigation.navigate("CheckOutScreen")} >
            <Text style={styles.checkoutButtonText}>THANH TOÁN</Text>
          </TouchableOpacity>
        </View>
      </View>
    </GestureHandlerRootView>
  );
};

// Cart Item Component
const CartItem: React.FC<{
  image: any;
  name: string;
  description: string;
  currentPrice: string;
  originalPrice?: string;
  quantity: number;
  onDelete: () => void;
  onQuantityChange: (newQty: number) => void; // thêm prop
}> = ({
  image,
  name,
  description,
  currentPrice,
  originalPrice,
  quantity,
  onDelete,
  onQuantityChange,
}) => {

    // Render khi vuốt sang trái
    const renderRightActions = () => (
      <RectButton
        style={{
          backgroundColor: "#FF6B6B",
          justifyContent: "center",
          alignItems: "flex-end",
          paddingHorizontal: 20,
          flex: 1,
        }}
        onPress={onDelete}
      >
        <Ionicons name="trash-outline" size={24} color="#fff" />
      </RectButton>
    );

    // Render khi vuốt sang phải
    const renderLeftActions = () => (
      <RectButton
        style={{
          backgroundColor: "#FF6B6B",
          justifyContent: "center",
          paddingHorizontal: 20,
          flex: 1,
        }}
        onPress={onDelete}
      >
        <Ionicons name="trash-outline" size={24} color="#fff" />
      </RectButton>
    );
    return (
      <Swipeable
        renderRightActions={renderRightActions}
        renderLeftActions={renderLeftActions}
        onSwipeableOpen={(direction) => {
          if (direction === "left" || direction === "right") {
            onDelete();
          }
        }}
      >
        <View style={styles.cartItem}>
          <Image source={image} style={styles.productImage} />
          <View style={styles.productInfo}>
            <Text style={styles.productBrand}>{name}</Text>
            <Text style={styles.productDescription}>{description}</Text>

            {/* Quantity chỉnh sửa */}
            <View style={styles.selectorRow}>
              <View style={styles.selector}>
                <Text style={styles.selectorLabel}>Số lượng</Text>
                <View style={styles.qtyContainer}>
                  <TouchableOpacity
                    style={styles.qtyButton}
                    onPress={() => onQuantityChange(quantity - 1)}
                  >
                    <Text style={styles.qtyText}>-</Text>
                  </TouchableOpacity>
                  <Text style={styles.qtyNumber}>{quantity}</Text>
                  <TouchableOpacity
                    style={styles.qtyButton}
                    onPress={() => onQuantityChange(quantity + 1)}
                  >
                    <Text style={styles.qtyText}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            <View style={styles.priceRow}>
              <View style={styles.priceContainer}>
                <Text style={styles.currentPrice}>{currentPrice}</Text>
                {originalPrice ? (
                  <Text style={styles.originalPrice}>{originalPrice}</Text>
                ) : null}
              </View>
            </View>
          </View>
        </View>
      </Swipeable>
    );
  };
export default CartScreen;
{/* <View style={styles.selector}>
          <Text style={styles.selectorLabel}>Size</Text>
          <View style={styles.selectorValue}>
            <Text style={styles.selectorText}>{size}</Text>
            <Ionicons name="chevron-down" size={16} color="#666" />
          </View>
        </View> */}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#8B5CF6',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },

  headerTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  editButton: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
  scrollView: {
    flex: 1,
  },
  productList: {
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  cartItem: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  productImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginRight: 15,
  },
  productInfo: {
    flex: 1,
  },
  productBrand: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 2,
  },
  productDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
  selectorRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  selector: {
    marginRight: 20,
  },
  selectorLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  selectorValue: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  selectorText: {
    fontSize: 14,
    color: '#333',
    marginRight: 5,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  currentPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#8B5CF6',
    marginRight: 8,
  },
  originalPrice: {
    fontSize: 14,
    color: '#999',
    textDecorationLine: 'line-through',
  },
  deleteButton: {
    padding: 5,
  },
  fixedBottom: {
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  voucherSection: {
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  voucherContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  voucherInput: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
  applyButton: {
    backgroundColor: '#8B5CF6',
    paddingHorizontal: 20,
    paddingVertical: 6,
    borderRadius: 20,
  },
  applyButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  orderSummary: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#f8f9fa',
    marginHorizontal: 20,
    marginVertical: 5,
    borderRadius: 10,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  freeShipping: {
    fontSize: 14,
    fontWeight: '500',
    color: '#4CAF50',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    paddingTop: 10,
    marginTop: 8,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#8B5CF6',
  },
  checkoutContainer: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#fff',
  },
  checkoutButton: {
    backgroundColor: '#8B5CF6',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  checkoutButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  qtyContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: "#f9f9f9",
  },
  qtyButton: {
    paddingHorizontal: 10,
    paddingVertical: 2,
  },
  qtyText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  qtyNumber: {
    fontSize: 16,
    fontWeight: "bold",
    marginHorizontal: 8,
    color: "#333",
  },

});
