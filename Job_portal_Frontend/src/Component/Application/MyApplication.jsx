import { useContext, useEffect, useState } from "react";
import { Context } from "../../main";
import axios from "axios";
import toast from "react-hot-toast";
import ResumeModal from "./ResumeModal";
import { isPdf } from "./isPdf";
import API from "../../../config";
import LoadingScreen from "../Common/LoadingScreen";

function MyApplication() {
  const { user, isAuthorized, authLoading } = useContext(Context);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [resumeUrl, setResumeUrl] = useState("");

  useEffect(() => {
    // Pehle yahan `navigateTo("/application/me")` tha — yaani isi page pe
    // navigate karna, jo ek loop tha aur kabhi login pe nahi bhejta tha.
    // Redirect ab <ProtectedRoute> handle karta hai.
    if (authLoading || !isAuthorized) return;

    const fetchApplications = async () => {
      try {
        // Pehle yahan hardcoded relative URLs the — aur dono ke prefix bhi
        // alag the ("/api/employer/getall" vs "/jobSeeker/getall") -> 404.
        const endpoint =
          user?.role === "employer"
            ? API.EMPLOYER_APPLICATIONS
            : API.JOB_SEEKER_APPLICATIONS;

        const { data } = await axios.get(endpoint, { withCredentials: true });
        setApplications(data?.applications || []);
      } catch (error) {
        toast.error(
          error?.response?.data?.message || "Failed to fetch applications"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, [isAuthorized, authLoading, user]);

  const deleteApplication = async (id) => {
    if (!window.confirm("Are you sure you want to delete this application?")) {
      return;
    }
    try {
      const { data } = await axios.delete(API.DELETE_APPLICATION(id), {
        withCredentials: true,
      });
      toast.success(data?.message || "Application deleted");
      setApplications((prev) =>
        prev.filter((application) => application._id !== id)
      );
    } catch (error) {
      toast.error(error?.response?.data?.message || "An error occurred");
    }
  };

  const openModal = (url) => {
    setResumeUrl(url);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
  };

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <section className="my_applications page">
      {user?.role === "jobSeeker" ? (
        <div className="container">
          <h1 className="text-2xl sm:text-3xl font-bold">My Applications</h1>
          {applications.length === 0 ? (
            <h4>No Applications Found</h4>
          ) : (
            applications.map((element) => (
              <JobSeekerCard
                key={element._id}
                element={element}
                deleteApplication={deleteApplication}
                openModal={openModal}
              />
            ))
          )}
        </div>
      ) : (
        <div className="container">
          <h1 className="text-2xl sm:text-3xl font-bold">
            Applications From Job Seekers
          </h1>
          {applications.length === 0 ? (
            <h4>No Applications Found</h4>
          ) : (
            applications.map((element) => (
              <EmployerCard
                key={element._id}
                element={element}
                openModal={openModal}
              />
            ))
          )}
        </div>
      )}
      {modalOpen && <ResumeModal imageUrl={resumeUrl} onClose={closeModal} />}
    </section>
  );
}

/**
 * Resume card ka preview. Pehle dono cards `element.resume.url` ko seedha
 * <img> me daalte the — resume PDF hone par broken image dikhta tha, aur agar
 * `resume` field missing ho to poora page crash kar jata tha.
 */
const ResumePreview = ({ url, openModal }) => {
  if (!url) {
    return (
      <div className="resume flex items-center justify-center text-gray-500">
        No resume
      </div>
    );
  }

  return (
    <div className="resume">
      {isPdf(url) ? (
        <button
          type="button"
          onClick={() => openModal(url)}
          className="w-full h-full flex items-center justify-center bg-gray-100 border text-blue-600 underline"
        >
          View PDF Resume
        </button>
      ) : (
        <img
          src={url}
          alt="Resume"
          style={{ cursor: "pointer" }}
          onClick={() => openModal(url)}
        />
      )}
    </div>
  );
};

const JobSeekerCard = ({ element, deleteApplication, openModal }) => (
  <div className="job_seeker_card">
    <div className="detail">
      <p className="text-xl sm:text-2xl">
        <span>Name:</span> {element.name}
      </p>
      <p>
        <span>Email:</span> {element.email}
      </p>
      <p>
        <span>Phone:</span> {element.phone}
      </p>
      <p>
        <span>Address:</span> {element.address}
      </p>
      <p>
        <span>Cover Letter:</span> {element.coverLetter}
      </p>
    </div>
    <ResumePreview url={element.resume?.url} openModal={openModal} />
    <div className="btn_area">
      <button onClick={() => deleteApplication(element._id)}>
        Delete Application
      </button>
    </div>
  </div>
);

const EmployerCard = ({ element, openModal }) => (
  <div className="job_seeker_card">
    <div className="detail">
      <p>
        <span>Name:</span> {element.name}
      </p>
      <p>
        <span>Email:</span> {element.email}
      </p>
      <p>
        <span>Phone:</span> {element.phone}
      </p>
      <p>
        <span>Address:</span> {element.address}
      </p>
      <p>
        <span>Cover Letter:</span> {element.coverLetter}
      </p>
    </div>
    <ResumePreview url={element.resume?.url} openModal={openModal} />
  </div>
);

export default MyApplication;
