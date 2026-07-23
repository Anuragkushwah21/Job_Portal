import axios from "axios";
import { useContext, useState } from "react";
import toast from "react-hot-toast";
import { Link, Navigate } from "react-router-dom";
import { Context } from "../../main";
import API from "../../../config";
import Logo from "../Common/Logo";

function Login() {
  const { isAuthorized, setIsAuthorized, refreshUser } = useContext(Context);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const SubmitForm = async (e) => {
    e.preventDefault();

    if (!email || !password || !role) {
      toast.error("Please fill all fields", { position: "top-center" });
      return;
    }

    try {
      setLoading(true);

      // 1) Login request – withCredentials options object me
      const response = await axios.post(
        API.SIGN_IN,
        { email, password, role },
        { withCredentials: true }
      );

      toast.success(response?.data?.message || "Login successful!", {
        position: "top-center",
      });

      // Cookie set ho chuki hai — ab shared refreshUser se user load karo.
      // (Backend user ko `data.data` me bhejta hai, `data.user` me nahi, isliye
      // pehla branch kabhi chalta hi nahi tha.)
      const ok = await refreshUser();
      if (!ok) {
        toast.error("Unable to fetch user after login", {
          position: "top-center",
        });
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Login failed!",
        { position: "top-center" }
      );
      console.log("Login error:", error);
      setIsAuthorized(false);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();

    if (!forgotEmail) {
      toast.error("Please enter your email", { position: "top-center" });
      return;
    }

    try {
      const response = await axios.post(API.FORGOT_PASSWORD, {
        email: forgotEmail,
      });
      toast.success(
        response?.data?.message || "Password reset link sent!",
        { position: "top-center" }
      );
      setIsModalOpen(false);
      setForgotEmail("");
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Failed to send reset link.",
        { position: "top-center" }
      );
    }
  };

  // Authorized user ko login page pe rehna hi nahi chahiye
  if (isAuthorized === true) {
    return <Navigate to="/" replace />;
  }

  return (
    <>
      <div
        className="flex items-center justify-center min-h-screen blur-background"
        style={{
          backgroundImage: "url('/Image/background_login.jpeg')",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          backgroundSize: "cover",
        }}
      >
        <div className="w-full max-w-xs animate-zoomIn">
          {/* Logo — login card ke upar, halka sa float karta hua */}
          <div className="flex justify-center mb-4">
            <Logo
              to={null}
              height="h-28"
              className="bg-white/90 rounded-2xl p-3 shadow-xl animate-float"
            />
          </div>

          <form
            onSubmit={SubmitForm}
            className="bg-white shadow-md rounded px-8 pt-6 pb-8 mb-4 animate-fadeInUp"
          >
            <h2 className="text-xl font-bold text-dark-dark mb-5 text-center">
              Welcome Back
            </h2>

            <div className="mb-4">
              <label
                className="block text-gray-700 text-sm font-bold mb-2"
                htmlFor="email"
              >
                Email
              </label>
              <input
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none transition-all duration-200 focus:ring-2 focus:ring-dark focus:border-dark focus:-translate-y-0.5"
                id="email"
                type="email"
                placeholder="Email"
                name="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="mb-6">
              <label
                className="block text-gray-700 text-sm font-bold mb-2"
                htmlFor="password"
              >
                Password
              </label>
              <input
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none transition-all duration-200 focus:ring-2 focus:ring-dark focus:border-dark focus:-translate-y-0.5"
                id="password"
                type="password"
                placeholder="***********"
                name="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div className="mb-4">
              <label
                className="block text-gray-700 text-sm font-bold mb-2"
                htmlFor="role"
              >
                Select Role:
              </label>
              <select
                name="role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                id="role"
                className="block appearance-none w-full bg-white border border-gray-300 text-gray-700 py-2 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white transition-all duration-200 focus:ring-2 focus:ring-dark focus:border-dark"
              >
                <option value="" disabled hidden>
                  Select Role
                </option>
                <option value="employer">Employer</option>
                <option value="jobSeeker">Job Seeker</option>
              </select>
            </div>

            <div className="flex items-center justify-center">
              <button
                className="btn-anim bg-dark hover:bg-dark-dark text-white font-bold py-2 px-6 rounded focus:outline-none disabled:opacity-60 disabled:hover:translate-y-0 flex items-center gap-2"
                type="submit"
                disabled={loading}
              >
                {loading && (
                  <span className="inline-block w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                )}
                {loading ? "Signing In..." : "Sign In"}
              </button>
            </div>
            <p className="text-md pt-3">
              Don&apos;t Have An Account?&nbsp;
              <Link to="/registrer" className="font-semibold underline">
                Register Now!
              </Link>
              <span
                className="font-semibold underline cursor-pointer text-blue-500 ml-3"
                onClick={() => setIsModalOpen(true)}
              >
                Forgot Password!
              </span>
            </p>
          </form>
        </div>
      </div>

      {/* Modal for Forgot Password */}
      {isModalOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black bg-opacity-50 animate-fadeIn">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-sm animate-zoomIn">
            <h2 className="text-lg font-bold mb-4">Forgot Password</h2>
            <form onSubmit={handleForgotPassword}>
              <label
                htmlFor="forgot-email"
                className="block text-sm font-medium text-gray-700"
              >
                Enter your email:
              </label>
              <input
                type="email"
                id="forgot-email"
                className="mt-2 block w-full border border-gray-300 rounded py-2 px-3 text-gray-700 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Email"
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
              />
              <div className="mt-4 flex justify-end space-x-3">
                <button
                  type="button"
                  className="btn-anim px-4 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-anim px-4 py-2 bg-dark text-white rounded hover:bg-dark-dark"
                >
                  Send Reset Link
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default Login;