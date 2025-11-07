import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./screens/Login";
import Register from "./screens/Register";
import UsersList from "./screens/UsersList";
import ChatRoom from "./screens/ChatRoom";

const App: React.FC = () => {
  const [token, setToken] = useState<string | null>(localStorage.getItem("token"));
  const [userId, setUserId] = useState<string | null>(localStorage.getItem("userId"));

  const handleLogin = (newToken: string, newUserId: string) => {
    localStorage.setItem("token", newToken);
    localStorage.setItem("userId", newUserId);
    setToken(newToken);
    setUserId(newUserId);
  };

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to={token ? "/users" : "/login"} replace />} />

        <Route path="/login" element={<Login onLogin={handleLogin} />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/users"
          element={
            userId ? (
              <UsersList userId={userId} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        <Route path="/chat/:receiverId" element={<ChatRoom />} />
      </Routes>
    </Router>
  );
};

export default App;
