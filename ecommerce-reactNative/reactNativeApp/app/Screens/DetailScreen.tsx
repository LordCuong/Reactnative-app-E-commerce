import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Alert
} from 'react-native';
import { AntDesign, Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { GET_ID, GET_IMG, POST_ADD, PUT_EDIT } from "../Api/APIService";
import AsyncStorage from '@react-native-async-storage/async-storage';
const DetailScreen = ({ navigation, route }: { navigation: any, route: any }) => {
  const { productId } = route.params;
  const [product, setProduct] = useState<any>(null);
  const [quantity, setQuantity] = useState(1);
  const [cartId, setCartId] = useState<number | null>(null);

  // Fetch product details and cartId when component mounts
  useEffect(() => {
    const fetchProductDetails = async () => {
      try {
        const response = await GET_ID("public/products", productId);
        setProduct(response.data);
      } catch (error) {
        console.error("Error fetching product details:", error);
      }
    };
    fetchProductDetails();
  }, [productId]);

  if (!product) return <Text>loading</Text>

  const handleIncreaseQuantity = () => setQuantity(quantity + 1);
  const handleDecreaseQuantity = () => setQuantity(quantity > 1 ? quantity - 1 : 1);

  const addToCart = async () => {
    try {
      console.log('🛒 Starting add to cart process...');

      // Lấy cartId từ AsyncStorage
      const cartId = await AsyncStorage.getItem('cartId');
      console.log('📦 Cart ID from storage:', cartId);
      if (!cartId) {
        console.error("❌ Không tìm thấy ID giỏ hàng");
        Alert.alert("Lỗi", "Không tìm thấy giỏ hàng. Vui lòng đăng nhập lại.");
        return;
      }

      if (!product) {
        console.error("❌ Không tìm thấy thông tin sản phẩm");
        Alert.alert("Lỗi", "Không tìm thấy thông tin sản phẩm.");
        return;
      }

      const productId = product.productId;
      const quantity = 1;

      console.log('📋 Product details:', {
        productId,
        productName: product.productName,
        quantity
      });
      try {
        // Thử thêm sản phẩm mới vào giỏ hàng
        const endpoint = `public/carts/${cartId}/products/${productId}/quantity/${quantity}`;
        console.log('🌐 Calling API:', endpoint);
        await POST_ADD(endpoint, null);
        console.log('✅ Product added successfully');
        Alert.alert(
          "Thành công",
          `${product.productName} đã được thêm vào giỏ hàng!`,
          [
            {
              text: 'Tiếp tục mua sắm',
              style: 'cancel'
            },
            {
              text: 'Xem giỏ hàng',
              onPress: () => {
                console.log('🚀 Navigating to Cart screen...');
                // Navigate đến Cart screen để hiển thị sản phẩm vừa thêm
                navigation?.navigate('Cart');
              }
            }
          ]
        );
      } catch (error: any) {
        console.log('⚠️ First attempt failed:', error.response?.status);
        if (error.response && error.response.status === 400) {
          // Sản phẩm đã tồn tại, cập nhật số lượng
          try {
            const updateEndpoint = `public/carts/${cartId}/products/${productId}/quantity/${quantity}`;
            console.log('🔄 Updating existing product:', updateEndpoint);

            await PUT_EDIT(updateEndpoint, null); // Sử dụng PUT để cập nhật số lượng
            console.log('✅ Product updated successfully');
            Alert.alert(
              "Thành công",
              `${product.productName} đã được thêm vào giỏ hàng!`,
              [
                {
                  text: 'Tiếp tục mua sắm',
                  style: 'cancel'
                },
                // {
                //   text: 'Xem giỏ hàng',
                //   onPress: () => {
                //     console.log('🚀 Navigating to Cart screen...');
                //     // Navigate đến Cart screen để hiển thị sản phẩm vừa thêm
                //     navigation?.navigate('Cart');
                //   }
                // }
              ]
            );
          } catch (updateError) {
            console.error("❌ Lỗi khi cập nhật số lượng sản phẩm:", updateError);
            Alert.alert("Lỗi", "Có lỗi xảy ra khi cập nhật số lượng sản phẩm.");
          }
        } else {
          console.error("❌ Lỗi khi thêm sản phẩm vào giỏ hàng:", error);
          Alert.alert("Lỗi", "Có lỗi xảy ra khi thêm sản phẩm vào giỏ hàng.");
        }
      }
    } catch (error: any) {
      console.error('❌ Lỗi khi thêm vào giỏ hàng:', error);
      Alert.alert('Lỗi', 'Không thể thêm sản phẩm vào giỏ hàng. Vui lòng thử lại.');
    }
  };
  const totalPrice = (product.specialPrice * quantity).toFixed(2);
  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" size={24} color="#000" />
      </TouchableOpacity>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* <Image
          source={{ uri: GET_IMG("products", product.image) }}
          style={styles.productImage}
          resizeMode="contain"
        /> */}
        <Image
  source={{
    uri: `${GET_IMG("products", product.image)}?time=${Date.now()}`
  }}
  style={styles.productImage}
  resizeMode="cover"
/>

        <View style={styles.infoContainer}>
          <Text style={styles.productName}>{product.productName}</Text>
          {/* <Text style={styles.productType}>Váy cardigan công sở</Text> */}
          <Text style={styles.label}>MÔ TẢ</Text>
          <Text style={styles.description}>
            {product.description}
          </Text>
          <View style={styles.priceRow}>
            <Text style={styles.price}>giá: {product.price} VNĐ</Text>
            <Text style={styles.originalPrice}>Giá gốc: {product.specialPrice} VNĐ</Text>
            <Text style={styles.discount}>{product.discount}% giảm</Text>
          </View>
          <View style={styles.productQty}>
            {/* <TouchableOpacity onPress={handleIncreaseQuantity} style={styles.iconButton}>
              <Ionicons name="add" size={24} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.quantityText}>{quantity}</Text>
            <TouchableOpacity onPress={handleDecreaseQuantity} style={styles.iconButton}>
              <AntDesign name="minus" size={24} color="#fff" />
            </TouchableOpacity> */}
            <View>
              <Text style={styles.price}>Tổng giá: {totalPrice} VNĐ</Text>
            </View>
          </View>
        </View>
      </ScrollView>
      {/* Fixed Action Bar */}
      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.heartButton}>
          <Ionicons name="heart-outline" size={28} color="#000" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.buyButton} onPress={addToCart}>
          <Text style={styles.buyButtonText}>MUA NGAY</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};
export default DetailScreen;

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    paddingBottom: 140,
  },
  productImage: {
    width: width,
    height: 400,
  },
  infoContainer: {
    padding: 20,
  },
  productName: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  productType: {
    color: '#6B7280',
    marginTop: 4,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 10,
  },
  price: {
    fontSize: 20,
    color: '#9333EA',
    fontWeight: 'bold',
  },
  originalPrice: {
    textDecorationLine: 'line-through',
    marginHorizontal: 10,
    color: '#9CA3AF',
  },
  discount: {
    color: '#10B981',
    fontWeight: '600',
  },
  label: {
    marginTop: 16,
    marginBottom: 8,
    fontWeight: '600',
  },
  sizeContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  sizeBox: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 6,
  },
  selectedSize: {
    backgroundColor: '#E9D5FF',
    borderColor: '#A855F7',
  },
  sizeText: {
    color: '#111827',
  },
  sizeTextSelected: {
    color: '#7C3AED',
    fontWeight: 'bold',
  },
  colorContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  colorDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  description: {
    lineHeight: 22,
    color: '#374151',
    marginBottom: 10,
  },
  benefitList: {
    marginTop: 10,
    gap: 5,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderColor: '#E5E7EB',
  },
  heartButton: {
    backgroundColor: '#F3F4F6',
    padding: 12,
    borderRadius: 10,
  },
  buyButton: {
    backgroundColor: '#9333EA',
    flex: 1,
    marginLeft: 10,
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  buyButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  backButton: {
    position: 'absolute',
    top: 40, // hoặc chỉnh phù hợp với thiết bị
    left: 20,
    zIndex: 999,
    backgroundColor: '#fff',
    padding: 6,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  iconButton: {
    padding: 5,
    width: 35,
    height: 35,
    borderRadius: 20,
    backgroundColor: "#ff0000",
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 15,
  },
  productQty: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 20,
    justifyContent: "space-between",
  },
  quantityText: { fontSize: 20, marginHorizontal: 15 },
});

{/* <Text style={styles.label}>KÍCH CỠ</Text>
        <View style={styles.sizeContainer}>
          {['XS', 'S', 'M', 'L', 'XL'].map((size, idx) => (
            <TouchableOpacity key={idx} style={[styles.sizeBox, size === 'S' && styles.selectedSize]}>
              <Text style={size === 'S' ? styles.sizeTextSelected : styles.sizeText}>{size}</Text>
            </TouchableOpacity>
          ))}
        </View> */}

{/* <Text style={styles.label}>MÀU SẮC</Text>
        <View style={styles.colorContainer}>
          {['#E6C1D3', '#9CA3AF', '#000', '#fff', '#62A8F1'].map((color, idx) => (
            <View key={idx} style={[styles.colorDot, { backgroundColor: color }]} />
          ))}
        </View> */}



{/* <View style={styles.benefitList}>
          <Text>✅ Sản phẩm chính hãng</Text>
          <Text>✅ Đổi trả trong 12 ngày</Text>
          <Text>✅ Thanh toán tại nhà</Text>
          <Text>✅ Có thể áp dụng mã giảm giá</Text>
        </View> */}

            // if (!cartId) {
    //   console.error("Khong tìm thay ID gio hang");
    //   return;
    // }
    // try {
    //   const endpoint = `public/carts/${cartId}/products/${productId}/quantity/${quantity}`;
    //   await POST_ADD(endpoint, null);
    //   alert("Thêm sản phẩm vào gio hàng thanh công!");
    //   // navigation.replace("Home");
    // } catch (error: any) {
    //   if (error.response && error.response.status === 400) {
    //     // Product already exists, so update quantity
    //     try {
    //       const updateEndpoint = `public/carts/${cartId}/products/${productId}/quantity/${quantity}`;
    //       await PUT_EDIT(updateEndpoint, null); // Use the PUT method to update quantity
    //       alert("Thêm sản phẩm vào giỏ hàng thanh công!");
    //       // navigation.replace("Home");
    //     } catch (updateError) {
    //       console.error("Lỗi khi cập nhật số lượng sản phầm:", updateError);
    //       alert("Có lỗi xảy ra khi cập nhật số lượng sản phầm.");
    //     }
    //   } else {
    //     console.error("Lỗi khi thêm sản phẩm vao gio hang:", error);
    //     alert("Có lỗi xảy ra khi thêm sản phầm vào giỏ hàng.");
    //   }
    // }