import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  StatusBar,
  Alert
} from 'react-native';
import axios,{AxiosResponse} from 'axios';
import { FontAwesome, Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AntDesign } from '@expo/vector-icons';
import { registerUser,loginUser, POST_ADD, GET_ID } from '../Api/APIService';
import AsyncStorage from '@react-native-async-storage/async-storage';
type NavigationProp = NativeStackNavigationProp<any>;

const LoginScreen = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
const navigation = useNavigation <NavigationProp>();
const isValidEmail = (email: string) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};
const handleLogin = async () => {
  if (!email.trim() || !password.trim()) {
    Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ Email và Mật khẩu');
    return;
  }

  try {
    const success = await loginUser(email, password); // loginUser trả về boolean

    if (success) {
      Alert.alert('Đăng nhập thành công', `Chào mừng trở lại, ${email}`);
      await getOrCreateUserCart(email.trim());
      navigation.navigate('Home');
    } else {
      Alert.alert('Lỗi', 'Tài khoản không tồn tại hoặc mật khẩu sai');
    }
  } catch (error) {
    Alert.alert('Đăng nhập thất bại', 'Vui lòng kiểm tra lại email hoặc mật khẩu');
  }
};

const getOrCreateUserCart = async (userEmail: string) => {
    try {
      console.log('🔍 Getting cart for user:', userEmail);
      
      // Lấy thông tin user từ email để có cartId
      const userResponse = await GET_ID("public/users/email", encodeURIComponent(userEmail));
      console.log('👤 User response:', userResponse.data);
      
      if (userResponse.data && userResponse.data.cart && userResponse.data.cart.cartId) {
        // Người dùng đã có cart, lưu cartId
        const cartId = userResponse.data.cart.cartId;
        await AsyncStorage.setItem('cartId', cartId.toString());
        await AsyncStorage.setItem('user-email', userEmail);
        console.log('✅ Đã lấy cartId hiện tại:', cartId);
      } else {
        // Tạo cart mới cho người dùng
        console.log('🆕 Creating new cart for user');
        const createCartResponse = await POST_ADD("public/carts", {
          userEmail: userEmail
        });
        
        if (createCartResponse.data && createCartResponse.data.cartId) {
          const cartId = createCartResponse.data.cartId;
          await AsyncStorage.setItem('cartId', cartId.toString());
          await AsyncStorage.setItem('user-email', userEmail);
          console.log('✅ Đã tạo cartId mới:', cartId);
        } else {
          console.log('⚠️ Không thể tạo cart, sử dụng fallback');
          // Fallback: sử dụng cartId mặc định
          await AsyncStorage.setItem('cartId', '1');
          await AsyncStorage.setItem('user-email', userEmail);
          console.log('🔄 Sử dụng cartId mặc định: 1');
        }
      }
    } catch (error) {
      console.error('❌ Lỗi khi lấy/tạo cart:', error);
      // Fallback: sử dụng cartId mặc định
      await AsyncStorage.setItem('cartId', '1');
      await AsyncStorage.setItem('user-email', userEmail);
      console.log('🔄 Sử dụng cartId mặc định do lỗi:', error);
    }
  };

  return (
    <View style={styles.container}>
    <StatusBar barStyle="light-content" backgroundColor="#8B5CF6" />
        
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Đăng nhập </Text>
      </View>

      <Text style={styles.subtitle}></Text>

      <View style={styles.socialButtons}>
        <TouchableOpacity style={styles.googleBtn}>
            <AntDesign name="google" size={24} color="#DB4437" style={{ marginRight: 10 }} />
          <Text style={styles.googleText}>Google</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.facebookBtn}>
        <FontAwesome name="facebook" size={24} color="#f7f7f7" style={{ marginRight: 10 }} />
          <Text style={styles.facebookText}>Facebook</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.or}>Hoặc</Text>

      <View style={styles.inputContainer}>
        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
        />
        <Text style={styles.label}>Mật khẩu</Text>
        <View style={styles.passwordInput}>
          <TextInput
            style={{ flex: 1 }}
            placeholder="Mật khẩu"
            secureTextEntry={!showPassword}
            value={password}
            onChangeText={setPassword}
          />
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            <Ionicons
              name={showPassword ? 'eye-off' : 'eye'}
              size={20}
              color="#888"
            />
          </TouchableOpacity>
        </View>
      </View>

<TouchableOpacity
  style={styles.joinBtn}
  onPress={handleLogin} // gọi handleLogin tại đây
>
  <Text style={styles.joinText}>Đăng nhập</Text>
</TouchableOpacity>

      <TouchableOpacity
onPress={() => navigation.navigate('ForgotPassword')}      >
        <Text style={styles.forgotPassword}>Quên mật khẩu?</Text>
      </TouchableOpacity>

      <View style={styles.signupContainer}>
        <Text style={styles.signupText}>Bạn chưa có tài khoản? </Text>
        <TouchableOpacity
  onPress={() => navigation.navigate('Sing')}>
          <Text style={styles.signupLink}>Đăng kí ngay</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default LoginScreen;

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
    subtitle: {
    textAlign: 'center',
    color: '#888',
    fontSize: 13,
    marginVertical: 20,
  },
  socialButtons: {
        paddingHorizontal: 10,

    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  googleBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    marginRight: 10,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 5,
  },
  facebookBtn: { 
    backgroundColor: '#3B5998',
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    marginRight: 10,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 5,
  },
  googleText: {
    marginLeft: 5,
    fontSize: 14,
    fontWeight: '500',
  },
  facebookText: {
    color: '#fff',
    fontWeight: '500',
    fontSize: 14,
  },
  socialIcon: {
    width: 20,
    height: 20,
  },
  or: {
    textAlign: 'center',
    color: '#888',
    marginVertical: 15,
  },
  inputContainer: {
        paddingHorizontal: 10,

    marginTop: 10,
  },
  label: {
    fontSize: 13,
    color: '#444',
    marginBottom: 5,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 4,
    padding: 10,
    marginBottom: 15,
  },
  passwordInput: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 4,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  joinBtn: {
    paddingHorizontal: 10,
    backgroundColor: '#7C3AED',
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 5,
    marginTop: 20,
  },
  joinText: {
    
    color: '#fff',
    fontWeight: 'bold',
  },
  forgotPassword: {
    color: '#aaa',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 15,
    textDecorationLine: 'underline',
  },
  signupContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  signupText: {
    color: '#333',
  },
  signupLink: {
    color: '#7C3AED',
    textDecorationLine: 'underline',
  },
});
