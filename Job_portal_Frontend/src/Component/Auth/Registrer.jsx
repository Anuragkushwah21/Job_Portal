import { useContext, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { Link, Navigate } from "react-router-dom";
import { Context } from "../../main";
import API from "../../../config";
import Logo from "../Common/Logo";

function Registrer() {
  const initialData = {
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    role: "",
  };

  const { isAuthorized, refreshUser } = useContext(Context);
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(false);

  const inputHandler = (e) => {
    const { name, value } = e.target;
    setData((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    const { name, email, password, confirmPassword, phone, role } = data;

    if (!name.trim()) return "Name is required";
    if (!email.trim()) return "Email is required";
    if (!password.trim()) return "Password is required";
    if (!confirmPassword.trim()) return "Confirm password is required";
    if (!phone.trim()) return "Phone number is required";
    if (!role.trim()) return "Role is required";
    if (password.length < 6) return "Password must be at least 6 characters";
    if (password !== confirmPassword) return "Passwords do not match";

    return "";
  };

  const submitForm = async (e) => {
    e.preventDefault();

    const message = validateForm();
    if (message) {
      toast.error(message, { position: "top-center" });
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(API.SIGN_UP, data, {
        withCredentials: true,
      });

      toast.success(response?.data?.message || "Register success", {
        position: "top-center",
      });

      setData(initialData);
      // Pehle sirf setIsAuthorized(true) hota tha, `user` kabhi set hi nahi
      // hota tha — isliye register ke baad Navbar me role-based links
      // (Post New Job etc.) gayab rehte the aur profile khali dikhta tha.
      await refreshUser();
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Registration failed",
        {
          position: "top-center",
        }
      );
      console.error("error inserting data", error);
    } finally {
      setLoading(false);
    }
  };

  if (isAuthorized) {
    return <Navigate to="/" replace />;
  }

  return (
    <div
      className="flex items-center justify-center min-h-screen"
      style={{
        backgroundImage: "url('/Image/back_raga.jpg')",
        backgroundPosition: "center",
        backgroundSize: "cover",
      }}
    >
      <div className="w-full max-w-md my-16 bg-white rounded-lg shadow-md shadow-slate-400 p-6 animate-zoomIn">
        <div className="flex justify-center mb-2">
          <Logo to={null} height="h-24" className="animate-float" />
        </div>
        <h2 className="text-2xl font-bold mb-6 text-center text-dark-dark animate-fadeInUp">
          Create Your Account
        </h2>

        <form onSubmit={submitForm}>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="name">
              Name
            </label>
            <input
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none transition-all duration-200 focus:ring-2 focus:ring-dark focus:border-dark focus:-translate-y-0.5"
              id="name"
              type="text"
              placeholder="Enter your name"
              name="name"
              onChange={inputHandler}
              value={data.name}
            />
          </div>

          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="email">
              Email
            </label>
            <input
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none transition-all duration-200 focus:ring-2 focus:ring-dark focus:border-dark focus:-translate-y-0.5"
              id="email"
              type="email"
              placeholder="Enter your email"
              name="email"
              onChange={inputHandler}
              value={data.email}
            />
          </div>

          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="password">
              Password
            </label>
            <input
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none transition-all duration-200 focus:ring-2 focus:ring-dark focus:border-dark focus:-translate-y-0.5"
              id="password"
              type="password"
              placeholder="Enter your password"
              name="password"
              onChange={inputHandler}
              value={data.password}
            />
          </div>

          <div className="mb-4">
            <label
              className="block text-gray-700 text-sm font-bold mb-2"
              htmlFor="confirmPassword"
            >
              Confirm Password
            </label>
            <input
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none transition-all duration-200 focus:ring-2 focus:ring-dark focus:border-dark focus:-translate-y-0.5"
              id="confirmPassword"
              type="password"
              placeholder="Confirm your password"
              name="confirmPassword"
              onChange={inputHandler}
              value={data.confirmPassword}
            />
          </div>

          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="phone">
              Phone Number
            </label>
            <input
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none transition-all duration-200 focus:ring-2 focus:ring-dark focus:border-dark focus:-translate-y-0.5"
              id="phone"
              type="text"
              placeholder="Enter your phone number"
              name="phone"
              onChange={inputHandler}
              value={data.phone}
            />
          </div>

          <div className="mb-4">
            <label
              className="text-gray-700 text-sm font-bold mb-2 block"
              htmlFor="role"
            >
              Select Role:
            </label>
            <select
              name="role"
              onChange={inputHandler}
              value={data.role}
              id="role"
              className="block appearance-none w-full bg-white border border-gray-300 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white transition-all duration-200 focus:ring-2 focus:ring-dark focus:border-dark"
            >
              <option value="" disabled hidden>
                Choose your role
              </option>
              <option value="employer">Employer</option>
              <option value="jobSeeker">Job Seeker</option>
            </select>
          </div>

          <div className="flex items-center justify-center">
            <button
              className="btn-anim bg-dark hover:bg-dark-dark items-center text-white font-bold py-2 px-6 rounded focus:outline-none disabled:opacity-60 disabled:hover:translate-y-0"
              type="submit"
              disabled={loading}
            >
              {loading ? "Registering..." : "Register"}
            </button>
          </div>

          <p className="text-md pt-3">
            Already Have An Account &nbsp;
            <span>
              <Link to="/login" className="font-semibold underline">
                Login Now!!
              </Link>
            </span>
          </p>
        </form>
      </div>
    </div>
  );
}

export default Registrer;