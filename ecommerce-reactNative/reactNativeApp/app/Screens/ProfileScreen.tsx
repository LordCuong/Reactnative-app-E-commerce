import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { GET_ALL } from '../Api/APIService';

interface User {
  email: string;
}

const ProfileScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const [user, setUser] = useState<User>({ email: '' });
  const [loading, setLoading] = useState(true);
  const [orderCount, setOrderCount] = useState(0);

  // Lấy email user từ AsyncStorage
  const fetchUserEmail = async () => {
    try {
      const email = await AsyncStorage.getItem('user-email');
      if (email) {
        setUser({ email });
        fetchOrderCount(email);
      } else {
        setUser({ email: 'user@example.com' });
      }
    } catch (error) {
      console.error('Error loading user email:', error);
      setUser({ email: 'user@example.com' });
    }
  };

  // Lấy số đơn hàng
  const fetchOrderCount = async (email: string) => {
    try {
      const endpoint = `public/users/${encodeURIComponent(email)}/orders`;
      const response = await GET_ALL(endpoint);
      if (response.status === 200) {
        setOrderCount(response.data.length);
      } else {
        setOrderCount(0);
      }
    } catch (error: any) {
      console.error('Error fetching order count:', error);
      setOrderCount(0);
    }
  };

  // Chỉ load user + đơn hàng (bỏ checkLoginStatus)
  useEffect(() => {
    const fetchData = async () => {
      try {
        await fetchUserEmail();
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigation]);

  // Refresh khi quay lại tab
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      if (user.email && user.email !== 'user@example.com') {
        fetchOrderCount(user.email);
      }
    });
    return unsubscribe;
  }, [navigation, user.email]);

  // Logout
  const handleLogout = async () => {
    Alert.alert('Đăng xuất', 'Bạn có chắc chắn muốn đăng xuất?', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Đăng xuất',
        style: 'destructive',
        onPress: async () => {
          try {
            await AsyncStorage.multiRemove([
              'token',
              'user-email',
              'cart-id',
              'saved-username',
              'saved-password',
              'remember-password',
              'vnpay-pending-email',
              'vnpay-pending-cartId',
              'vnpay-pending-total'
            ]);
            navigation.reset({
              index: 0,
              routes: [{ name: 'Login' }]
            });
          } catch (error) {
            console.error('❌ Error during logout:', error);
            navigation.navigate('Login');
          }
        }
      }
    ]);
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#8B5CF6" />
        <Text >Đang tải thông tin...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#8B5CF6" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Tài khoản</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Profile Section */}
        <View style={styles.profileSection}>
          <Image
            source={require('../../assets/images/zter.jpg')}
            style={styles.profileImage}
          />
          <Text style={styles.userName}>{user.email || 'Guest'}</Text>
          <Text style={styles.userEmail}>{user.email}</Text>
        </View>

        {/* Menu Items */}
        <View style={styles.menuSection}>
          <MenuItem
            icon="document-text-outline"
            title={`Lịch sử (${orderCount})`}
            onPress={() => navigation.navigate('Order')}
          />
          <MenuItem icon="wallet-outline" title="Ví" onPress={() => {}} />
          <MenuItem icon="qr-code-outline" title="QR code" onPress={() => {}} />
          <MenuItem icon="help-circle-outline" title="FAQ" onPress={() => {}} iconColor="#8B5CF6" />
          <MenuItem icon="flag-outline" title="Thay đổi vị trí" onPress={() => {}} />

          <View style={styles.divider} />

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Thay đổi thông tin</Text>
          </View>

          <MenuItem icon="" title="Chính sách sử dụng" onPress={() => {}} showIcon={false} />
          <MenuItem icon="" title="Liên hệ admin" onPress={() => {}} showIcon={false} />
          <MenuItem icon="" title="About OYAYUBI" onPress={() => {}} showIcon={false} />
          <MenuItem icon="" title="Trở về" onPress={() => {}} showIcon={false} />
          <MenuItem
            icon="log-out-outline"
            title="Đăng xuất"
            onPress={handleLogout}
            titleColor="#FF6B6B"
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

// Menu Item Component
const MenuItem: React.FC<{
  icon: string;
  title: string;
  onPress: () => void;
  iconColor?: string;
  titleColor?: string;
  showIcon?: boolean;
}> = ({ icon, title, onPress, iconColor = '#333', titleColor = '#333', showIcon = true }) => (
  <TouchableOpacity style={styles.menuItem} onPress={onPress}>
    {showIcon && (
      <View style={styles.iconContainer}>
        <Ionicons name={icon as any} size={20} color={iconColor} />
      </View>
    )}
    <Text style={[styles.menuItemText, { color: titleColor }]}>{title}</Text>
    <Ionicons name="chevron-forward" size={16} color="#999" />
  </TouchableOpacity>
);

export default ProfileScreen;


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
  headerSpacer: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  profileSection: {
    alignItems: 'center',
    paddingVertical: 30,
    paddingHorizontal: 20,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 15,
  },
  userName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  userEmail: {
    fontSize: 14,
    color: '#666',
  },
  menuSection: {
    paddingHorizontal: 20,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  iconContainer: {
    width: 30,
    alignItems: 'center',
    marginRight: 15,
  },
  menuItemText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  divider: {
    height: 1,
    backgroundColor: '#e0e0e0',
    marginVertical: 10,
  },
  sectionHeader: {
    paddingVertical: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
});