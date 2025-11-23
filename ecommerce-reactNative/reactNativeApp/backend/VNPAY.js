//vnpay
// vnpay.js
import AsyncStorage from "@react-native-async-storage/async-storage";
import CryptoJS from "crypto-js";
import dayjs from "dayjs";
import * as WebBrowser from "expo-web-browser";
import querystring from "query-string";
import { Alert, Platform } from "react-native";

// ===== STORAGE CROSS-PLATFORM =====
const getItem = async (key) => {
  if (Platform.OS === "web") return localStorage.getItem(key);
  return await AsyncStorage.getItem(key);
};

// ===== ALERT CROSS-PLATFORM =====
const showAlert = (title, message) => {
  if (Platform.OS === "web") alert(`${title}\n${message}`);
  else Alert.alert(title, message);
};

// ===== VNPay config =====
const vnp_TmnCode = "WBK261SX";
const vnp_HashSecret = "RF46M61221DP9SJGL1QQNP939NJLL5X6";
const vnp_Url = "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html";

// ✅ Backend của bạn (để nhận callback + status)
// Thay đổi từ localhost sang IP thực tế để app mobile có thể kết nối
const backendBaseURL = "http://10.17.8.233:3000";
const vnp_ReturnUrl = `${backendBaseURL}/api/payment/vnpay-return`;

// ===== Poll trạng thái thanh toán theo txnRef =====
async function pollPaymentStatus(txnRef, { timeoutMs = 90000, intervalMs = 2000 } = {}) {
  const start = Date.now();

  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${backendBaseURL}/api/payment/status/${txnRef}`);
      const json = await res.json();

      if (json?.found) {
        const data = json.data || {};

        // ✅ Xác định thành công dựa vào mã từ VNPay
        const isSuccess = data.vnp_ResponseCode === "00" && data.vnp_TransactionStatus === "00";

        return { success: isSuccess, data };
      }
    } catch (e) {
      // bỏ qua lỗi tạm thời
    }
    await new Promise((r) => setTimeout(r, intervalMs));
  }
  return { success: false, data: null };
}

export const handleVNPayPayment = async (cartItems, navigation) => {
  try {
    console.log("VNPAY: Starting payment process");
    console.log("VNPAY: Cart items received:", cartItems);
    
    const email = await getItem("user-email");
    console.log("VNPAY: User email:", email);
    
    if (!email) {
      showAlert("Lỗi", "Không tìm thấy thông tin người dùng");
      return { success: false, error: "Không tìm thấy thông tin người dùng" };
    }
    
    if (!Array.isArray(cartItems) || cartItems.length === 0) {
      showAlert("Lỗi", "Giỏ hàng trống");
      return { success: false, error: "Giỏ hàng trống" };
    }

    const totalAmount = cartItems.reduce(
      (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1),
      0
    );

    const now = new Date();
    const createDate = dayjs(now).format("YYYYMMDDHHmmss");
    const orderId = dayjs(now).format("HHmmss"); // dùng làm vnp_TxnRef

    const vnp_Params = {
      vnp_Version: "2.1.0",
      vnp_Command: "pay",
      vnp_TmnCode,
      vnp_Locale: "vn",
      vnp_CurrCode: "VND",
      vnp_TxnRef: orderId,
      vnp_OrderInfo: `Thanh toan don hang #${orderId}`,
      vnp_OrderType: "other",
      vnp_Amount: Math.round(totalAmount * 100),
      vnp_ReturnUrl: vnp_ReturnUrl, // VNPay redirect về backend
      vnp_IpAddr: "192.168.1.1",
      vnp_CreateDate: createDate
    };

    // Ký tham số
    const encodeValue = (v) => encodeURIComponent(String(v)).replace(/%20/g, "+");
const sortedKeys = Object.keys(vnp_Params).sort();

    const signedParams = {};
    sortedKeys.forEach((k) => {
      const val = vnp_Params[k];
      if (val !== undefined && val !== null && String(val).length > 0) {
        signedParams[k] = encodeValue(val);
      }
    });

    const signData = Object.keys(signedParams)
      .map((k) => `${k}=${signedParams[k]}`)
      .join("&");

    const secureHash = CryptoJS.HmacSHA512(signData, vnp_HashSecret).toString(
      CryptoJS.enc.Hex
    );

    signedParams["vnp_SecureHashType"] = "HmacSHA512";
    signedParams["vnp_SecureHash"] = secureHash;

    const paymentUrl = `${vnp_Url}?${querystring.stringify(signedParams, { encode: false })}`;
    console.log("VNPay paymentUrl:", paymentUrl);

    // 1) Mở VNPay trong trình duyệt
    await WebBrowser.openBrowserAsync(paymentUrl);

    // 2) POLL backend để lấy kết quả theo vnp_TxnRef (orderId)
    const result = await pollPaymentStatus(orderId);

    if (result.success) {
      showAlert("Thành công", "Thanh toán VNPay thành công");
      return { success: true, data: result.data }; // ← Checkout chỉ cần success:true là lưu order
    } else {
      showAlert("Thất bại", "VNPay không xác nhận giao dịch thành công");
      return { success: false, data: result.data };
    }
  } catch (err) {
    console.error("❌ Lỗi VNPAY:", err);
    showAlert("Lỗi", "Thanh toán VNPAY thất bại: " + (err.message || "Lỗi không xác định"));
    return { success: false, error: err.message };
  }
};