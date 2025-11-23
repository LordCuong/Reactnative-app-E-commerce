import { AntDesign, FontAwesome, Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import axios from "axios";
import React, { useState } from 'react';
import {
  Alert,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

type NavigationProp = NativeStackNavigationProp<any>;

const SingUpScreen = () => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  // const [confirmPass, setConfirmPass] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const navigation = useNavigation<NavigationProp>();

  // 👉 Logic đăng ký
  const handleSignUp = async () => {
    if (!firstName || !lastName || !mobileNumber || !email || !password ) {
      Alert.alert("Thông báo", "Vui lòng nhập đầy đủ thông tin.");
      return;
    }

    const payload = {
      userId: 0,
      firstName,
      lastName,
      mobileNumber,
      email,
      password,
      roles: [
        {
          roleId: 102,
          roleName: "USER"
        }
      ],
      address: {
        addressId: 0,
        street: "string",
        buildingName: "string",
        city: "string",
        state: "string",
        country: "string",
        pincode: "string"
      },
      cart: {
        cartId: 0,
        totalPrice: 0,
        products: []
      }
    };

    try {
      const res = await axios.post(
        "http://10.17.8.233:8080/api/register",
        payload,
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      Alert.alert("Đăng ký thành công", "Bạn có thể đăng nhập.");
      navigation.navigate("Login" as never);
    } catch (error: any) {
      if (error.response) {
        let errorMessage = "Đăng ký thất bại. Vui lòng kiểm tra lại thông tin.";

        if (error.response.data?.message) {
          errorMessage = error.response.data.message;
        } else if (Array.isArray(error.response.data?.errors)) {
          errorMessage = error.response.data.errors.join("\n");
        }

        Alert.alert("Lỗi", errorMessage);
      } else if (error.request) {
        Alert.alert("Lỗi", "Không thể kết nối đến máy chủ.");
      } else {
        Alert.alert("Lỗi", error.message);
      }
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#8B5CF6" />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>Đăng Kí </Text>
      </View>

      <Text style={styles.subtitle}>Hoặc đăng nhập với</Text>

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
        {/* Họ */}
        <Text style={styles.label}>Họ</Text>
        <TextInput
          style={styles.input}
          placeholder="Nhập họ"
          value={firstName}
          onChangeText={setFirstName}
        />

        {/* Tên */}
        <Text style={styles.label}>Tên</Text>
        <TextInput
          style={styles.input}
          placeholder="Nhập tên"
          value={lastName}
          onChangeText={setLastName}
        />

        {/* Số điện thoại */}
        <Text style={styles.label}>Số điện thoại</Text>
        <TextInput
          style={styles.input}
          placeholder="Số điện thoại"
          keyboardType="phone-pad"
          value={mobileNumber}
          onChangeText={setMobileNumber}
        />

        {/* Email */}
        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
        />

        {/* Mật khẩu */}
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

        {/* Xác nhận mật khẩu */}
        {/* <Text style={styles.label}>Xác nhận mật khẩu</Text>
        <View style={styles.passwordInput}>
          <TextInput
            style={{ flex: 1 }}
            placeholder="Xác nhận mật khẩu"
            secureTextEntry={!showPassword}
            value={confirmPass}
            onChangeText={setConfirmPass}
          />
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            <Ionicons
              name={showPassword ? 'eye-off' : 'eye'}
              size={20}
              color="#888"
            />
          </TouchableOpacity>
        </View> */}
      </View>

      <TouchableOpacity
        style={styles.joinBtn}
        onPress={handleSignUp}
      >
        <Text style={styles.joinText}>Đăng kí</Text>
      </TouchableOpacity>

      <View style={styles.signupContainer}>
        <Text style={styles.signupText}>Bạn đã có tài khoản? </Text>
        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
          <Text style={styles.signupLink}>Đăng nhập ngay</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default SingUpScreen;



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
