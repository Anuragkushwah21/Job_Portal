import { useContext, useState } from "react";
import { useNavigate, useParams, Navigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { Context } from "../../main";
import API from "../../../config";
import LoadingScreen from "../Common/LoadingScreen";

function Application() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [resume, setResume] = useState(null);

  const [submitting, setSubmitting] = useState(false);

  const { isAuthorized, authLoading, user } = useContext(Context);
  const navigateTo = useNavigate();
  const { id } = useParams();

  // Function to handle file input changes
  const handleFileChange = (event) => {
    setResume(event.target.files[0] || null);
  };

  // Handle Application Submission
  const handleApplication = async (e) => {
    e.preventDefault();

    // Pehle resume null hone par bhi append ho jata tha aur server pe
    // literal "null" string chali jati thi.
    if (!resume) {
      toast.error("Please attach your resume");
      return;
    }

    const formData = new FormData();
    formData.append("name", name);
    formData.append("email", email);
    formData.append("phone", phone);
    formData.append("address", address);
    formData.append("coverLetter", coverLetter);
    formData.append("resume", resume);
    formData.append("jobId", id);

    try {
      setSubmitting(true);
      // Pehle yahan hardcoded "/postApplication" tha (koi API import bhi nahi),
      // jo Vite dev server pe jaata tha -> 404. Ab config.js se aata hai.
      // Content-Type manually set karne ki zarurat nahi — axios FormData ke
      // liye multipart boundary khud lagata hai.
      const { data } = await axios.post(API.POST_APPLICATION, formData, {
        withCredentials: true,
      });
      // Reset form fields
      setName("");
      setEmail("");
      setCoverLetter("");
      setPhone("");
      setAddress("");
      setResume(null); // Clear file input
      toast.success(data?.message || "Application submitted!");
      navigateTo("/application/me");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Application failed");
    } finally {
      setSubmitting(false);
    }
  };

  // Auth resolve hone ka intezaar karo — warna isAuthorized abhi null hota hai
  // aur logged-in jobSeeker ko bhi "/" pe flash-redirect kar diya jata tha.
  if (authLoading) {
    return <LoadingScreen />;
  }

  // Redirect unauthorized users
  if (!isAuthorized || user?.role === "employer") {
    return <Navigate to="/" replace />;
  }

  return (
    // Pehle `col-md-8` tha bina kisi `.row` parent ke — Bootstrap ka col us
    // haalat me sahi width leta hi nahi. Ab Tailwind ka centered container.
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h2 className="text-2xl sm:text-3xl font-bold text-center mb-6 text-dark-dark animate-fadeInUp">
        Job Application Form
      </h2>
      <form
        onSubmit={handleApplication}
        className="shadow-lg p-4 sm:p-6 rounded-lg bg-white animate-zoomIn"
      >
        <div className="mb-3">
          <input
            type="text"
            className="form-control"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your Full Name"
            required
          />
        </div>
        <div className="mb-3">
          <input
            type="email"
            className="form-control"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Your Email"
            required
          />
        </div>
        <div className="mb-3">
          <textarea
            className="form-control"
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
            placeholder="Cover Letter"
            rows="4"
            required
          />
        </div>
        <div className="mb-3">
          <input
            type="tel"
            className="form-control"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Your Phone Number"
            required
          />
        </div>
        <div className="mb-3">
          <textarea
            className="form-control"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Your Address"
            rows="3"
            required
          />
        </div>
        <div className="mb-3">
          <input
            type="file"
            accept=".pdf, .png, .jpg, .jpeg"
            className="form-control"
            onChange={handleFileChange}
            required
          />
          {resume && (
            <div className="mt-2 text-muted">
              <strong>File Selected:</strong> {resume.name}
            </div>
          )}
        </div>
        <div className="flex justify-center mt-6">
          <button
            type="submit"
            className="btn-anim w-full sm:w-auto bg-dark hover:bg-dark-dark text-white font-semibold py-3 px-8 rounded-lg disabled:opacity-60 disabled:hover:translate-y-0"
            disabled={submitting}
          >
            {submitting ? "Submitting..." : "Submit Application"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default Application;
