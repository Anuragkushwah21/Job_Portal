import { useContext, useEffect, useRef, useState } from "react";
import axios from "axios";
import { Context } from "../../main";
import toast from "react-hot-toast";
import API from "../../../config";
import LoadingScreen from "../Common/LoadingScreen";

const FALLBACK_AVATAR = "/Image/anuragPi.png";

// Backend ki hi limits — yahan check karne se 2 MB ki file upload hone se
// pehle hi reject ho jati hai.
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

function Profile() {
  const { user, setUser, refreshUser } = useContext(Context);
  const [loading, setLoading] = useState(true);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [profileData, setProfileData] = useState({
    name: user?.name || "",
    email: user?.email || "",
  });
  const [updatingPassword, setUpdatingPassword] = useState(false);
  const [updatingProfile, setUpdatingProfile] = useState(false);

  // Profile photo. `imageFile` upload hone wali file hai, `imagePreview` uska
  // local objectURL — server round-trip se pehle hi preview dikh jata hai.
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const fileInputRef = useRef(null);

  // Backend `image: { public_id, url }` bhejta hai. Pehle poori app me
  // `user.avatar` padha jata tha jo kabhi exist hi nahi karta — isliye upload
  // ki hui photo kabhi dikhti hi nahi thi, hamesha fallback lagta tha.
  const avatarSrc = imagePreview || user?.image?.url || FALLBACK_AVATAR;

  // objectURL ko revoke karna zaroori hai warna memory leak hoti hai.
  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  // Toggle modals
  const togglePasswordModal = () => {
    setIsPasswordModalOpen(!isPasswordModalOpen);
    if (!isPasswordModalOpen) {
      setFormData({ oldPassword: "", newPassword: "", confirmPassword: "" });
    }
  };

  const toggleProfileModal = () => {
    setIsProfileModalOpen(!isProfileModalOpen);
    if (!isProfileModalOpen) {
      setProfileData({ name: user?.name || "", email: user?.email || "" });
    }
  };

  // Handle form data changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileData((prev) => ({ ...prev, [name]: value }));
  };

  const clearSelectedImage = () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImageFile(null);
    setImagePreview("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      toast.error("Only JPG, PNG or WEBP images are allowed");
      e.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      toast.error("Image must be 2 MB or smaller");
      e.target.value = "";
      return;
    }

    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  // Sirf photo update — name/email chhede bina.
  const handlePhotoUpload = async () => {
    if (!imageFile) return;

    setUploadingPhoto(true);
    try {
      const body = new FormData();
      body.append("image", imageFile);
      // Backend inhe optional treat karta hai, par bhej dene se koi nuksan nahi.
      body.append("name", user?.name || "");
      body.append("email", user?.email || "");

      const { data } = await axios.post(API.UPDATE_PROFILE, body, {
        withCredentials: true,
        // Content-Type set NAHI karna — boundary browser khud lagata hai.
      });

      toast.success(data?.message || "Profile photo updated!");
      // Server se aayi hui asli URL context me daal do, phir local preview hatao.
      setUser((prev) => ({ ...prev, ...(data?.data || {}) }));
      clearSelectedImage();
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Failed to update profile photo"
      );
    } finally {
      setUploadingPhoto(false);
    }
  };

  // Handle password update
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    const { oldPassword, newPassword, confirmPassword } = formData;

    if (!oldPassword || !newPassword || !confirmPassword) {
      toast.error("Please fill all password fields.");
      return;
    }

    if (newPassword.length < 6) {
      toast.error("New password must be at least 6 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("New password and confirm password do not match.");
      return;
    }

    setUpdatingPassword(true);
    try {
      // axios.post(url, BODY, CONFIG) — pehle body ki jagah {withCredentials}
      // jata tha aur asli body config ban jati thi, isliye backend ko koi field
      // nahi milta tha aur cookie bhi nahi jati thi (401).
      const response = await axios.post(
        API.UPDATE_PASSWORD,
        { oldPassword, newPassword, confirmPassword },
        { withCredentials: true }
      );

      toast.success(response.data.message || "Password updated successfully!");
      togglePasswordModal();
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        "Failed to update password. Please try again.";
      toast.error(errorMessage);
      console.error("Update Password Error:", error);
    } finally {
      setUpdatingPassword(false);
    }
  };

  // Handle profile update
  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    const { name, email } = profileData;

    if (!name.trim() || !email.trim()) {
      toast.error("Name and email are required.");
      return;
    }

    setUpdatingProfile(true);
    try {
      // Yahan bhi axios ke arguments ulte the (body <-> config).
      const response = await axios.post(
        API.UPDATE_PROFILE,
        { name, email },
        { withCredentials: true }
      );
      toast.success(response.data.message || "Profile updated successfully!");
      setUser((prev) => ({ ...prev, name, email }));
      toggleProfileModal();
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        "Failed to update profile. Please try again.";
      toast.error(errorMessage);
      console.error("Update Profile Error:", error);
    } finally {
      setUpdatingProfile(false);
    }
  };

  // Latest user details mount pe refresh karo. Pehle yahan GET_USER ka apna
  // duplicate copy tha; ab context ka shared refreshUser use hota hai.
  useEffect(() => {
    let cancelled = false;
    refreshUser().finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [refreshUser]);

  if (loading) {
    return <LoadingScreen label="Loading your profile..." />;
  }

  return (
    <>
      <div className="max-w-sm mx-auto bg-white shadow-lg rounded-lg overflow-hidden m-8 animate-zoomIn hover-lift">
        <div className="bg-gradient-to-r from-dark-dark via-dark to-dark-light bg-[length:200%_200%] animate-gradientShift h-32 flex items-center justify-center">
          {/* Pehle "../../../public/Image/anuragPi.png" tha — Vite build me
              /public folder exist hi nahi karta, isliye image hamesha tooti thi.
              Public assets ko root-relative path se refer karna hota hai. */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="group relative rounded-full focus:outline-none focus:ring-4 focus:ring-white/50"
            aria-label="Change profile photo"
            title="Change profile photo"
          >
            <img
              src={avatarSrc}
              alt="User Avatar"
              className="w-24 h-24 rounded-full border-4 border-white shadow-lg object-cover transition-transform duration-300 group-hover:scale-105"
              onError={(e) => {
                if (e.currentTarget.src.endsWith(FALLBACK_AVATAR)) return;
                e.currentTarget.src = FALLBACK_AVATAR;
              }}
            />
            {/* Hover pe camera overlay — click karne se file picker khulta hai */}
            <span className="absolute inset-0 rounded-full bg-black/55 text-white flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <i className="fa-solid fa-camera text-lg" />
              <span className="text-[10px] font-semibold mt-1">Change</span>
            </span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={handleImageSelect}
          />
        </div>

        {/* Nayi photo chuni gayi hai — confirm/cancel bar */}
        {imageFile && (
          <div className="flex items-center justify-center gap-3 p-3 bg-dark/5 border-b border-dark/20 animate-fadeInUp">
            <button
              type="button"
              onClick={handlePhotoUpload}
              disabled={uploadingPhoto}
              className="btn-anim px-4 py-2 bg-dark text-white rounded text-sm flex items-center gap-2 disabled:opacity-60 disabled:hover:translate-y-0"
            >
              {uploadingPhoto && (
                <span className="inline-block w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              )}
              {uploadingPhoto ? "Uploading..." : "Save Photo"}
            </button>
            <button
              type="button"
              onClick={clearSelectedImage}
              disabled={uploadingPhoto}
              className="btn-anim px-4 py-2 bg-gray-300 text-gray-800 rounded text-sm disabled:opacity-60"
            >
              Cancel
            </button>
          </div>
        )}

        <div className="p-4 text-center">
          <h2 className="text-xl font-semibold text-gray-800">{user?.name}</h2>
          <p className="text-gray-600">{user?.email}</p>
          <p className="text-sm text-dark mt-1">{user?.role || "User"}</p>
          {!imageFile && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-3 text-sm text-dark hover:text-dark-dark underline transition-colors duration-200"
            >
              <i className="fa-solid fa-camera mr-1" />
              Change profile photo
            </button>
          )}
        </div>
        <div className="flex justify-around p-4 bg-gray-100">
          <button
            onClick={toggleProfileModal}
            className="btn-anim px-4 py-2 bg-dark text-white rounded hover:bg-dark-dark"
          >
            Edit Profile
          </button>
          <button
            onClick={togglePasswordModal}
            className="btn-anim px-4 py-2 bg-dark text-gray-100 rounded hover:bg-black"
          >
            Edit Password
          </button>
        </div>
      </div>

      {/* Profile Modal */}
      {isProfileModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 animate-fadeIn p-4 overflow-y-auto">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-md animate-zoomIn my-auto max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="text-xl font-semibold">Update Profile</h3>
              <button
                onClick={toggleProfileModal}
                className="text-gray-400 hover:text-gray-600 transition-transform duration-200 hover:rotate-90"
              >
                <svg
                  className="w-5 h-5"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
            <div className="p-4">
              <form className="space-y-4" onSubmit={handleProfileSubmit}>
                <div>
                  <label
                    htmlFor="name"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={profileData.name}
                    onChange={handleProfileChange}
                    className="block w-full mt-1 p-2 border rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-dark focus:border-dark"
                    required
                  />
                </div>
                <div>
                  <label
                    htmlFor="email"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Email
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={profileData.email}
                    onChange={handleProfileChange}
                    className="block w-full mt-1 p-2 border rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-dark focus:border-dark"
                    required
                  />
                </div>
                <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
                  <button
                    type="button"
                    onClick={toggleProfileModal}
                    className="btn-anim bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-anim bg-dark text-white px-4 py-2 rounded-lg hover:bg-dark-dark disabled:opacity-60"
                    disabled={updatingProfile}
                  >
                    {updatingProfile ? "Updating..." : "Update Profile"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Password Modal */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 animate-fadeIn p-4 overflow-y-auto">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-md animate-zoomIn my-auto max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="text-xl font-semibold">Update Password</h3>
              <button
                onClick={togglePasswordModal}
                className="text-gray-400 hover:text-gray-600 transition-transform duration-200 hover:rotate-90"
              >
                <svg
                  className="w-5 h-5"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
            <div className="p-4">
              <form className="space-y-4" onSubmit={handlePasswordSubmit}>
                <div>
                  <label
                    htmlFor="oldPassword"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Old Password
                  </label>
                  <input
                    type="password"
                    id="oldPassword"
                    name="oldPassword"
                    value={formData.oldPassword}
                    onChange={handleChange}
                    className="block w-full mt-1 p-2 border rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-dark focus:border-dark"
                    required
                  />
                </div>
                <div>
                  <label
                    htmlFor="newPassword"
                    className="block text-sm font-medium text-gray-700"
                  >
                    New Password
                  </label>
                  <input
                    type="password"
                    id="newPassword"
                    name="newPassword"
                    value={formData.newPassword}
                    onChange={handleChange}
                    className="block w-full mt-1 p-2 border rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-dark focus:border-dark"
                    required
                  />
                </div>
                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="block w-full mt-1 p-2 border rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-dark focus:border-dark"
                    required
                  />
                </div>
                <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
                  <button
                    type="button"
                    onClick={togglePasswordModal}
                    className="btn-anim bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-anim bg-dark text-white px-4 py-2 rounded-lg hover:bg-dark-dark disabled:opacity-60"
                    disabled={updatingPassword}
                  >
                    {updatingPassword ? "Updating..." : "Update Password"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Profile;
