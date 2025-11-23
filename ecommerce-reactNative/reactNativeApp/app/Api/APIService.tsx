import AsyncStorage from "@react-native-async-storage/async-storage";
import axios, { AxiosResponse } from "axios";

let API_URL = "http://10.17.8.233:8080/api";

// Hàm callApi chung với kiểm tra và đính kèm token
async function callApi(
  endpoint: string,
  method: string = "POST",
  body?: any
): Promise<AxiosResponse<any>> {
  try {
    const token = await AsyncStorage.getItem("token");
    console.log("tt: ", token);

    return axios({
      method,
      url: `${API_URL}/${endpoint}?size=10`,
      data: body,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token || ""}`,
      },
    });
  } catch (error) {
    console.error("Lỗi khi gọi API", error);
    throw error;
  }
}

export function GET_ALL(endpoint: string): Promise<AxiosResponse<any>> {
  return callApi(endpoint, "GET");
}

export function GET_PAGE(
  endpoint: string,
  pageNumber: number = 0,
  pageSize: number = 20,
  sortBy: string = 'productId',
  sortOrder: string = 'asc',
): Promise<AxiosResponse<any>> {
  let url = `${endpoint}?pageNumber=${pageNumber}&pageSize=${pageSize}&sortBy=${sortBy}&sortOrder=${sortOrder}`;
  return callApi(url, "GET");
}
export function GET_ID(
  endpoint: string,
  id: string | number
): Promise<AxiosResponse<any>> {
  return callApi(`${endpoint}/${id}`, "GET");
}

export function GET_USER(
  endpoint: string,
  email: string
): Promise<AxiosResponse<any>> {
  return callApi(`${endpoint}/${email}`, "GET");
}


export function POST_ADD(endpoint: string, data: any): Promise<AxiosResponse<any>> {
  return callApi(endpoint, "POST", data);
}

export function PUT_EDIT(
  endpoint: string,
  data: any
): Promise<AxiosResponse<any>> {
  return callApi(endpoint, "PUT", data);
}

export function DELETE_ID(endpoint: string, id: string | number): Promise<AxiosResponse<any>> {
  return callApi(`${endpoint}/${id}`, "DELETE");
}

// Chỉnh sửa hàm GET_IMG để trả về đường dẫn hình ảnh
export function GET_IMG(endpoint: string, imgName: string): string {
  return `${API_URL}/public/${endpoint}/image/${imgName}`;
}

// Hàm đăng ký người dùng
export const registerUser = async (email: string, password: string) => {
  try {
    const response = await POST_ADD("users", { email, password });
    return response.data;
  } catch (error) {
    console.error("Error registering user", error);
    throw error;
  }
};

// Hàm đăng nhập người dùng
export const loginUser = async (email: string, password: string | number) => {
  try {
    const response = await POST_ADD("login", { email, password });
    if (response.data && response.data["jwt-token"]) {
      const jwtToken = response.data["jwt-token"];
      console.log("token", jwtToken);
      console.log("email: ", email);
      await AsyncStorage.setItem("token", jwtToken); // Lưu token vào AsyncStorage
      await AsyncStorage.setItem("user-email", email); // lưu email
      // Lấy cartId từ response (nếu có)
      if (response.data.cartId) {
        await AsyncStorage.setItem("cart-id", response.data.cartId.toString());
        console.log("Cart ID:", response.data.cartId);
      }
      return jwtToken;
    } else {
      console.error("Token not found in response:", response.data);
      throw new Error("No token received from login response");
    }
    } catch (error : any) {
    console.error("Error logging in:", error.message || error);
    throw error;
  } 
};
export const changeProfile = async (
  userId: number,
  lastname: string,
  email: string,
  mobileNumber: string
) => {
  try {
    const response = await PUT_EDIT(`public/users/${userId}/update-profile`, {
      lastname,
      email,
      mobileNumber,
    });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Error updating profile');
  }
};
;
export function ChangePassword(
  userId: string,
  email: string,
  oldPassword: string,
  newPassword: string
): Promise<AxiosResponse<any>> {
  const endpoint = `public/users/${userId}/change-password`;
  return PUT_EDIT(endpoint, {
    email,
    oldPassword,
    newPassword,
  });
}

export function SEARCH_PRODUCTS_BY_KEYWORD(
  keyword: string,
  pageNumber: number = 0,
  pageSize: number = 20,
  sortBy: string = 'productId',
  sortOrder: string = 'asc',
): Promise<AxiosResponse<any>> {
const encodedKeyword = encodeURIComponent(keyword.trim());
  let url = `public/products/keyword/${encodedKeyword}?pageNumber=${pageNumber}&pageSize=${pageSize}&sortBy=${sortBy}&sortOrder=${sortOrder}`;
  return callApi(url, "GET");
}