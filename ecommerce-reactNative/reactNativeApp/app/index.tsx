import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';

// Import các màn hình từ thư mục screens
import CartScreen from './Screens/CartScreen';
import HomeScreen from './Screens/HomeScreen';
import ProfileScreen from './Screens/ProfileScreen';
import LoginScreen from './Screens/LoginScreen';
import WishlistScreen from './Screens/WishListScreen';
import CategoryScreen from './Screens/CategoryScreen';
import SingUpScreen from './Screens/SignUpScreen';
import DetailScreen from './Screens/DetailScreen';
import CheckOutScreen from './Screens/CheckOutScreen';
import CheckOutCompl from './Screens/CheckOutCompl';
import ForgotPasswordScreen from './Screens/ForgotPasswordScreen';
import OrderScreen from './Screens/OrderScreen';
import ChatScreen from './Screens/ChatScreen';

export type RootStackParamList = {
  Home: undefined;
  Cart: undefined;
  Profile: undefined;
  Login: undefined;
  Wish: undefined;
  Cat: undefined;
  Sing: undefined;
  Detail: undefined;
  CheckOutScreen: undefined;
  CheckOutCompl: undefined;
  ForgotPassword: undefined;
  Order: undefined;
  Chat: undefined;

};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
        <Stack.Navigator initialRouteName="Login" screenOptions={{headerShown:false}}>
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen name="Cart" component={CartScreen}  />
          <Stack.Screen name="Profile" component={ProfileScreen}  />
          <Stack.Screen name="Login" component={LoginScreen}  />
          <Stack.Screen name="Wish" component={WishlistScreen} />
          <Stack.Screen name="Cat" component={CategoryScreen} />
          <Stack.Screen name="Sing" component={SingUpScreen} />
          <Stack.Screen name="Detail" component={DetailScreen} />
          <Stack.Screen name="CheckOutScreen" component={CheckOutScreen} />
          <Stack.Screen name="CheckOutCompl" component={CheckOutCompl} />
          <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
          <Stack.Screen name="Order" component={OrderScreen} />
          <Stack.Screen name="Chat" component={ChatScreen} />

        </Stack.Navigator>
  );
}
