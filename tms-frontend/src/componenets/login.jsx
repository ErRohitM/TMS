// src/components/Login.jsx

import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import axiosInstance from "../api/axiosInstance";
import { ClipLoader } from "react-spinners";

const override = {
  display: "block",
  margin: "0 auto",
  borderColor: "red",
};

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  let [loading, setLoading] = useState(false);
  let [color, setColor] = useState("#ffffff");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await axiosInstance.post(
        "api/token-login/",
        { email, password },
        { withCredentials: true }
      );

      const accessToken = response.data.access;
      sessionStorage.setItem("accessToken", accessToken); // Store token

      toast.success("Logged in successfully");
      setEmail("");
      setPassword("");

      navigate("/set-user-data");
    } catch (err) {
      console.error(err);
      toast.error("Login failed. Please check your credentials.");
      setError("Wrong email or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-gray-900 px-4 py-8">
      <ToastContainer />
      {loading && (
        <ClipLoader
          color={color}
          loading={loading}
          cssOverride={override}
          size={70}
          speedMultiplier={1}
          aria-label="Loading Spinner"
          data-testid="loader"
        />
      )}

      <div className="max-w-md mx-auto">
        <h2 className="text-center text-3xl font-bold text-white tracking-tight">
          Sign in to your account
        </h2>
      </div>

      <div className="mt-8 w-[500px] max-w-md bg-white/5 rounded-3xl px-6 py-8 shadow-lg ring-1 ring-white/10 backdrop-blur-md space-y-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-200"
            >
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-2 w-full rounded-xl border border-gray-800 bg-transparent px-4 py-3 text-white placeholder-gray-500 focus:border-green-400 focus:ring-4 focus:ring-green-500 focus:ring-opacity-20 transition outline-none"
            />
          </div>

          {/* Password */}
          <div>
            <div className="flex justify-between items-center">
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-200"
              >
                Password
              </label>
              <Link
                to="/request-password-reset"
                className="text-sm text-green-400 hover:text-green-300 font-medium"
              >
                Forgot password?
              </Link>
            </div>
            <input
              id="password"
              name="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-2 w-full rounded-xl border border-gray-800 bg-transparent px-4 py-3 text-white placeholder-gray-500 focus:border-green-400 focus:ring-4 focus:ring-green-500 focus:ring-opacity-20 transition outline-none"
            />
          </div>

          {/* Error Message */}
          {error && <p className="text-sm text-red-500">{error}</p>}

          {/* Submit Button */}
          <div>
            <button
              type="submit"
              className="w-full py-3 rounded-full bg-green-500 hover:bg-green-400 text-black font-semibold transition focus:ring-4 focus:ring-green-500 focus:ring-opacity-40"
            >
              Sign in
            </button>
          </div>
        </form>

        {/* Signup Link */}
        <p className="text-center text-sm text-gray-400">
          Don’t have an account?{" "}
          <Link
            to="/signup"
            className="text-green-400 hover:text-green-300 font-medium"
          >
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
