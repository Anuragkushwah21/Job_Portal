import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import HeroSection from "./HeroSection";
import PopularCategories from "./PopularCategories";
import About from "../Layout/About";
import toast from "react-hot-toast";
import API from "../../../config";
import Reveal from "../Common/Reveal";
import JobCardSkeleton from "../Common/JobCardSkeleton";

const TABS = ["Featured", "Full Time", "Part Time"];

function Home() {
  const [jobs, setJobs] = useState([]);
  const [jobsLoading, setJobsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("Featured");

  // Auth ka intezaar aur /login redirect ab <ProtectedRoute> handle karta hai,
  // isliye yahan sirf jobs fetch karna hai.
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const response = await axios.get(API.ALL_JOBS, {
          withCredentials: true,
        });
        // "Koi job nahi" error nahi hai — pehle iske liye bhi error toast
        // dikhaya jata tha. Empty state neeche UI me handle hai.
        setJobs(response?.data?.data || []);
      } catch (error) {
        console.error("Error fetching job listings:", error);
        toast.error(error?.response?.data?.message || "Failed to load jobs");
      } finally {
        setJobsLoading(false);
      }
    };

    fetchJobs();
  }, []);

  const visibleJobs = useMemo(() => {
    if (activeTab === "Featured") return jobs;
    return jobs.filter((job) => job.jobType === activeTab);
  }, [jobs, activeTab]);

  if (jobsLoading) {
    return <JobCardSkeleton count={3} />;
  }

  return (
    <>
      <HeroSection />
      <PopularCategories />
      <About />

      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-5">
          <Reveal>
            <h1 className="text-2xl sm:text-3xl font-bold mb-5">Job Listing</h1>
          </Reveal>

          {/* Ye tabs pehle "#tab-1 / #tab-2 / #tab-3" wale dead anchors the —
              dikhte the par kuch filter nahi karte the. Ab actual state se
              jobType filter karte hain. */}
          <div className="inline-flex justify-center border-b mb-5">
            <ul className="flex">
              {TABS.map((tab) => (
                <li className="mr-3" key={tab}>
                  <button
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`inline-flex items-center pb-3 border-b-2 transition-all duration-300 hover:-translate-y-0.5 ${
                      activeTab === tab
                        ? "border-dark text-dark"
                        : "border-transparent hover:border-dark hover:text-dark"
                    }`}
                  >
                    <h6 className="text-lg">{tab}</h6>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="space-y-4">
          {visibleJobs.length === 0 && (
            <p className="text-center text-gray-600">
              No job listings found yet.
            </p>
          )}
          {visibleJobs.slice(0, 3).map((job, i) => (
            // `key` me tab bhi jodne se tab switch pe cards dubara animate hote hain
            <div
              key={`${activeTab}-${job._id}`}
              className="group bg-white p-4 rounded-lg shadow-md flex flex-col md:flex-row items-center hover-lift animate-fadeInUp stagger"
              style={{ "--i": i }}
            >
              <div className="flex-shrink-0">
                <img
                  className="w-20 h-20 rounded border transition-transform duration-300 group-hover:scale-105"
                  src="/Image/com-logo-1.jpg"
                  alt="Company Logo"
                  onError={(e) => {
                    e.currentTarget.src = "/Image/com-logo-1.jpg";
                  }}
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
                    <i className="far fa-money-bill-alt text-blue-600 mr-2"></i>
                    ₹{" "}
                    {job.fixedSalary ||
                      `${job.salaryFrom} - ${job.salaryTo}`}
                  </span>
                </div>
              </div>

              <div className="mt-4 md:mt-0 md:w-1/3 flex flex-col items-center md:items-end shrink-0">
                <div className="flex space-x-3 mb-3">
                  <button className="btn-anim p-3 border rounded hover:border-red-400 group/heart">
                    <i className="far fa-heart text-dark transition-colors duration-200 group-hover/heart:text-red-500"></i>
                  </button>
                  <Link
                    to={`/job/${job._id}`}
                    className="btn-anim py-2 px-4 bg-dark mt-2 text-white hover:bg-dark-dark rounded"
                  >
                    Apply Now
                  </Link>
                </div>

                <small className="text-sm">
                  <i className="far fa-calendar-alt text-blue-600 mr-2"></i>
                  Date Line:{" "}
                  {new Date(job.createdAt).toLocaleDateString()}
                </small>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center">
          <Link
            className="btn-anim inline-block mt-5 py-3 px-5 bg-dark text-white rounded hover:bg-dark-dark animate-pulseRing"
            to="/job/getall"
          >
            Browse More Jobs
          </Link>
        </div>
      </div>
    </>
  );
}

export default Home;