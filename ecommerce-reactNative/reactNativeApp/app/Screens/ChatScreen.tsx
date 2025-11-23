import React, { useCallback, useState, useRef, useEffect } from "react"; // thêm useRef, useEffect
import {
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { sendMessageToChat } from "../../backend/geminiService";

interface Message {
    role: "user" | "assistant";
    text: string;
}

export default function ChatScreen() {
    const navigation = useNavigation();
    const [messages, setMessages] = useState<Message[]>([
        { role: "assistant", text: "Xin chào! Tôi có thể giúp gì cho bạn hôm nay?" },
    ]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);

    const scrollViewRef = useRef<ScrollView>(null); // 🔹 Thêm ref

    // Load tin nhắn khi vào màn hình
    useFocusEffect(
        useCallback(() => {
            (async () => {
                try {
                    const saved = await AsyncStorage.getItem("chatMessages");
                    if (saved) {
                        setMessages(JSON.parse(saved));
                    }
                } catch (error) {
                    console.error("Lỗi khi load tin nhắn:", error);
                }
            })();
        }, [])
    );

    // 🔹 Tự động cuộn xuống cuối khi messages thay đổi
    useEffect(() => {
        if (scrollViewRef.current) {
            scrollViewRef.current.scrollToEnd({ animated: true });
        }
    }, [messages]);

    const saveMessages = async (msgs: Message[]) => {
        setMessages(msgs);
        try {
            await AsyncStorage.setItem("chatMessages", JSON.stringify(msgs));
        } catch (error) {
            console.error("Lỗi khi lưu tin nhắn:", error);
        }
    };

    const handleSend = async () => {
        if (!input.trim()) return;

        const newMessages: Message[] = [...messages, { role: "user", text: input }];
        await saveMessages(newMessages);
        setInput("");
        setLoading(true);

        try {
            const reply = await sendMessageToChat(input);
            const updatedMessages: Message[] = [
                ...newMessages,
                { role: "assistant", text: reply },
            ];
            await saveMessages(updatedMessages);
        } catch (error) {
            console.error("Lỗi khi gửi tin nhắn:", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Chat Gemini</Text>
            </View>

            {/* Chat area */}
            <ScrollView
                ref={scrollViewRef} // 🔹 Gắn ref
                style={styles.chatArea}
                contentContainerStyle={{ paddingVertical: 10 }}
            >
                {messages.map((msg, idx) => (
                    <View
                        key={idx}
                        style={[
                            styles.message,
                            msg.role === "user" ? styles.userMsg : styles.botMsg,
                        ]}
                    >
                        <Text
                            style={[
                                styles.text,
                                msg.role === "user" ? { color: "#fff" } : { color: "#333" },
                            ]}
                        >
                            {msg.text}
                        </Text>
                    </View>
                ))}
                {loading && <Text style={styles.loading}>Đang trả lời...</Text>}
            </ScrollView>

            {/* Input */}
            <View style={styles.inputArea}>
                <TextInput
                    style={styles.input}
                    value={input}
                    onChangeText={setInput}
                    placeholder="Nhập tin nhắn..."
                    placeholderTextColor="#999"
                    onSubmitEditing={handleSend}
                    blurOnSubmit={false}
                    returnKeyType="send"
                />
                <TouchableOpacity onPress={handleSend} style={styles.sendBtn}>
                    <Ionicons name="send" size={20} color="#fff" />
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#f8f8f8" },
    header: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#8B5CF6",
        paddingHorizontal: 15,
        paddingVertical: 12,
        elevation: 3,
    },
    headerTitle: {
        color: "#fff",
        fontSize: 18,
        fontWeight: "bold",
        marginLeft: 10,
    },
    chatArea: { flex: 1, paddingHorizontal: 10 },
    message: {
        padding: 12,
        borderRadius: 18,
        marginVertical: 4,
        maxWidth: "80%",
    },
    userMsg: {
        alignSelf: "flex-end",
        backgroundColor: "#8B5CF6",
        borderBottomRightRadius: 0,
    },
    botMsg: {
        alignSelf: "flex-start",
        backgroundColor: "#e0e0e0",
        borderBottomLeftRadius: 0,
    },
    text: { fontSize: 15 },
    inputArea: {
        flexDirection: "row",
        padding: 8,
        backgroundColor: "#fff",
        borderTopWidth: 1,
        borderColor: "#ddd",
    },
    input: {
        flex: 1,
        paddingHorizontal: 14,
        paddingVertical: 8,
        backgroundColor: "#f1f1f1",
        borderRadius: 20,
        fontSize: 15,
    },
    sendBtn: {
        backgroundColor: "#8B5CF6",
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 14,
        borderRadius: 20,
        marginLeft: 6,
    },
    loading: {
        fontStyle: "italic",
        color: "#888",
        marginTop: 5,
        alignSelf: "flex-start",
    },
});
