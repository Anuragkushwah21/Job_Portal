import { useState } from "react";
import { useSearchParams, Navigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import API from "../../../config";

function ResetPassword() {
  const [newPassword, setNewPassword] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token"); // Extract token from query params

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!token) {
      toast.error("Invalid or expired token.", { position: "top-center" });
      return;
    }

    if (newPassword.length < 6) {
      toast.error("Password must be at least 6 characters.", {
        position: "top-center",
      });
      return;
    }

    try {
      setSubmitting(true);
      // Backend token ko `req.query.token` se padhta hai, body se nahi.
      // Pehle token body me jata tha (aur `withCredentials` bhi galti se body
      // ke andar tha), isliye reset kabhi kaam nahi karta tha.
      const response = await axios.post(
        `${API.RESET_PASSWORD}?token=${encodeURIComponent(token)}`,
        { password: newPassword },
        { withCredentials: true }
      );
      toast.success(response.data?.message || "Password reset successfully!", {
        position: "top-center",
      });
      setIsSuccess(true); // Redirect after success
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Failed to reset password.",
        { position: "top-center" }
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (isSuccess) {
    return <Navigate to="/login" />;
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 px-4 py-8">
      <div className="w-full max-w-md bg-white shadow-md rounded p-5 sm:p-6 animate-zoomIn">
        <h2 className="text-2xl font-bold text-center mb-6 text-dark-dark">Reset Password</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label
              htmlFor="newPassword"
              className="block text-sm font-medium text-gray-700"
            >
              New Password
            </label>
            <input
              type="password"
              id="newPassword"
              placeholder="Enter new password"
              className="mt-1 block w-full border border-gray-300 rounded py-2 px-3 focus:outline-none focus:ring-2 focus:ring-dark focus:border-dark"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </div>
          <div className="flex items-center justify-between">
            <button
              type="submit"
              disabled={submitting}
              className="btn-anim w-full bg-dark text-white py-2 px-4 rounded hover:bg-dark-dark focus:outline-none disabled:opacity-60 disabled:hover:translate-y-0"
            >
              {submitting ? "Resetting..." : "Reset Password"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ResetPassword;
