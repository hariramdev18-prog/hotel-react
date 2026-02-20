import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function Login() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  const handleSubmit = async () => {
    setError("");

    if (!email || !password) {
      setError("Please fill in all fields");
      return;
    }

    if (!email.includes("@")) {
      setError("Please enter a valid email address");
      return;
    }

    setIsLoading(true);

    const result = await login(email, password);
    setIsLoading(false);
    console.log(result);

    if (result.success) {
      navigate("/");
    } else {
      setError(result.message || "Login failed");
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !isLoading) {
      handleSubmit();
    }
  };

  return (
    <div className="min-h-screen bg-white flex">
      {/* Left Side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 lg:p-16">
        <div className="w-full max-w-md">
          {/* Logo & Brand */}
          <div className="mb-10">
            <div className="flex items-center gap-3 mb-8">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center shadow-lg"
                style={{ background: "hsl(222, 47%, 11%)" }}
              >
                <svg
                  className="h-7 w-7 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                  />
                </svg>
              </div>
              <div>
                <h1
                  className="text-2xl font-bold"
                  style={{ color: "hsl(222, 47%, 11%)" }}
                >
                  Hotel Manager
                </h1>
                <p className="text-sm text-gray-500">Management System</p>
              </div>
            </div>
            <h2
              className="text-3xl font-bold mb-2"
              style={{ color: "hsl(222, 47%, 11%)" }}
            >
              Welcome back
            </h2>
            <p className="text-gray-600">
              Please enter your credentials to access your dashboard
            </p>
          </div>

          {/* Login Form */}
          <div className="space-y-6">
            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            {/* Email Field */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Email Address
              </label>
              <div className="relative">
                <svg
                  className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
                <input
                  id="email"
                  type="email"
                  placeholder="admin@hotelmanager.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyPress={handleKeyPress}
                  disabled={isLoading}
                  className="w-full h-12 pl-11 pr-4 border border-gray-300 rounded-lg outline-none transition-all text-gray-900 placeholder:text-gray-400 disabled:opacity-50 disabled:cursor-not-allowed"
                  onFocus={(e) => {
                    e.target.style.borderColor = "hsl(38, 92%, 50%)";
                    e.target.style.boxShadow =
                      "0 0 0 3px hsla(38, 92%, 50%, 0.1)";
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = "rgb(209, 213, 219)";
                    e.target.style.boxShadow = "none";
                  }}
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="password"
                  className="block text-sm font-semibold text-gray-700"
                >
                  Password
                </label>
                <a
                  href="#"
                  className="text-sm font-medium transition-colors"
                  style={{ color: "hsl(38, 92%, 50%)" }}
                  onMouseEnter={(e) =>
                    (e.target.style.color = "hsl(38, 92%, 45%)")
                  }
                  onMouseLeave={(e) =>
                    (e.target.style.color = "hsl(38, 92%, 50%)")
                  }
                >
                  Forgot password?
                </a>
              </div>
              <div className="relative">
                <svg
                  className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                  />
                </svg>
                <input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyPress={handleKeyPress}
                  disabled={isLoading}
                  className="w-full h-12 pl-11 pr-4 border border-gray-300 rounded-lg outline-none transition-all text-gray-900 placeholder:text-gray-400 disabled:opacity-50 disabled:cursor-not-allowed"
                  onFocus={(e) => {
                    e.target.style.borderColor = "hsl(38, 92%, 50%)";
                    e.target.style.boxShadow =
                      "0 0 0 3px hsla(38, 92%, 50%, 0.1)";
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = "rgb(209, 213, 219)";
                    e.target.style.boxShadow = "none";
                  }}
                  required
                />
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center">
              <input
                id="remember"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 border-gray-300 rounded"
                style={{ accentColor: "hsl(38, 92%, 50%)" }}
              />
              <label
                htmlFor="remember"
                className="ml-2 block text-sm text-gray-700"
              >
                Remember me for 30 days
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isLoading}
              className="w-full h-12 text-white font-semibold rounded-lg shadow-lg transition-all duration-200 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ background: "hsl(38, 92%, 50%)" }}
              onMouseEnter={(e) => {
                if (!isLoading) {
                  e.target.style.background = "hsl(38, 92%, 45%)";
                  e.target.style.transform = "translateY(-2px)";
                  e.target.style.boxShadow =
                    "0 10px 25px hsla(38, 92%, 50%, 0.3)";
                }
              }}
              onMouseLeave={(e) => {
                e.target.style.background = "hsl(38, 92%, 50%)";
                e.target.style.transform = "translateY(0)";
                e.target.style.boxShadow = "0 10px 15px -3px rgb(0 0 0 / 0.1)";
              }}
            >
              {isLoading ? (
                <>
                  <svg
                    className="animate-spin h-5 w-5 mr-2"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Signing in...
                </>
              ) : (
                "Sign In"
              )}
            </button>
          </div>

          {/* Features */}
          <div className="mt-8 pt-8 border-t border-gray-200">
            <p className="text-xs text-gray-500 font-semibold mb-4 uppercase tracking-wide">
              Secure Access Features
            </p>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <svg
                  className="h-4 w-4 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span>JWT Token Authentication</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <svg
                  className="h-4 w-4 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span>Automatic token refresh</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <svg
                  className="h-4 w-4 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span>Secure local storage</span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-8 text-center text-xs text-gray-500">
            <p>© 2026 Hotel Manager. All rights reserved.</p>
            <p className="mt-1">
              <a href="#" className="hover:text-gray-700 transition-colors">
                Terms
              </a>
              <span className="mx-1">·</span>
              <a href="#" className="hover:text-gray-700 transition-colors">
                Privacy
              </a>
              <span className="mx-1">·</span>
              <a href="#" className="hover:text-gray-700 transition-colors">
                Support
              </a>
            </p>
          </div>
        </div>
      </div>

      {/* Right Side - Hotel Image */}
      <div className="hidden lg:block lg:w-1/2 relative">
        <div
          className="absolute inset-0 z-10"
          style={{
            background:
              "linear-gradient(135deg, hsla(222, 47%, 11%, 0.92), hsla(222, 47%, 15%, 0.88))",
          }}
        ></div>
        <img
          src="https://lh3.googleusercontent.com/p/AF1QipMLfyXSDSYK0nlA6xBjlD1oxjcshLFtIgNu8Kf_=s680-w680-h510-rw"
          alt="Luxury Hotel Lobby"
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* Overlay Content */}
        <div className="relative z-20 h-full flex flex-col justify-between p-12 text-white">
          <div>
            <div
              className="inline-block px-4 py-2 backdrop-blur-sm rounded-full text-sm font-semibold mb-6"
              style={{ background: "hsla(38, 92%, 50%, 0.2)" }}
            >
              Professional Hotel Management
            </div>
          </div>

          <div>
            <h3 className="text-4xl font-bold mb-4 leading-tight">
              Manage your hotel operations with excellence
            </h3>
            <p
              className="text-lg mb-8 leading-relaxed"
              style={{ color: "rgba(255, 255, 255, 0.9)" }}
            >
              Streamline room bookings, manage reservations, and provide
              exceptional guest experiences with our comprehensive management
              system.
            </p>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-6">
              <div>
                <div
                  className="text-3xl font-bold mb-1"
                  style={{ color: "hsl(38, 92%, 50%)" }}
                >
                  50K+
                </div>
                <div
                  className="text-sm"
                  style={{ color: "rgba(255, 255, 255, 0.8)" }}
                >
                  Active Users
                </div>
              </div>
              <div>
                <div
                  className="text-3xl font-bold mb-1"
                  style={{ color: "hsl(38, 92%, 50%)" }}
                >
                  2M+
                </div>
                <div
                  className="text-sm"
                  style={{ color: "rgba(255, 255, 255, 0.8)" }}
                >
                  Bookings
                </div>
              </div>
              <div>
                <div
                  className="text-3xl font-bold mb-1"
                  style={{ color: "hsl(38, 92%, 50%)" }}
                >
                  99.9%
                </div>
                <div
                  className="text-sm"
                  style={{ color: "rgba(255, 255, 255, 0.8)" }}
                >
                  Uptime
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
