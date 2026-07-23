import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import API from "../../../config";
import JobCardSkeleton from "../Common/JobCardSkeleton";

function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const location = useLocation();

  // HeroSection ka search button ab yahan navigate karta hai aur filters router
  // state me bhejta hai. Pehle search button sirf ek toast dikhata tha (TODO).
  const filters = location.state || {};

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const response = await axios.get(API.ALL_JOBS, {
          withCredentials: true,
        });
        setJobs(response.data?.data || []);
      } catch (err) {
        console.error("Error fetching job listings:", err);
        setError(
          err?.response?.data?.message || "Failed to fetch job listings."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  const visibleJobs = useMemo(() => {
    const keyword = (filters.keyword || "").trim().toLowerCase();
    const category = filters.category || "";
    const country = filters.location || "";

    return jobs.filter((job) => {
      if (category && job.category !== category) return false;
      if (country && job.country !== country) return false;
      if (keyword) {
        const haystack = [job.title, job.description, job.keySkill, job.location]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(keyword)) return false;
      }
      return true;
    });
  }, [jobs, filters.keyword, filters.category, filters.location]);

  const hasFilters = Boolean(
    filters.keyword || filters.category || filters.location
  );

  if (loading) {
    return <JobCardSkeleton count={5} />;
  }

  if (error) {
    return (
      <div className="p-10 text-center text-red-600 animate-fadeIn">{error}</div>
    );
  }

  return (
    <div className="container mx-auto py-5 px-4">
      <div className="text-center mb-5">
        <h1 className="text-2xl sm:text-3xl font-bold mb-2 animate-fadeInUp">Job Listing</h1>
        {hasFilters && (
          <p className="text-gray-600 animate-fadeIn">
            Showing {visibleJobs.length} result
            {visibleJobs.length === 1 ? "" : "s"}
            {filters.keyword ? ` for "${filters.keyword}"` : ""}
            {filters.category ? ` in ${filters.category}` : ""}
            {filters.location ? ` · ${filters.location}` : ""}
          </p>
        )}
      </div>

      <div className="space-y-4">
        {visibleJobs.length === 0 ? (
          <p className="text-center text-gray-600">No jobs found.</p>
        ) : (
          visibleJobs.map((job, i) => (
            // Pehle key={index} tha — list badalne par React galat row reuse karta hai.
            <div
              key={job._id}
              className="group bg-white p-4 rounded-lg shadow-md flex flex-col md:flex-row items-center hover-lift animate-fadeInUp stagger"
              style={{ "--i": Math.min(i, 8) }}
            >
              <div className="flex-shrink-0">
                <img
                  className="w-20 h-20 rounded border transition-transform duration-300 group-hover:scale-105"
                  src="/Image/com-logo-1.jpg"
                  alt="Company Logo"
                />
              </div>
              <div className="text-center md:text-start mt-3 md:mt-0 md:ml-4 md:w-2/3 min-w-0">
                <h5 className="text-lg font-bold mb-3 break-words">{job.title}</h5>
                <div className="flex flex-wrap justify-center md:justify-start items-center gap-x-3 gap-y-1 text-sm">
                  <span className="flex items-center">
                    <i className="fas fa-map-marker-alt text-blue-600 mr-2"></i>
                    {job.location}
                  </span>
                  <span className="flex items-center">
                    <i className="far fa-clock text-blue-600 mr-2"></i>
                    {job.jobType}
                  </span>
                  <span className="flex items-center">
                    <i className="far fa-money-bill-alt text-blue-600 mr-2"></i>₹{" "}
                    {job.fixedSalary || `${job.salaryFrom} - ${job.salaryTo}`}
                  </span>
                </div>
              </div>
              <div className="mt-4 md:mt-0 md:w-1/3 flex flex-col items-center md:items-end shrink-0">
                <div className="flex space-x-3 mb-3">
                  <Link
                    to={`/job/${job._id}`}
                    className="btn-anim py-2 px-4 bg-dark mt-2 text-white hover:bg-dark-dark rounded"
                  >
                    Job Details
                  </Link>
                </div>
                <small className="text-sm">
                  <i className="far fa-calendar-alt text-blue-600 mr-2"></i>
                  Posted on: {new Date(job.createdAt).toLocaleDateString()}
                </small>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Jobs;
