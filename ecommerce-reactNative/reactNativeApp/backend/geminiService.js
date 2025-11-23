import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from "axios";
import { handleVNPayPayment } from './VNPAY';
import { GET_ID, GET_IMG, POST_ADD } from '../app/Api/APIService';

const GROQ_KEY = "...";
const API_BASE_URL = "http://10.17.8.233:8080";

// ===================== GỌI GROQ API =====================
async function callGroq(prompt) {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${GROQ_KEY}`,
        },
        body: JSON.stringify({
            model: "llama3-8b-8192",
            messages: [
                {
                    role: "system",
                    content: "Bạn là trợ lý AI luôn trả lời bằng tiếng Việt."
                },
                { role: "user", content: prompt }
            ],
        }),
    });

    if (!res.ok) throw new Error(`Groq API lỗi: ${res.status}`);
    const data = await res.json();
    return { response: { text: () => data.choices[0].message.content } };
}

async function callAI(prompt) {
    return await callGroq(prompt + "\n(Hãy trả lời bằng tiếng Việt)");
}

// ===================== GỬI TIN NHẮN CHAT =====================
export async function sendMessageToChat(userMessage) {
    try {
        await saveChatMessage("user", userMessage);

        const lowerMsg = userMessage.toLowerCase();
        const lastProductsStr = await AsyncStorage.getItem("last-searched-products");
        let reply = "";

        // 1️⃣ Thêm vào giỏ hàng theo số thứ tự (hỗ trợ nhiều mục)
        const addMatches = lowerMsg.match(/(?:thêm|mua)\s+([\d,\s và]+)/);
        if (addMatches) {
            if (!lastProductsStr) {
                reply = "⚠️ Bạn chưa tìm sản phẩm nào để thêm vào giỏ.";
            } else {
                const indexes = addMatches[1]
                    .split(/[, và]+/)  // hỗ trợ nhiều số, ngăn cách bằng "," hoặc "và"
                    .map(num => parseInt(num.trim(), 10) - 1) // -1 vì index bắt đầu từ 0
                    .filter(i => !isNaN(i) && i >= 0);

                if (indexes.length === 0) {
                    reply = "❌ Không nhận diện được số thứ tự sản phẩm.";
                } else {
                    let results = [];
                    for (const idx of indexes) {
                        results.push(await handleAddToCart(idx));
                    }
                    reply = results.join("\n");
                }
            }
            await saveChatMessage("bot", reply);
            return reply;
        }

        // 2️⃣ Thêm vào giỏ hàng mặc định
        if (lowerMsg.includes("thêm giỏ hàng") || lowerMsg.includes("mua")) {
            if (!lastProductsStr) {
                reply = "⚠️ Bạn chưa tìm sản phẩm nào để thêm vào giỏ.";
            } else {
                reply = await handleAddToCart(0);
            }
            await saveChatMessage("bot", reply);
            return reply;
        }

        // 3️⃣ Xem / tìm sản phẩm
        if (lowerMsg.includes("xem sản phẩm") || lowerMsg.includes("tìm sản phẩm")) {
            const keyword = userMessage.replace(/tôi muốn xem sản phẩm|tìm sản phẩm/gi, "").trim();
            if (!keyword) {
                reply = "❌ Bạn muốn xem sản phẩm gì?";
            } else {
                reply = await searchProduct(keyword);
            }
            await saveChatMessage("bot", reply);
            return reply;
        }

        // 3.1️⃣ Đề xuất sản phẩm khi thiếu
        if (
            lowerMsg.includes("thiếu sản phẩm") ||
            lowerMsg.includes("đề xuất cho tôi") ||
            lowerMsg.includes("gợi ý sản phẩm") ||
            lowerMsg.includes("tôi cần sản phẩm")
        ) {
            const token = await AsyncStorage.getItem("token");
            const res = await axios.get(`${API_BASE_URL}/api/public/products?pageNumber=0&pageSize=10`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const products = res.data?.content || [];
            let reply = "";
            if (products.length === 0) {
                reply = "❌ Không tìm thấy sản phẩm để đề xuất.";
            } else {
                await AsyncStorage.setItem("last-searched-products", JSON.stringify(products));
                reply = `📦 Gợi ý các sản phẩm bạn có thể quan tâm:\n`;
                products.forEach((p, i) => {
                    reply += `\n${i + 1}. ${p.productName} (${Number(p.price).toLocaleString()} đ)}\n`;
                });
            }
            await saveChatMessage("bot", reply);
            return reply;
        }

        // 4️⃣ Thanh toán giỏ hàng
        if (lowerMsg.includes("thanh toán")) {
            const method = lowerMsg.includes("vnpay") ? "VNPay" :
                lowerMsg.includes("paypal") ? "PayPal" :
                    lowerMsg.includes("tiền mặt") || lowerMsg.includes("cash") ? "Cash" :
                        "Card";
            reply = await handleChatPayment(method);
            await saveChatMessage("bot", reply);
            return reply;
        }

        // 5️⃣ Chat bình thường
        const chatRes = await callAI(userMessage);
        reply = chatRes.response.text();
        await saveChatMessage("bot", reply);
        return reply;

    } catch (error) {
        console.error("❌ Chat error:", error);
        return "Xin lỗi, tôi gặp sự cố khi xử lý.";
    }
}

// ===================== Tìm sản phẩm =====================
async function searchProduct(keyword) {
    try {
        const token = await AsyncStorage.getItem("token");
        const searchUrl = `${API_BASE_URL}/api/public/products/keyword/${encodeURIComponent(keyword)}`;
        const res = await axios.get(searchUrl, {
            headers: { Authorization: `Bearer ${token}` },
            params: {
                pageNumber: 0,
                pageSize: 5,
                sortBy: "productId",
                sortOrder: "asc",
                categoryId: 0
            }
        });

        const { content: products = [] } = res.data || {};

        if (products.length === 0) {
            return `Không tìm thấy sản phẩm nào cho "${keyword}".`;
        }

        await AsyncStorage.setItem("last-searched-products", JSON.stringify(products));

        let reply = `Có ${products.length} sản phẩm cho "${keyword}":\n`;
        products.forEach((p, i) => {
            reply += `\n${i + 1}. ${p.productName} (${Number(p.price).toLocaleString()} đ)\nẢnh: ${{ uri: GET_IMG("products", p.image) } || "Không có"}\n`;
        });

        return reply;
    } catch (error) {
        console.error("Lỗi tìm kiếm sản phẩm:", error.response?.status, error.response?.data);
        if (error.response?.status === 401) {
            return "❌ Token không hợp lệ hoặc đã hết hạn. Vui lòng đăng nhập lại.";
        }
        return `❌ Có lỗi xảy ra khi tìm kiếm: ${error.message}`;
    }
}

// ===================== Thêm sản phẩm vào giỏ =====================
async function handleAddToCart(index = 0) {
    const lastProductsStr = await AsyncStorage.getItem("last-searched-products");
    if (!lastProductsStr) return "⚠️ Không có sản phẩm nào để thêm.";

    const lastProducts = JSON.parse(lastProductsStr);
    const productToAdd = lastProducts[index];
    if (!productToAdd?.productId) return "❌ Không tìm thấy sản phẩm.";

    try {
        const [token, email] = await Promise.all([
            AsyncStorage.getItem("token"),
            AsyncStorage.getItem("user-email")
        ]);

        if (!token || !email) {
            return "❌ Bạn cần đăng nhập để thêm sản phẩm vào giỏ hàng.";
        }

        const userResponse = await axios.get(`${API_BASE_URL}/api/public/users/email/${encodeURIComponent(email)}`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        const cartId = userResponse.data.cart.cartId;

        const endpoint = `public/carts/${cartId}/products/${productToAdd.productId}/quantity/1`;

        await axios.post(`${API_BASE_URL}/api/${endpoint}`, null, {
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`
            }
        });

        return `✅ Đã thêm "${productToAdd.productName}" vào giỏ hàng.`;
    } catch (error) {
        console.error("Lỗi thêm vào giỏ hàng:", error.response?.status, error.response?.data);
        if (error.response?.status === 401) {
            return "❌ Token không hợp lệ hoặc đã hết hạn. Vui lòng đăng nhập lại.";
        }
        return `❌ Có lỗi xảy ra khi thêm vào giỏ hàng: ${error.message}`;
    }
}

// ===================== Thanh toán từ chat =====================
async function handleChatPayment(selectedMethod) {
    try {
        const [token, email] = await Promise.all([
            AsyncStorage.getItem("token"),
            AsyncStorage.getItem("user-email")
        ]);

        if (!email || !token) {
            return "⚠️ Thiếu thông tin để thanh toán.";
        }

        const userResponse = await axios.get(`${API_BASE_URL}/api/public/users/email/${encodeURIComponent(email)}`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        const cartId = userResponse.data.cart.cartId;

        const cartRes = await axios.get(`${API_BASE_URL}/api/public/users/${email}/carts/${cartId}`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        const products = cartRes?.data?.products || [];
        if (products.length === 0) return "⚠️ Giỏ hàng đang trống.";

        const cartItems = products.map(item => ({
            id: item.productId || item.id,
            productName: item.productName,
            price: item.price,
            image: item.image,
            quantity: item.quantity,
            categoryId: item.categoryId,
            categoryName: item.categoryName
        }));

        const totalAmount = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

        const orderItems = cartItems.map(item => ({
            product: {
                productId: item.id,
                productName: item.productName,
                image: item.image,
                description: "",
                quantity: item.quantity,
                price: item.price,
                discount: 0,
                specialPrice: item.price,
                category: {
                    categoryId: item.categoryId,
                    categoryName: item.categoryName,
                },
            },
            quantity: item.quantity,
            discount: 0,
            orderedProductPrice: item.price,
        }));

        if (selectedMethod.toLowerCase() === "vnpay") {
            const vnpayResult = await handleChatVNPay(cartItems);
            if (vnpayResult?.success) {
                return vnpayResult.message;
            } else {
                return vnpayResult.error;
            }
        }

        if (selectedMethod.toLowerCase() === "paypal") {
            const res = await axios.post(`${API_BASE_URL}/api/public/payment/paypal`, { totalAmount });
            return `💳 Thanh toán PayPal tại: ${res.data.paymentUrl}`;
        }

        await axios.post(
            `${API_BASE_URL}/api/public/users/${email}/carts/${cartId}/payments/${selectedMethod}/order`,
            {
                orderItems,
                orderDate: new Date().toISOString().slice(0, 10),
                payment: { paymentMethod: selectedMethod },
                totalAmount,
            },
            { headers: { Authorization: `Bearer ${token}` } }
        );
        return `✅ Thanh toán thành công bằng ${selectedMethod}!`;

    } catch (err) {
        console.error("❌ Lỗi thanh toán:", err);
        return "❌ Không thể thanh toán, vui lòng thử lại.";
    }
}

// ===================== Thanh toán VNPay từ chat =====================
export async function handleChatVNPay(cartItems) {
    try {
        const [token, email] = await Promise.all([
            AsyncStorage.getItem("token"),
            AsyncStorage.getItem("user-email"),
        ]);

        if (!token || !email) {
            return { success: false, error: "⚠️ Thiếu thông tin đăng nhập để thanh toán." };
        }

        const userResponse = await axios.get(
            `${API_BASE_URL}/api/public/users/email/${encodeURIComponent(email)}`,
            { headers: { Authorization: `Bearer ${token}` } }
        );
        const cartId = userResponse.data.cart.cartId;

        const vnpayResult = await handleVNPayPayment(cartItems);
        console.log("Chat VNPay result:", vnpayResult);

        if (vnpayResult?.success) {
            const totalAmount = cartItems.reduce(
                (sum, item) => sum + item.price * item.quantity,
                0
            );

            const orderItems = cartItems.map((item) => ({
                product: {
                    productId: item.id,
                    productName: item.productName,
                    image: item.image,
                    description: "",
                    quantity: item.quantity,
                    price: item.price,
                    discount: 0,
                    specialPrice: item.price,
                    category: {
                        categoryId: item.categoryId || 0,
                        categoryName: item.categoryName || "",
                    },
                },
                quantity: item.quantity,
                discount: 0,
                orderedProductPrice: item.price,
            }));

            await axios.post(
                `${API_BASE_URL}/api/public/users/${email}/carts/${cartId}/payments/VNPay/order`,
                {
                    address: "Địa chỉ mặc định từ chat",
                    note: "Đặt hàng qua chat AI",
                    orderItems,
                    orderDate: new Date().toISOString().slice(0, 10),
                    payment: { paymentMethod: "VNPay" },
                    totalAmount,
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            await AsyncStorage.removeItem("cart-items");
            // await AsyncStorage.removeItem("cartId");

            return { success: true, message: "✅ Thanh toán VNPay thành công! Đơn hàng đã được tạo." };
        } else {
            return {
                success: false,
                error: vnpayResult?.error || "❌ VNPay không xác nhận giao dịch thành công.",
            };
        }
    } catch (err) {
        console.error("❌ Lỗi handleChatVNPay:", err);
        return { success: false, error: "❌ Lỗi khi xử lý VNPay từ chat." };
    }
}

// ===================== Lưu & tải lịch sử chat =====================
async function saveChatMessage(role, message) {
    const historyStr = await AsyncStorage.getItem("chat-history");
    const history = historyStr ? JSON.parse(historyStr) : [];
    history.push({ role, message });
    await AsyncStorage.setItem("chat-history", JSON.stringify(history));
}

export async function loadChatHistory() {
    const historyStr = await AsyncStorage.getItem("chat-history");
    return historyStr ? JSON.parse(historyStr) : [];
}

export async function clearChatHistory() {
    await AsyncStorage.removeItem("chat-history");
}