import { useContext, useEffect, useState } from "react";
import { useParams, Link, Navigate } from "react-router-dom";
import axios from "axios";
import { Context } from "../../main";
import API from "../../../config";
import LoadingScreen from "../Common/LoadingScreen";

function JobDetails() {
  const { isAuthorized, authLoading, user } = useContext(Context);
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchJobDetails = async () => {
      try {
        const response = await axios.get(API.JOB_BY_ID(id), {
          withCredentials: true,
        });
        // Backend galat id pe bhi 200 + { job: null } bhejta hai — pehle
        // neeche job.title padhte hi page crash ho jata tha.
        if (!response.data?.job) {
          setError("Job not found");
          return;
        }
        setJob(response.data.job);
      } catch (err) {
        setError(err?.response?.data?.message || "Failed to fetch job details");
      } finally {
        setLoading(false);
      }
    };

    fetchJobDetails();
  }, [id]);

  // authLoading ka intezaar — warna auth resolve hone se pehle isAuthorized
  // null (falsy) hone ki wajah se logged-in user bhi "/" pe bhej diya jata tha.
  if (authLoading) {
    return <LoadingScreen />;
  }
  if (error) {
    return <div className="p-10 text-center text-red-600">{error}</div>;
  }
  if (loading) {
    return <LoadingScreen />;
  }

  const isJobSeeker = user?.role === "jobSeeker";
  const canApply = isJobSeeker && !job.expired;

  const META = [
    { icon: "fa-layer-group", label: "Category", value: job.category },
    { icon: "fa-globe", label: "Country", value: job.country },
    { icon: "fa-clock", label: "Job Type", value: job.jobType },
    { icon: "fa-screwdriver-wrench", label: "Key Skill", value: job.keySkill },
    { icon: "fa-location-dot", label: "Location", value: job.location },
    {
      icon: "fa-indian-rupee-sign",
      label: "Salary",
      value: job.fixedSalary || `${job.salaryFrom} - ${job.salaryTo}`,
    },
    {
      icon: "fa-calendar-days",
      label: "Posted On",
      value: job.jobPostedOn
        ? new Date(job.jobPostedOn).toLocaleDateString()
        : "—",
    },
    { icon: "fa-user-tie", label: "Posted By", value: job.postedBy || "Anonymous" },
  ];

  // Apply CTA ek hi jagah define — desktop sidebar aur mobile sticky bar dono
  // isi ko render karte hain.
  const applyButton = canApply ? (
    <Link
      to={`/application/${id}`}
      className="btn-anim block w-full text-center bg-dark hover:bg-dark-dark text-white font-semibold py-3 px-6 rounded-lg animate-pulseRing"
    >
      <i className="fa-solid fa-paper-plane mr-2" />
      Apply Now
    </Link>
  ) : (
    <div className="w-full text-center bg-gray-100 text-gray-500 font-medium py-3 px-6 rounded-lg cursor-not-allowed">
      {job.expired
        ? "This job is no longer accepting applications"
        : "Only job seekers can apply"}
    </div>
  );

  return isAuthorized ? (
    <>
      {/* Pehle ye section Bootstrap ki `bg-dark page-header` par depend karta
          tha (`page-header` kahin define hi nahi hai) aur Apply button
          `btn-outline-success` tha — dark background pe bilkul dikhta hi nahi
          tha. Ab poora section Tailwind + dark colors me hai. */}
      <div className="bg-gradient-to-r from-dark-dark via-dark to-dark-light bg-[length:200%_200%] animate-gradientShift py-8 sm:py-12 mb-6 sm:mb-8">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-3 animate-slideInDown">
            Job Details
          </h1>
          <nav aria-label="breadcrumb">
            <ol className="flex gap-2 text-sm uppercase tracking-wide text-white/80 animate-fadeInUp">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="text-white font-semibold" aria-current="page">
                Job Details
              </li>
            </ol>
          </nav>
        </div>
      </div>

      <div className="container mx-auto px-4 pb-28 lg:pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left — title + description */}
          <div className="lg:col-span-2 animate-fadeInUp">
            <div className="flex items-start gap-3 sm:gap-4 mb-6">
              <span className="shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-dark/10 text-dark flex items-center justify-center">
                <i className="fa-solid fa-briefcase text-xl sm:text-2xl" />
              </span>
              <div className="min-w-0">
                <h2 className="text-2xl sm:text-3xl font-bold text-dark-dark break-words">
                  {job.title}
                </h2>
                <div className="flex flex-wrap gap-2 mt-2">
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-dark/10 text-dark">
                    {job.jobType}
                  </span>
                  <span
                    className={`text-xs font-semibold px-3 py-1 rounded-full ${
                      job.expired
                        ? "bg-red-100 text-red-700"
                        : "bg-green-100 text-green-700"
                    }`}
                  >
                    {job.expired ? "Expired" : "Active"}
                  </span>
                </div>
              </div>
            </div>

            <h3 className="text-xl font-semibold text-dark-dark mb-2">
              Job Description
            </h3>
            <p className="text-gray-700 leading-relaxed whitespace-pre-line">
              {job.description}
            </p>
          </div>

          {/* Right — meta card */}
          <aside className="animate-fadeInUp" style={{ "--i": 2 }}>
            <div className="bg-white rounded-lg shadow-md p-6 hover-lift lg:sticky lg:top-24">
              <h3 className="text-lg font-semibold text-dark-dark mb-4">
                Job Overview
              </h3>
              <ul className="space-y-3">
                {META.map((item, i) => (
                  <li
                    key={item.label}
                    className="flex items-start gap-3 text-sm animate-fadeInUp stagger"
                    style={{ "--i": i }}
                  >
                    <i
                      className={`fa-solid ${item.icon} text-dark mt-1 w-4 text-center`}
                    />
                    <span>
                      <strong className="text-gray-800">{item.label}:</strong>{" "}
                      <span className="text-gray-600">{item.value || "—"}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-6">{applyButton}</div>
            </div>
          </aside>
        </div>
      </div>

      {/* lg se chhoti screens pe sidebar description ke neeche chala jata hai,
          isliye wahan CTA hamesha dikhne wale sticky bar me bhi hai.
          lg+ pe sidebar khud sticky hai, to ye bar chhupa dete hain. */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-20 bg-white border-t shadow-[0_-4px_20px_-8px_rgba(15,31,75,0.35)] p-3 animate-slideInDown">
        {applyButton}
      </div>
    </>
  ) : (
    <Navigate to={"/"} replace />
  );
}

export default JobDetails;
