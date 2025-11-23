import { Ionicons } from '@expo/vector-icons';
import React, { useState, useEffect } from 'react';
import {
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { GET_ALL, GET_IMG } from '@/app/Api/APIService';
import CartScreen from '../CartScreen';
import ProfileScreen from '../ProfileScreen';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';

type NavigationProp = NativeStackNavigationProp<any>;
interface MenuScreenProps {
  onNavigate?: (screen: 'home' | 'cart' | 'profile') => void;
}

const MenuScreen: React.FC<MenuScreenProps> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'home' | 'bag' | 'account'>('home');
const navigation = useNavigation<NavigationProp>();
  const handleTabPress = (tab: 'home' | 'bag' | 'account') => {
    setActiveTab(tab);

    // Nếu có onNavigate prop, sử dụng nó để chuyển đổi screen chính
    if (onNavigate) {
      if (tab === 'bag') {
        onNavigate('cart');
      } else if (tab === 'account') {
        onNavigate('profile');
      }
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return <MenuContent />;
      // case 'bag':
      //   return <CartScreen onNavigate={onNavigate} />;
      // case 'account':
      //   return <ProfileScreen onNavigate={onNavigate} />;
      default:
        return <MenuContent />;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Main Content */}
      {renderContent()}
      {/* Floating Chat Button */}
      <TouchableOpacity
        style={styles.chatButton}
        onPress={() => navigation.navigate('Chat')}  // 👈 điều hướng sang ChatScreen
      >
        <MaterialCommunityIcons name="chat-processing" size={28} color="#fff" />
      </TouchableOpacity>
      {/* Bottom Navigation */}
      {/* <BottomTab activeTab={activeTab} onTabPress={handleTabPress} /> */}
    </SafeAreaView>
  );
};

// Bottom Tab Component
interface BottomTabProps {
  activeTab: 'home' | 'category' | 'bag' | 'wishlist' | 'account';
  onTabPress: (tab: 'home' | 'bag' | 'account') => void;
}

const BottomTab: React.FC<BottomTabProps> = ({ activeTab, onTabPress }) => {
  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <View style={styles.navContainer}>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => onTabPress('home')}
        >
          <Ionicons
            name="home"
            size={24}
            color="#fff"
          />
          <Text style={styles.navText}>Home</Text>
        </TouchableOpacity>



        <TouchableOpacity
          style={styles.navItem}
          onPress={() => onTabPress('bag')}
        >
          <Ionicons
            name="bag"
            size={24}
            color="#fff"
          />
          <Text style={styles.navText}>Bag</Text>
        </TouchableOpacity>


        <TouchableOpacity
          style={styles.navItem}
          onPress={() => onTabPress('account')}
        >
          <Ionicons
            name="person"
            size={24}
            color="#fff"
          />
          <Text style={styles.navText}>Account</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

// Home Content Component
const MenuContent: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isNotificationModalVisible, setNotificationModalVisible] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  // Fetch products initially or when category changes
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const endpoint = "public/products?pageNumber=0&pageSize=10&sortBy=productId&sortOrder=asc";

        const response = await GET_ALL(endpoint);
        setProducts(response.data.content);
      } catch (error) {
        console.error("Error fetching products:", error);
      }
    };
    fetchProducts();
  }, []);
  // Fetch categories on mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await GET_ALL("public/categories?pageNumber=0&pageSize=5&sortBy=categoryId&sortOrder=asc");
        setCategories(response.data.content);
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };
    fetchCategories();
  }, []);
  return (
    <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#999" />
          <Text style={styles.searchText}>Tìm Kiếm sản phẩm</Text>
        </View>
        <TouchableOpacity style={styles.cameraButton}>
          <Ionicons name="camera" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Hero Banner */}
      <View style={styles.heroBanner}>
        <Image
          source={require('../../../assets/images/Rectangle 11.png')}
          style={styles.bannerBackground}
          resizeMode="cover"
        />
        <View style={styles.bannerOverlay} />
        <View style={styles.bannerContent}>
          <Text style={styles.bannerTitle}>Giảm giá cho tất cả các loại</Text>
          <Text style={styles.bannerSubtitle}>cosmetics</Text>
          <TouchableOpacity style={styles.discountButton}>
            <Text style={styles.discountText}>Lên đến 45 %</Text>
          </TouchableOpacity>
          <Text style={styles.saleText}>duy nhất trong ...</Text>
        </View>
        <View style={styles.bannerDots}>
          <View style={[styles.dot, styles.activeDot]} />
          <View style={styles.dot} />
          <View style={styles.dot} />
          <View style={styles.dot} />
        </View>
      </View>

      {/* Countdown Section */}
      <View style={styles.countdownSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Giảm giá kết thúc sau</Text>
          <TouchableOpacity>
            <Text style={styles.seeAllText}>Xem...</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.countdownTimer}>
          <View style={styles.timerSegment}>
            <Text style={styles.timerNumber}>02</Text>
          </View>
          <Text style={styles.timerSeparator}>:</Text>
          <View style={styles.timerSegment}>
            <Text style={styles.timerNumber}>24</Text>
          </View>
          <Text style={styles.timerSeparator}>:</Text>
          <View style={styles.timerSegment}>
            <Text style={styles.timerNumber}>09</Text>
          </View>
        </View>
      </View>

      {/* Discount Products */}
      <View style={styles.productsSection}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.productsScroll}>
          <ProductCard
            image={require('../../../assets/images/Rectangle 11.png')}
            brand="Donatello"
            description="Trang điểm"
            price="$ 398.90"
            originalPrice="$ 402.00"
            onPress={() => navigation.navigate('Detail')}
          />
          <ProductCard
            image={require('../../../assets/images/Rectangle 25.png')}
            brand="Hermes"
            description="Váy"
            price="$ 400.00"
            originalPrice="$ 490.00"
          />
          <ProductCard
            image={require('../../../assets/images/Rectangle 21.png')}
            brand="Dior"
            description="Giày"
            price="$ 134.89"
            originalPrice="$ 190.00"
          />
          <ProductCard
            image={require('../../../assets/images/Rectangle 23.png')}
            brand="Nike"
            description="Túi xách"
            price="$ 199.99"
            originalPrice="$ 250.00"
          />
        </ScrollView>
      </View>

      {/* Upcoming Promotions */}
      <View style={styles.promotionsSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Ưu đãi sắp tới</Text>
          <TouchableOpacity>
            <Text style={styles.seeAllText}>Xem...</Text>
          </TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.promotionsScroll}>
          <PromotionCard
            title="Extra 37% Off"
            date="1 December Fds"
            buttonText="Nhắc tôi"
            gradientColors={['#FF6B6B', '#FF8E53']}
            image={require('../../../assets/images/Rectangle 11.png')}
          />
          <PromotionCard
            title="Promo up to 15% for Maybelline MAGNUM"
            date="21-22 December"
            buttonText="Nhắc tôi"
            gradientColors={['#4ECDC4', '#44A08D']}
            image={require('../../../assets/images/Rectangle 25.png')}
          />
          <PromotionCard
            title="Sneaker Sale"
            date="15-16 December"
            buttonText="Nhắc tôi"
            gradientColors={['#667eea', '#764ba2']}
            image={require('../../../assets/images/Rectangle 23.png')}
          />
        </ScrollView>
      </View>

      {/* New in Shoes */}
      <View style={styles.shoesSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Sản phẩm tiêu biểu</Text>
          <TouchableOpacity>
            <Text style={styles.seeAllText}>Xem</Text>
          </TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.shoesScroll}>
          <ShoeCard
            image={require('../../../assets/images/Rectangle 23.png')}
            brand="Túi xách"
            description="Nike"
            price="$ 234.90"
          />
          <ShoeCard
            image={require('../../../assets/images/Rectangle 25.png')}
            brand="Váy xanh"
            description="bựa"
            price="$ 500"
          />
          <ShoeCard
            image={require('../../../assets/images/Rectangle 11.png')}
            brand="Trang điểm"
            description="Fancy"
            price="$ 234.90"
          />
          <ShoeCard
            image={require('../../../assets/images/Rectangle 48.png')}
            brand="Giày nâu"
            description="khó"
            price="$ 344.89"
          />
          <ShoeCard
            image={require('../../../assets/images/Rectangle 11.png')}
            brand="Trang điểm"
            description="Fancy"
            price="$ 234.90"
          />
        </ScrollView>
      </View>

      {/* New in Shoes (Clothing) */}
      <View style={styles.shoesSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Sản phẩm</Text>
          <TouchableOpacity onPress={() => navigation.navigate('AllProducts')}>
            <Text style={styles.seeAllText}>Xem...</Text>
          </TouchableOpacity>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.shoesScroll}>
          {products.map((product: any) => (
            <ShoeCard
              key={product.productId}
              image={{ uri: GET_IMG('products', product.image) }}
              brand={product.productName}
              description={product.description}
              price={`$ ${product.price}`}
              onPress={() => navigation.push('Detail', { productId: product.productId })}
            />
          ))}
        </ScrollView>
      </View>

    </ScrollView>
  );
};



// Product Card Component
const ProductCard: React.FC<{
  image: any;
  brand: string;
  description: string;
  price: string;
  originalPrice: string;
  onPress?: () => void;
}> = ({ image, brand, description, price, originalPrice, onPress }) => (
  <TouchableOpacity style={styles.productCard} onPress={onPress}>
    <Image source={image} style={styles.productImage} />
    <View style={styles.productInfo}>
      <Text style={styles.productBrand}>{brand}</Text>
      <Text style={styles.productDescription}>{description}</Text>
      <View style={styles.priceContainer}>
        <Text style={styles.productPrice}>{price}</Text>
        <Text style={styles.originalPrice}>{originalPrice}</Text>
      </View>
    </View>
    <TouchableOpacity style={styles.heartButton}>
      <Ionicons name="heart-outline" size={20} color="#666" />
    </TouchableOpacity>
  </TouchableOpacity>
);

// Promotion Card Component
const PromotionCard: React.FC<{
  title: string;
  date: string;
  buttonText: string;
  gradientColors: string[];
  image: any;
}> = ({ title, date, buttonText, gradientColors, image }) => (
  <View style={[styles.promotionCard, { backgroundColor: gradientColors[0] }]}>
    <Image source={image} style={styles.promotionImage} resizeMode="cover" />
    <View style={styles.promotionOverlay} />
    <View style={styles.promotionContent}>
      <Text style={styles.promotionTitle}>{title}</Text>
      <TouchableOpacity style={styles.remindButton}>
        <Text style={styles.remindButtonText}>{buttonText}</Text>
      </TouchableOpacity>
      <Text style={styles.promotionDate}>{date}</Text>
    </View>
  </View>
);

// Shoe Card Component
const ShoeCard: React.FC<{
  image: any;
  brand: string;
  description: string;
  price: string;
  onPress?: () => void;
}> = ({ image, brand, description, price, onPress }) => (
  <TouchableOpacity style={styles.shoeCard} onPress={onPress}>
    <Image source={image} style={styles.shoeImage} />
    <View style={styles.shoeInfo}>
      <Text style={styles.shoeBrand}>{brand}</Text>
      <Text style={styles.shoeDescription}>{description}</Text>
      <Text style={styles.shoePrice}>{price}</Text>
    </View>
    <TouchableOpacity style={styles.heartButton}>
      <Ionicons name="heart-outline" size={20} color="#666" />
    </TouchableOpacity>
  </TouchableOpacity>
);

export default MenuScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  safeArea: {
    backgroundColor: '#8B5CF6',
  },
  navContainer: {
    flexDirection: 'row',
    backgroundColor: '#8B5CF6',
    paddingVertical: 12,
    paddingHorizontal: 20,
    minHeight: 60,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navText: {
    color: '#fff',
    fontSize: 10,
    marginTop: 4,
    fontWeight: '500',
  },
  screenContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  screenTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  screenSubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 25,
    paddingHorizontal: 15,
    paddingVertical: 12,
    marginRight: 15,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  searchText: {
    marginLeft: 10,
    color: '#999',
    fontSize: 14,
  },
  cameraButton: {
    backgroundColor: '#8B5CF6',
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  scrollView: {
    flex: 1,
  },
  heroBanner: {
    height: 200,
    margin: 20,
    borderRadius: 15,
    position: 'relative',
    overflow: 'hidden',
  },
  bannerBackground: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  bannerOverlay: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  bannerContent: {
    position: 'absolute',
    right: 20,
    top: 30,
    alignItems: 'flex-end',
    zIndex: 1,
  },
  bannerTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'right',
    marginBottom: 2,
  },
  bannerSubtitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'right',
    marginBottom: 10,
  },
  discountButton: {
    backgroundColor: '#FF6B35',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 5,
  },
  discountText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  saleText: {
    color: '#fff',
    fontSize: 12,
  },
  bannerDots: {
    position: 'absolute',
    bottom: 20,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.5)',
    marginHorizontal: 4,
  },
  activeDot: {
    backgroundColor: '#fff',
  },
  countdownSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  seeAllText: {
    color: '#8B5CF6',
    fontSize: 14,
    fontWeight: '500',
  },
  countdownTimer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerSegment: {
    backgroundColor: '#8B5CF6',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 8,
    marginHorizontal: 5,
  },
  timerNumber: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  timerSeparator: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  productsSection: {
    marginBottom: 20,
  },
  productsScroll: {
    paddingHorizontal: 20,
  },
  productCard: {
    width: 150,
    marginRight: 15,
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  productImage: {
    width: '100%',
    height: 100,
    borderRadius: 8,
    marginBottom: 10,
  },
  productInfo: {
    flex: 1,
  },
  productBrand: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 2,
  },
  productDescription: {
    fontSize: 12,
    color: '#666',
    marginBottom: 5,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  productPrice: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#8B5CF6',
    marginRight: 8,
  },
  originalPrice: {
    fontSize: 12,
    color: '#999',
    textDecorationLine: 'line-through',
  },
  heartButton: {
    position: 'absolute',
    top: 10,
    right: 10,
  },
  promotionsSection: {
    marginBottom: 20,
  },
  promotionsScroll: {
    paddingHorizontal: 20,
  },
  promotionCard: {
    width: 200,
    height: 120,
    marginRight: 15,
    borderRadius: 10,
    position: 'relative',
    overflow: 'hidden',
  },
  promotionImage: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  promotionOverlay: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  promotionContent: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 15,
    zIndex: 1,
  },
  promotionTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  remindButton: {
    backgroundColor: '#1E3A8A',
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 15,
    alignSelf: 'flex-start',
  },
  remindButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
  promotionDate: {
    color: '#fff',
    fontSize: 12,
  },
  shoesSection: {
    marginBottom: 20,
  },
  shoesScroll: {
    paddingHorizontal: 20,
  },
  shoeCard: {
    width: 120,
    marginRight: 15,
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  shoeImage: {
    width: '100%',
    height: 80,
    borderRadius: 8,
    marginBottom: 8,
  },
  shoeInfo: {
    flex: 1,
  },
  shoeBrand: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 2,
  },
  shoeDescription: {
    fontSize: 10,
    color: '#666',
    marginBottom: 4,
  },
  shoePrice: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#8B5CF6',
  },
  chatButton: {
  position: 'absolute',
  bottom: 80, // cao hơn bottom nav 1 chút
  right: 20,
  backgroundColor: '#007AFF',
  width: 60,
  height: 60,
  borderRadius: 30,
  justifyContent: 'center',
  alignItems: 'center',
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.3,
  shadowRadius: 3.5,
  elevation: 5, // android
},
});