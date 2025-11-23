import axios from "axios";
import dayjs from "dayjs";
import { Buffer } from "buffer";
import { Platform, Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as WebBrowser from "expo-web-browser";

// ===== STORAGE CROSS-PLATFORM =====
const getItem = async (key) => {
  if (Platform.OS === "web") {
    return localStorage.getItem(key);
  }
  return await AsyncStorage.getItem(key);
};

// ===== ALERT CROSS-PLATFORM =====
const showAlert = (title, message) => {
  if (Platform.OS === "web") {
    alert(`${title}\n${message}`);
  } else {
    Alert.alert(title, message);
  }
};

// ===== OPEN BROWSER CROSS-PLATFORM =====
const openBrowser = async (url) => {
  if (Platform.OS === "web") {
    window.open(url, "_blank");
  } else {
    await WebBrowser.openBrowserAsync(url);
  }
};
// ===== PAYPAL CONFIG =====
const PAYPAL_CLIENT_ID = "AdHvkDO2D8okaITo1UkkUPIjgHk5vRqpMFyErJfQoVK53J3_m_N66AHSGgdl7Q2duIUzXordx23_czg2";
const PAYPAL_SECRET = "EKS4FMirO4io6tbJUj-Cda9VlT7R741zfXQoqCaIYeiYOoLf1TMuEm_qsaoscI61iCe2kuixV_qiAe4w";
const PAYPAL_API_BASE = "https://api-m.sandbox.paypal.com"; // sandbox
const PAYPAL_RETURN_URL = "https://example.com/success"; // Đổi sang domain thật
const PAYPAL_CANCEL_URL = "https://example.com/cancel";   // Đổi sang domain thật

// ===== Lấy Access Token PayPal =====
async function getPayPalAccessToken() {
  const auth = Buffer.from(`${PAYPAL_CLIENT_ID}:${PAYPAL_SECRET}`).toString("base64");
  const res = await axios.post(
    `${PAYPAL_API_BASE}/v1/oauth2/token`,
    "grant_type=client_credentials",
    {
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
    }
  );
  return res.data.access_token;
}

// ===== Xử lý thanh toán PayPal =====
export const handlePayPalPayment = async (cartItems, navigation) => {
  try {
    const email = await getItem("user-email");
    if (!email || cartItems.length === 0) {
      showAlert("Lỗi", "Thiếu thông tin đặt hàng");
      return false;
    }

    const totalAmount = cartItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    const accessToken = await getPayPalAccessToken();

    // 1️⃣ Tạo order PayPal
    const orderRes = await axios.post(
      `${PAYPAL_API_BASE}/v2/checkout/orders`,
      {
        intent: "CAPTURE",
        purchase_units: [
          {
            amount: {
              currency_code: "USD",
              value: (totalAmount / 24000).toFixed(2),
            },
          },
        ],
        application_context: {
          brand_name: "MyShop",
          landing_page: "NO_PREFERENCE",
          user_action: "PAY_NOW",
          return_url: PAYPAL_RETURN_URL,
          cancel_url: PAYPAL_CANCEL_URL,
        },
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      }
    );

    const approvalUrl = orderRes.data.links.find(
      (link) => link.rel === "approve"
    )?.href;

    if (!approvalUrl) {
      showAlert("Lỗi", "Không lấy được link thanh toán PayPal");
      return false;
    }

    // 2️⃣ Mở trình duyệt PayPal
    await openBrowser(approvalUrl);
    // showAlert("Chuyển tới PayPal", "Bạn sẽ được chuyển đến trang thanh toán PayPal.");

    // ✅ Luôn trả về true để checkout lưu order ngay
    return true;

  } catch (err) {
    console.error("❌ Lỗi PayPal:", err.response?.data || err.message);
    showAlert("Lỗi", "Thanh toán PayPal thất bại");
    return false;
  }
};
