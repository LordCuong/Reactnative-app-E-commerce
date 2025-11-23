import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GET_ALL } from '../Api/APIService';

interface OrderItem {
  orderItemId: number;
  product: {
    productId: number;
    productName: string;
    image: string;
    description: string;
    quantity: number;
    price: number;
    discount: number;
    specialPrice: number;
    category: {
      categoryId: number;
      categoryName: string;
    };
  };
  quantity: number;
  discount: number;
  orderedProductPrice: number;
}

interface Order {
  orderId: number;
  email: string;
  orderItems: OrderItem[];
  orderDate: string;
  payment: {
    paymentId: number;
    paymentMethod: string;
  };
  totalAmount: number;
  orderStatus: string;
}

const OrderScreen = ({ navigation }: { navigation?: any }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [userEmail, setUserEmail] = useState<string>('');

  useEffect(() => {
    getUserEmail();
  }, []);

  useEffect(() => {
    if (userEmail) {
      fetchOrders();
    }
  }, [userEmail]);

  const getUserEmail = async () => {
    try {
      const email = await AsyncStorage.getItem('user-email');
      if (email) {
        setUserEmail(email);
      } else {
        Alert.alert('Lỗi', 'Không tìm thấy thông tin người dùng');
        navigation.goBack();
      }
    } catch (error) {
      console.error('Error getting user email:', error);
      Alert.alert('Lỗi', 'Không thể lấy thông tin người dùng');
      navigation.goBack();
    }
  };

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const endpoint = `public/users/${encodeURIComponent(userEmail)}/orders`;
      const response = await GET_ALL(endpoint);
      
      if (response.status === 200) {
        setOrders(response.data);
      } else {
        Alert.alert('Lỗi', 'Không thể tải danh sách đơn hàng');
      }
    } catch (error: any) {
      console.error('Error fetching orders:', error);
      if (error.response?.status === 404) {
        setOrders([]); // Không có đơn hàng nào
      } else {
        Alert.alert('Lỗi', 'Không thể kết nối đến máy chủ');
      }
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchOrders();
    setRefreshing(false);
  };

  const handleOrderPress = (order: Order) => {
    navigation.navigate('TrackOrder', {
      orderId: order.orderId,
orderData: order,
    });
  };

  const getPaymentMethodDisplay = (method: string) => {
    const methodMap: { [key: string]: string } = {
'cash': 'Tiền mặt',
      'creditcard': 'Thẻ tín dụng',
      'banktransfer': 'Chuyển khoản',
      'momo': 'MoMo'
    };
    return methodMap[method] || method;
  };

  const getStatusColor = (status: string) => {
    const statusMap: { [key: string]: string } = {
      'Order Accepted !': '#4CAF50',
      'Processing': '#FF9800',
      'Shipped': '#2196F3',
      'Delivered': '#4CAF50',
      'Cancelled': '#F44336',
      'Pending': '#FF9800'
    };
    return statusMap[status] || '#666';
  };

  const getStatusIcon = (status: string) => {
    const iconMap: { [key: string]: string } = {
      'Order Accepted !': 'checkmark-circle',
      'Processing': 'time',
      'Shipped': 'car',
      'Delivered': 'checkmark-done-circle',
      'Cancelled': 'close-circle',
      'Pending': 'hourglass'
    };
    return iconMap[status] || 'help-circle';
  };

  const renderOrderItem = ({ item }: { item: Order }) => (
    <TouchableOpacity
      style={styles.orderCard}
      onPress={() => handleOrderPress(item)}
      activeOpacity={0.7}
    >
      {/* Order Header */}
      <View style={styles.orderHeader}>
        <View style={styles.orderInfo}>
          <Text style={styles.orderId}>#{item.orderId}</Text>
          <Text style={styles.orderDate}>{item.orderDate}</Text>
        </View>
        <View style={styles.statusContainer}>
          <Ionicons
            name={getStatusIcon(item.orderStatus) as any}
            size={20}
            color={getStatusColor(item.orderStatus)}
          />
          <Text style={[styles.statusText, { color: getStatusColor(item.orderStatus) }]}>
            {item.orderStatus}
          </Text>
        </View>
      </View>

      {/* Order Items Preview */}
      <View style={styles.itemsPreview}>
        <Text style={styles.itemsTitle}>
          Sản phẩm ({item.orderItems.length}):
        </Text>
        {item.orderItems.slice(0, 2).map((orderItem, index) => (
          <View key={index} style={styles.itemRow}>
            <Text style={styles.itemName} numberOfLines={1}>
              {orderItem.product.productName}
            </Text>
            <Text style={styles.itemQuantity}>x{orderItem.quantity}</Text>
            <Text style={styles.itemPrice}>
              {(orderItem.orderedProductPrice)}
            </Text>
          </View>
        ))}
        {item.orderItems.length > 2 && (
          <Text style={styles.moreItems}>
            ... và {item.orderItems.length - 2} sản phẩm khác
          </Text>
        )}
      </View>

      {/* Order Footer */}
      <View style={styles.orderFooter}>
        <View style={styles.paymentInfo}>
          <Ionicons name="card" size={16} color="#666" />
          <Text style={styles.paymentMethod}>
            {getPaymentMethodDisplay(item.payment?.paymentMethod)}
          </Text>
        </View>
<View style={styles.totalContainer}>
          <Text style={styles.totalLabel}>Tổng:</Text>
          <Text style={styles.totalAmount}>
{(item.totalAmount)}
          </Text>
        </View>
      </View>

             <Ionicons name="chevron-forward" size={20} color="#ccc" />
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="receipt-outline" size={80} color="#ccc" />
      <Text style={styles.emptyTitle}>Chưa có đơn hàng nào</Text>
      <Text style={styles.emptySubtitle}>
        Bạn chưa có đơn hàng nào. Hãy bắt đầu mua sắm ngay!
      </Text>
             <TouchableOpacity
         style={styles.shopButton}
         onPress={() => navigation?.navigate('Home')}
       >
         <Text style={styles.shopButtonText}>Mua sắm ngay</Text>
       </TouchableOpacity>
    </View>
  );

     if (loading) {
     return (
       <SafeAreaView style={styles.container}>
         <View style={styles.header}>
           <TouchableOpacity onPress={() => navigation?.goBack()}>
             <Ionicons name="arrow-back" size={24} color="#000" />
           </TouchableOpacity>
           <Text style={styles.headerTitle}>Đơn hàng của tôi</Text>
           <View style={{ width: 24 }} />
         </View>
         <View style={styles.loadingContainer}>
           <ActivityIndicator size="large" color="#0296E5" />
           <Text style={styles.loadingText}>Đang tải danh sách đơn hàng...</Text>
         </View>
       </SafeAreaView>
     );
   }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation?.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Đơn hàng của tôi</Text>
        <View style={{ width: 24 }} />
      </View>

      <FlatList
        data={orders}
        renderItem={renderOrderItem}
        keyExtractor={(item) => item.orderId.toString()}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
                 refreshControl={
           <RefreshControl
             refreshing={refreshing}
             onRefresh={onRefresh}
             colors={['#0296E5']}
             tintColor="#0296E5"
           />
         }
                 ListEmptyComponent={renderEmptyState}
       />
     </SafeAreaView>
   );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#8B5CF6',
    backgroundColor: '#8B5CF6',

  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  listContainer: {
    padding: 16,
  },
  orderCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
shadowRadius: 4,
    elevation: 3,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  orderInfo: {
    flex: 1,
  },
  orderId: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 4,
  },
  orderDate: {
    fontSize: 14,
    color: '#666',
  },
  statusContainer: {
    alignItems: 'flex-end',
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  itemsPreview: {
    marginBottom: 12,
  },
  itemsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 8,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  itemName: {
    flex: 1,
    fontSize: 14,
    color: '#666',
  },
  itemQuantity: {
    fontSize: 14,
    color: '#666',
    marginHorizontal: 10,
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
  },
  moreItems: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 8,
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  paymentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  paymentMethod: {
    fontSize: 14,
    color: '#666',
    marginLeft: 6,
  },
  totalContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginRight: 8,
  },
  totalAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
    loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
    marginTop: 20,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 22,
  },
  shopButton: {
    backgroundColor: '#0296E5',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 8,
  },
  shopButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonIcon: {
    marginRight: 8,
  },
});

export default OrderScreen;