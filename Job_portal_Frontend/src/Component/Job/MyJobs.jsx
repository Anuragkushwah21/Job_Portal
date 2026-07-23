import axios from "axios";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import API from "../../../config";
import LoadingScreen from "../Common/LoadingScreen";

function MyJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch jobs posted by the employer
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const response = await axios.get(API.EMPLOYER_JOBS, {
          withCredentials: true,
        });
        setJobs(response.data?.jobs || []);
      } catch (err) {
        // Backend "koi job nahi" ke liye bhi 404 bhejta hai. Wo error nahi hai —
        // pehle naye employer ko "Failed to fetch jobs." dikhta tha.
        if (err?.response?.status === 404) {
          setJobs([]);
          return;
        }
        console.error("Error fetching jobs:", err);
        setError(err?.response?.data?.message || "Failed to fetch jobs.");
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, []);

  // Delete job function
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this job?")) {
      return; // Exit if user cancels
    }
    try {
      await axios.delete(API.DELETE_JOB(id), { withCredentials: true });
      // Update job list after successful deletion
      setJobs((prev) => prev.filter((job) => job._id !== id));
      toast.success("Job deleted successfully");
    } catch (err) {
      console.error("Error deleting job:", err);
      // Pehle delete fail hone par poori list ki jagah error screen aa jati thi.
      toast.error(err?.response?.data?.message || "Failed to delete the job.");
    }
  };

  if (loading) {
    return <LoadingScreen />;
  }

  if (error) {
    return <div>{error}</div>;
  }

  return (
    <>
      <div className="container mx-auto py-10 px-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-center mb-8 animate-fadeInUp">
          Jobs Posted By You
        </h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {jobs.length > 0 ? (
            jobs.map((job, i) => (
              <div
                key={job._id}
                className="bg-white p-4 rounded-lg shadow-md hover-lift animate-fadeInUp stagger"
                style={{ "--i": Math.min(i, 8) }}
              >
                <h5 className="text-lg font-bold mb-2">{job.title}</h5>
                <p className="text-sm mb-2">
                  <i className="fas fa-map-marker-alt text-blue-600 mr-2"></i>
                  {job.location}
                </p>
                <p className="text-sm mb-2">
                  <i className="far fa-clock text-blue-600 mr-2"></i>
                  {job.jobType}
                </p>
                <p className="text-sm mb-2">
                  <i className="far fa-money-bill-alt text-blue-600 mr-2"></i>₹{" "}
                  {job.fixedSalary || `${job.salaryFrom} - ${job.salaryTo}`}
                </p>
                <p className="text-sm">
                  <i className="far fa-calendar-alt text-blue-600 mr-2"></i>
                  Posted on: {new Date(job.createdAt).toLocaleDateString()}
                </p>
                <div className="mt-4 flex space-x-3">
                  <button
                    className="btn-anim text-white bg-red-500 hover:bg-red-700 py-1 px-3 rounded"
                    onClick={() => handleDelete(job._id)}
                  >
                    <i className="fa-solid fa-trash"></i>
                  </button>
                  {/* Pehle <button> ke andar <Link> (yaani <a>) tha — invalid HTML nesting. */}
                  <Link
                    to={`/jobUpdate/${job._id}`}
                    className="btn-anim px-4 py-2 font-semibold text-white bg-dark rounded hover:bg-dark-dark inline-block"
                    aria-label="Edit job"
                  >
                    <i className="fa-solid fa-pen-to-square"></i>
                  </Link>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center text-gray-600">
              No jobs posted yet.
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default MyJobs;
