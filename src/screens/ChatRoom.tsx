import React, { useEffect, useState, useRef } from "react";
import { io, Socket } from "socket.io-client";
import { api } from "../api/api";
import { useParams, useNavigate } from "react-router-dom";

interface Message {
  _id?: string;
  senderId: string;
  receiverId: string;
  content: string;
  createdAt?: string;
}

const ChatRoom: React.FC = () => {
  const { receiverId } = useParams<{ receiverId: string }>();
  const userId = localStorage.getItem("userId") || "";
  const navigate = useNavigate();

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const socketRef = useRef<Socket | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const socket = io("http://192.168.0.203:5000", {
      auth: { token },
      transports: ["websocket"],
    });

    socketRef.current = socket;

    socket.on("connect", () => console.log("Socket connected:", socket.id));
    socket.on("connect_error", (err) => console.error("Socket error:", err));

    return () => {
      if (socket.connected) {
        console.log("🔌 Disconnecting socket...");
        socket.disconnect();
      }
    };
  }, []);

  useEffect(() => {
    if (!userId || !receiverId) return;

    const fetchMessages = async () => {
      try {
        const res = await api.get(`/chats/messages?receiverId=${receiverId}`);
        setMessages(res.data?.data || []);
      } catch (error) {
        console.error("Fetch messages error:", error);
      }
    };

    fetchMessages();
  }, [userId, receiverId]);

  useEffect(() => {
    const socket = socketRef.current;
    if (!socket) return;

    const handleIncomingMessage = (msg: Message) => {
      if (
        msg &&
        [msg.senderId, msg.receiverId].includes(userId) &&
        [msg.senderId, msg.receiverId].includes(receiverId!)
      ) {
        setMessages((prev) => [...prev, msg]);
      }
    };

    socket.on("receive_message", handleIncomingMessage);
    socket.on("message_sent", handleIncomingMessage);

    return () => {
      socket.off("receive_message", handleIncomingMessage);
      socket.off("message_sent", handleIncomingMessage);
    };
  }, [receiverId, userId]);

  const sendMessage = () => {
    const content = input.trim();
    if (!content || !receiverId || !socketRef.current) return;

    const msg: Message = {
      senderId: userId,
      receiverId,
      content,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, msg]);

    socketRef.current.emit("send_message", { receiverId, content });
    setInput("");
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      <header className="bg-blue-600 text-white flex items-center justify-between px-4 py-3 shadow">
        <h1
          onClick={() => navigate("/users")}
          className="cursor-pointer font-semibold text-lg sm:text-xl"
        >
          Chat Room
        </h1>
      </header>

      <main className="flex-1 overflow-y-auto px-4 py-3 bg-gray-50 space-y-3">
        {messages.map((msg, i) => (
          <div
            key={msg._id || i}
            className={`flex ${
              msg.senderId === userId ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`max-w-[75%] sm:max-w-[60%] px-3 py-2 rounded-2xl text-sm sm:text-base shadow-sm ${
                msg.senderId === userId
                  ? "bg-blue-500 text-white rounded-br-none"
                  : "bg-white text-gray-900 rounded-bl-none border border-gray-200"
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </main>

      <footer className="flex items-center gap-2 px-3 py-3 border-t bg-white">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          className="flex-1 border border-gray-300 rounded-full px-4 py-2 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-400 bg-gray-50"
          placeholder="Type a message..."
        />
        <button
          onClick={sendMessage}
          className="bg-blue-500 hover:bg-blue-600 text-white rounded-full px-5 py-2 text-sm sm:text-base transition-all"
        >
          Send
        </button>
      </footer>
    </div>
  );
};

export default ChatRoom;
