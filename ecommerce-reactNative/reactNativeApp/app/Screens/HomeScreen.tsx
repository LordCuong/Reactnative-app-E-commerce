import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import MenuScreen from './HomeTabs/Home';
import ProfileScreen from './ProfileScreen';
import CartScreen from './CartScreen';
import WishlistScreen from './WishListScreen';
import CategoryScreen from './CategoryScreen';

const Tab = createBottomTabNavigator();

export default function HomeTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#8B5CF6',
          paddingBottom: 6,
          paddingTop: 6,
          height: 60,
        },
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'home';

          if (route.name === 'Home') {
            iconName = 'home';
          } 
          else if (route.name === 'Cat') {
            iconName = 'search';
          }
            else if (route.name === 'Wish') {
            iconName = 'heart';
          }
          else if (route.name === 'Cart') {
            iconName = 'bag';
          }
             else if (route.name === 'Profile') {
            iconName = 'person';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#fff',
        tabBarInactiveTintColor: '#eee',
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
      })}
    >
      <Tab.Screen name="Home" component={MenuScreen} options={{ title: 'Trang chủ' }}  />
      <Tab.Screen name="Cat" component={CategoryScreen} options={{ title: 'Sản phẩm' }} />
      <Tab.Screen name="Wish" component={WishlistScreen} options={{ title: 'Yêu thích' }} />
      <Tab.Screen name="Cart" component={CartScreen}options={{ title: 'Giỏ hàng' }}  />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Cá nhân' }}  />
    </Tab.Navigator>
  );
}
