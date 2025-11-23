// server.js
import bcrypt from "bcrypt";
import bodyParser from "body-parser";
import cors from "cors";
import crypto from "crypto";
import express from "express";
import mysql from "mysql2/promise";
import nodemailer from "nodemailer";

const app = express();
app.use(cors());
app.use(bodyParser.json());

// ===== Kết nối MySQL =====
const db = await mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "example05"
});

// ===== SMTP Gmail =====
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "cuongle0838723011@gmail.com",
    pass: "vcoa estb mcrs itri"
  }
});

// ===== Route quên mật khẩu (giữ nguyên) =====
app.post("/forgot-password", async (req, res) => {
  const { email } = req.body;
  try {
    const [rows] = await db.execute("SELECT * FROM users WHERE email = ?", [email]);
    if (rows.length === 0) return res.status(404).json({ message: "Email không tồn tại" });

    const newPassword = Math.random().toString(36).slice(-8);
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await db.execute("UPDATE users SET password = ? WHERE email = ?", [hashedPassword, email]);

    await transporter.sendMail({
      from: "youremail@gmail.com",
      to: email,
      subject: "Mật khẩu mới của bạn",
      text: `Mật khẩu mới: ${newPassword}`
    });

    res.json({ message: "Mật khẩu mới đã được gửi qua email" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Có lỗi xảy ra" });
  }
});

// ===== VNPay config =====
const vnp_TmnCode = "WBK261SX";
const vnp_HashSecret = "RF46M61221DP9SJGL1QQNP939NJLL5X6";

// ✅ Bộ nhớ tạm lưu trạng thái thanh toán theo vnp_TxnRef
//   { success: boolean, data: object, at: number }
const vnpayStatus = new Map();

// ===== VNPay Return (VNPay sẽ redirect về đây) =====
app.get("/api/payment/vnpay-return", (req, res) => {
  try {
    console.log("VNPay callback received:", req.query);
    
    let vnp_Params = { ...req.query };
    const secureHashFromVNPay = vnp_Params["vnp_SecureHash"];

    // Bỏ các trường hash ra khỏi object để ký lại
    delete vnp_Params["vnp_SecureHash"];
    delete vnp_Params["vnp_SecureHashType"];

    // Sắp xếp key
    vnp_Params = Object.keys(vnp_Params)
      .sort()
      .reduce((acc, key) => {
        acc[key] = vnp_Params[key];
        return acc;
      }, {});

    // Tạo chuỗi ký
    const signData = Object.keys(vnp_Params)
      .map((k) => `${k}=${vnp_Params[k]}`)
      .join("&");

    console.log("Sign data:", signData);

    // Ký lại bằng secret
    const computedHash = crypto
      .createHmac("sha512", vnp_HashSecret)
      .update(signData, "utf-8")
      .digest("hex");

    const isHashValid =
      computedHash.toUpperCase() === String(secureHashFromVNPay || "").toUpperCase();

    console.log("Hash validation:", {
      computed: computedHash.toUpperCase(),
      received: String(secureHashFromVNPay || "").toUpperCase(),
      isValid: isHashValid
    });

    const isSuccess =
      isHashValid &&
      vnp_Params["vnp_ResponseCode"] === "00" &&
      vnp_Params["vnp_TransactionStatus"] === "00";

    // Lưu trạng thái theo vnp_TxnRef để app query lại
    const txnRef = vnp_Params["vnp_TxnRef"];
    vnpayStatus.set(txnRef, {
      success: !!isSuccess,
      data: vnp_Params,
      at: Date.now()
    });

    console.log("Payment status saved:", {
      txnRef,
      success: isSuccess,
      responseCode: vnp_Params["vnp_ResponseCode"],
      transactionStatus: vnp_Params["vnp_TransactionStatus"]
    });

    // Trả trang HTML đơn giản để người dùng thấy kết quả và có thể đóng
    // Trả trang HTML đơn giản chỉ khi thanh toán thành công
    const html = isSuccess
      ? `
<!doctype html>
<html lang="vi">
  <head><meta charset="utf-8"><title>VNPay Result</title></head>
  <body style="font-family: Arial; padding: 24px;">
    <h2>🎉 Thanh toán thành công</h2>
    <p>Mã đơn (vnp_TxnRef): <b>${txnRef || "-"}</b></p>
    <p>Bạn có thể đóng cửa sổ này và quay lại ứng dụng.</p>
  </body>
</html>`
      : `
<!doctype html>
<html lang="vi">
  <head><meta charset="utf-8"><title>VNPay Result</title></head>
  <body style="font-family: Arial; padding: 24px;">
    <p>Bạn có thể đóng cửa sổ này và quay lại ứng dụng.</p>
  </body>
</html>`;

    res.status(200).send(html);
  } catch (error) {
    console.error("Error processing VNPay callback:", error);
    res.status(500).send(`
<!doctype html>
<html lang="vi">
  <head><meta charset="utf-8"><title>VNPay Error</title></head>
  <body style="font-family: Arial; padding: 24px;">
    <h2>❌ Lỗi xử lý thanh toán</h2>
    <p>Có lỗi xảy ra khi xử lý thanh toán. Vui lòng thử lại.</p>
  </body>
</html>`);
  }
});

// ===== API để test kết nối =====
app.get("/api/test", (req, res) => {
  res.json({ 
    message: "Backend is running", 
    timestamp: new Date().toISOString(),
    vnpayStatusCount: vnpayStatus.size
  });
});

// ===== API để app kiểm tra trạng thái theo vnp_TxnRef =====
app.get("/api/payment/status/:txnRef", (req, res) => {
  try {
    const { txnRef } = req.params;
    console.log("Checking payment status for txnRef:", txnRef);
    
    const record = vnpayStatus.get(txnRef);
    if (!record) {
      console.log("No record found for txnRef:", txnRef);
      return res.json({ found: false, success: false, data: null });
    }
    
    console.log("Record found:", record);
    return res.json({ found: true, success: record.success, data: record.data });
  } catch (error) {
    console.error("Error checking payment status:", error);
    res.status(500).json({ found: false, success: false, data: null, error: error.message });
  }
});

// ===== Chạy server =====
app.listen(3000, () => console.log("✅ Server chạy ở port 3000"));