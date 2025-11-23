import { GET_ALL, GET_IMG, SEARCH_PRODUCTS_BY_KEYWORD } from '../Api/APIService';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  ImageBackground,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

interface Product {
  productId: number;
  productName: string;
  price: number;
  productWeight: string;
  image: string;
  categoryId: number;
  productDescription?: string;
  productStock?: number;
}

const AllProductsScreen = () => {
  const navigation = useNavigation<any>();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [searching, setSearching] = useState(false);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [isSearchMode, setIsSearchMode] = useState(false);

  // sort
  const [sortBy, setSortBy] = useState<'productId' | 'productName' | 'price'>('productId');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  useEffect(() => {
    if (!isSearchMode) {
      fetchProducts();
    }
  }, [isSearchMode, sortBy, sortOrder]);

  const fetchProducts = async (searchKeyword?: string) => {
    try {
      let productsData: Product[] = [];

      if (searchKeyword && searchKeyword.trim()) {
        const response = await SEARCH_PRODUCTS_BY_KEYWORD(searchKeyword.trim(), 0, 20);
        productsData = response.data.content || response.data;
        setIsSearchMode(true);
      } else {
        const endpoint = `public/products?pageNumber=0&pageSize=20&sortBy=${sortBy}&sortOrder=${sortOrder}`;
        const response = await GET_ALL(endpoint);
        productsData = response.data.content || response.data;
        setIsSearchMode(false);
      }

      setProducts(productsData);
      setHasMore(productsData.length === 20);
      setPage(0);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching products:', error);
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchText.trim()) {
      setSearchText('');
      setIsSearchMode(false);
      return;
    }
    setSearching(true);
    await fetchProducts(searchText);
    setSearching(false);
  };

  const clearSearch = () => {
    setSearchText('');
    setIsSearchMode(false);
    fetchProducts();
  };

  const loadMoreProducts = async () => {
    if (!hasMore || loading) return;
    try {
      const nextPage = page + 1;
      let newProducts: Product[] = [];

      if (isSearchMode && searchText.trim()) {
        const response = await SEARCH_PRODUCTS_BY_KEYWORD(searchText.trim(), nextPage, 20);
        newProducts = response.data.content || response.data;
      } else {
        const endpoint = `public/products?pageNumber=${nextPage}&pageSize=20&sortBy=${sortBy}&sortOrder=${sortOrder}`;
        const response = await GET_ALL(endpoint);
        newProducts = response.data.content || response.data;
      }

      if (newProducts.length > 0) {
        setProducts(prev => [...prev, ...newProducts]);
        setPage(nextPage);
        setHasMore(newProducts.length === 20);
      } else {
        setHasMore(false);
      }
    } catch (error) {
      console.error('Error loading more products:', error);
      setHasMore(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    if (isSearchMode && searchText.trim()) {
      await fetchProducts(searchText);
    } else {
      await fetchProducts();
    }
    setRefreshing(false);
  };

  const renderProduct = ({ item }: { item: Product }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('Detail', { productId: item.productId })}
    >
      <ImageBackground
        source={{ uri: GET_IMG('products', item.image) }}
        style={styles.image}
        imageStyle={{ borderRadius: 10 }}
      >
        <View style={styles.overlay}>
          <Text style={styles.title} numberOfLines={1}>{item.productName}</Text>
          <Text style={styles.subText}>{item.productWeight}</Text>
          <Text style={styles.price}>{item.price.toLocaleString()}đ</Text>
        </View>
      </ImageBackground>

      {/* Wishlist & Add to cart */}
      <View style={styles.actionsRow}>
        {/* <TouchableOpacity
          style={styles.iconButton}
          onPress={() => Alert.alert('Wishlist', 'Thêm vào danh sách yêu thích')}
        >
          <Ionicons name="heart-outline" size={20} color="#ff6b6b" />
        </TouchableOpacity> */}
        <TouchableOpacity style={styles.cartButton} >
          <Text style={styles.cartButtonText}>THÊM</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#A020F0" />
        <Text style={styles.loadingText}>Đang tải sản phẩm...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Thanh search trên cùng */}
      <View style={styles.searchContainer}>
        <TextInput
          placeholder="Tìm kiếm sản phẩm..."
          style={styles.searchInput}
          value={searchText}
          onChangeText={setSearchText}
          onSubmitEditing={handleSearch}
        />
        {searchText.length > 0 && (
          <TouchableOpacity onPress={clearSearch}>
            <Ionicons name="close-circle" size={22} color="#666" />
          </TouchableOpacity>
        )}
        <TouchableOpacity onPress={handleSearch} disabled={searching}>
          {searching
            ? <ActivityIndicator size="small" color="#A020F0" />
            : <Ionicons name="search" size={22} color="#A020F0" />}
        </TouchableOpacity>
      </View>

      {/* Filter sort */}
      <View style={styles.filterRow}>
        <Text style={styles.filterLabel}>Sắp xếp:</Text>
        <TouchableOpacity
          style={[styles.filterButton, sortBy === 'productName' && styles.activeFilter]}
          onPress={() => setSortBy('productName')}
        >
          <Text style={styles.filterText}>Tên</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, sortBy === 'price' && styles.activeFilter]}
          onPress={() => setSortBy('price')}
        >
          <Text style={styles.filterText}>Giá</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.filterButton}
          onPress={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
        >
          <Ionicons name={sortOrder === 'asc' ? 'arrow-up' : 'arrow-down'} size={16} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Danh sách sản phẩm */}
      <FlatList
        data={products}
        renderItem={renderProduct}
        keyExtractor={(item) => item.productId.toString()}
        numColumns={2}
        contentContainerStyle={styles.grid}
        showsVerticalScrollIndicator={false}
        onEndReached={loadMoreProducts}
        onEndReachedThreshold={0.1}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="search-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>
              {isSearchMode
                ? `Không tìm thấy sản phẩm nào cho "${searchText}"`
                : 'Không có sản phẩm nào'}
            </Text>
          </View>
        }
        ListFooterComponent={
          hasMore ? (
            <View style={styles.loadMoreContainer}>
              <ActivityIndicator size="small" color="#A020F0" />
              <Text style={styles.loadMoreText}>Đang tải thêm...</Text>
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  );
};

export default AllProductsScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingHorizontal: 10, paddingTop: 50 },

  // search
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#eee',
    borderRadius: 8,
    paddingHorizontal: 10,
    marginBottom: 10,
  },
  searchInput: { flex: 1, height: 40 },

  // filter
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  filterLabel: { marginRight: 8, fontSize: 14, color: '#444' },
  filterButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#A020F0',
    marginRight: 6,
  },
  activeFilter: { backgroundColor: '#000' },
  filterText: { color: '#fff', fontSize: 13 },

  // grid
  grid: { paddingBottom: 20 },
  card: {
    flex: 1,
    margin: 5,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#f9f9f9',
  },
  image: { height: 160, justifyContent: 'flex-end' },
  overlay: { backgroundColor: 'rgba(0,0,0,0.4)', padding: 8 },
  title: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  subText: { color: '#eee', fontSize: 12 },
  price: { color: '#FFD700', fontWeight: 'bold', fontSize: 14, marginTop: 4 },

  // actions
  actionsRow: { flexDirection: 'row', justifyContent: 'space-between', padding: 8 },
  iconButton: {
    backgroundColor: '#fff',
    padding: 6,
    borderRadius: 8,
    elevation: 2,
  },
  cartButton: {
    backgroundColor: '#A020F0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  cartButtonText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },

  // state
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 10, color: '#666' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyText: { fontSize: 15, color: '#666', textAlign: 'center', marginTop: 12 },

  loadMoreContainer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', padding: 12 },
  loadMoreText: { marginLeft: 8, fontSize: 14, color: '#666' },
});
