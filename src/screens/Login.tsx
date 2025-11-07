import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/api";

interface LoginProps {
  onLogin: (token: string, userId: string) => void;
}

export default function Login({ onLogin }: LoginProps) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setError(null);
  
    if (!email || !password) {
      return setError("Email and password are required.");
    }
    try {
      const { data } = await api.post("/authenticate/login", { email, password });
      const { access_token, user } = data.data;
      onLogin(access_token, user.id);
      alert("Login successfully.");
      navigate("/users");
    } catch (err: any) {
      console.error("Login error:", err); 
      const message = err.response?.data?.message || "Login failed. Please check your credentials.";
      setError(message);
    }
  };

  const handleChange = (setChange: (val: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setChange(e.target.value);
    if (error) setError(null);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="bg-white p-6 rounded-lg w-full max-w-sm">
        <h2 className="text-2xl font-semibold text-center mb-4">Login</h2>
        <form onSubmit={handleLogin} className="space-y-3">
          <input
            value={email}
            type="email"
            placeholder="Email"
            className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring focus:ring-blue-200"
            onChange={handleChange(setEmail)}
          />
          <input
            value={password}
            type="password"
            placeholder="Password"
            className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring focus:ring-blue-200"
            onChange={handleChange(setPassword)}
          />
          {submitted && error && (
            <p className="text-red-500 text-sm text-center">{error}</p>
          )}
          <button
            type="submit"
            className="w-full border border-gray-300 bg-blue-500 text-white py-2 rounded hover:bg-blue-600 transition">Login</button>
        </form>
        <p className="text-center text-sm text-gray-600 mt-4">
          Don’t have an account?{' '}
          <span className="text-blue-500 hover:underline cursor-pointer"
          onClick={() => navigate("/register")}>
            Sign up
          </span>
        </p>
      </div>
    </div>
  );
}
