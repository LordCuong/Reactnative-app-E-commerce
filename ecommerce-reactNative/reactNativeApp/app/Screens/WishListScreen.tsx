import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { Ionicons, Feather } from '@expo/vector-icons';

const wishlistItems = [
  {
    id: '1',
    name: 'Pull and deer',
    brand: 'Fancy',
    price: 234.9,
    image: 'https://i.imgur.com/UYiroysl.jpg',
  },
  {
    id: '2',
    name: 'Pull and deer',
    brand: 'Fancy',
    price: 234.9,
    image: 'https://i.imgur.com/UPrs1EWl.jpg',
  },
  {
    id: '3',
    name: 'Pull and deer',
    brand: 'Fancy',
    price: 234.9,
    image: 'https://i.imgur.com/MABUbpDl.jpg',
  },
];

export default function WishlistScreen({ navigation }) {
  const renderItem = ({ item }) => (
    <View style={styles.itemContainer}>
      <Image source={{ uri: item.image }} style={styles.productImage} />
      <View style={styles.itemContent}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.brand}>{item.brand}</Text>
            <Text style={styles.price}>${item.price.toFixed(2)}</Text>
          </View>
          <TouchableOpacity>
            <Feather name="trash-2" size={20} color="#aaa" />
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={styles.addBtn}>
          <Text style={styles.addText}>Thêm vào giỏ hàng</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      {/* Header */}
      <View style={styles.header}>
        <StatusBar barStyle="light-content" backgroundColor="#8B5CF6" />
        <Text style={styles.headerTitle}>Yêu thích</Text>
        <TouchableOpacity>
          <Text style={styles.editText}>sửa</Text>
        </TouchableOpacity>
      </View>

      {/* Danh sách sản phẩm */}
      <FlatList
        data={wishlistItems}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ paddingBottom: 20 }}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}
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
  editText: {
    color: '#fff',
    fontSize: 16,
  },
  itemContainer: {
    flexDirection: 'row',
    padding: 16,
    borderBottomColor: '#ddd',
    borderBottomWidth: 1,
    alignItems: 'flex-start',
  },
  productImage: {
    width: 90,
    height: 120,
    resizeMode: 'cover',
    borderRadius: 8,
    marginRight: 12,
  },
  itemContent: {
    flex: 1,
    justifyContent: 'space-between',
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
  },
  brand: {
    fontSize: 14,
    color: '#888',
    marginTop: 2,
  },
  price: {
    fontSize: 16,
    color: '#7A40F2',
    marginTop: 8,
    fontWeight: 'bold',
  },
  addBtn: {
    marginTop: 10,
    backgroundColor: '#7A40F2',
    paddingVertical: 10,
    borderRadius: 4,
    alignItems: 'center',
  },
  addText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
});
