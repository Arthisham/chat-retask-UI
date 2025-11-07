import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/api';

export default function Login() {
  const navigate = useNavigate();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setSubmitted(true);
      setError(null);
  
      if (!name || !email || !password) {
        setError("All fields are required.");
        return;
      }
      try {
        await api.post("/authenticate/register", {name, email, password});
        alert("Registration successful! Please login.");
        navigate("/login");
      } catch (err: any) {
        const message = err.response?.data?.message || "Registration failed. Please try again later.";
        setError(message);
      } finally {
      }
    };

    const handleChange = (setChange: (val: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
      setChange(e.target.value);
      if (error) setError(null);
    };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="bg-white p-6 rounded-lg w-full max-w-sm">
        <h2 className="text-2xl font-semibold text-center mb-4">Register</h2>
        <form onSubmit={handleSubmit} className="space-y-3">
        <input
          value={name}
          type="name"
          placeholder="Name"
          className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring focus:ring-blue-200"
          onChange={handleChange(setName)}
        />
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
          className="w-full border border-gray-300 bg-blue-500 text-white py-2 rounded hover:bg-blue-600 transition"
        >
          Register
        </button>
      </form>
        <p className="text-center text-sm text-gray-600 mt-4">
          Already have an account?{' '}
          <span className="text-blue-500 hover:underline cursor-pointer"
            onClick={() => navigate("/login")}>
            Log in
          </span>
        </p>
    </div>
  </div>
  );
}
