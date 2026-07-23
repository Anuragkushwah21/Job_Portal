import { useCallback, useContext, useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import axios from "axios";
import { Context } from "../../main";
import API from "../../../config";
import LoadingScreen from "../Common/LoadingScreen";

// Public folder ke assets ko import nahi karte — unhe root-relative path se
// refer kiya jata hai. Pehle "../../../public/Image/job.png" import hota tha.
const JOB_ICON = "/Image/job.png";

function JobListByCategory() {
  const { cName } = useParams();
  const [category, setCategory] = useState([]);
  const [loading, setLoading] = useState(true);
  const { isAuthorized, authLoading } = useContext(Context);

  // Fetch jobs by category
  const categoryList = useCallback(async () => {
    try {
      const { data } = await axios.get(API.CATEGORY_JOBS(cName), {
        withCredentials: true,
      });
      setCategory(data?.categoryList || []);
    } catch (error) {
      console.error("Error fetching category list:", error);
    } finally {
      setLoading(false);
    }
  }, [cName]);

  // Fetch category list on component mount
  useEffect(() => {
    categoryList();
  }, [categoryList]);

  if (authLoading || loading) {
    return <LoadingScreen />;
  }

  // Render the component
  // Pehle ye page Bootstrap grid (`row g-4` + `col-sm-12 col-md-8`) aur ek
  // `.job-item` class pe chalta tha. `.job-item` kahin define hi nahi hai (wo
  // original HTML template ki CSS thi jo load nahi hoti), aur cards `.row`
  // (display:flex) ke seedhe bacche the bina kisi `col-*` ke — isliye wo
  // side-by-side squeeze ho jate the. Ab poora layout Tailwind me hai.
  return isAuthorized ? (
    <div className="container mx-auto px-4 py-10">
      {/* `wow fadeInUp` WOW.js ki class thi jo is project me load hi nahi
          hoti — ab Tailwind animation. */}
      <h1 className="text-2xl sm:text-3xl font-bold text-center mb-8 animate-fadeInUp">
        {cName} Jobs
      </h1>

      <div className="space-y-4">
        {category.length === 0 ? (
          <p className="text-center text-gray-600">
            No Job is found for this Job Category
          </p>
        ) : (
          category.map((job, i) => (
            <div
              className="bg-white rounded-lg shadow-md p-4 sm:p-5 flex flex-col md:flex-row md:items-center gap-4 hover-lift animate-fadeInUp stagger"
              style={{ "--i": Math.min(i, 8) }}
              key={job._id}
            >
              <img
                className="w-16 h-16 sm:w-[70px] sm:h-[70px] shrink-0 border rounded object-cover mx-auto md:mx-0"
                src={JOB_ICON}
                alt={job.title || "Job Image"}
              />

              <div className="flex-1 min-w-0 text-center md:text-left">
                <h2 className="text-lg font-bold mb-2 break-words">
                  {job.title}
                </h2>
                <div className="flex flex-wrap justify-center md:justify-start gap-x-4 gap-y-1 text-sm text-gray-600">
                  <span className="inline-flex items-center gap-2">
                    <i className="fa fa-map-marker-alt text-dark" />
                    {job.location}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <i className="fa-solid fa-list text-dark" />
                    {job.category}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <i className="far fa-money-bill-alt text-dark" />₹{" "}
                    {job.fixedSalary || `${job.salaryFrom} - ${job.salaryTo}`}
                  </span>
                </div>
              </div>

              <div className="flex flex-col items-center md:items-end gap-2 shrink-0">
                <Link
                  to={`/job/${job._id}`}
                  className="btn-anim rounded bg-dark hover:bg-dark-dark text-white py-2 px-4 text-sm whitespace-nowrap"
                >
                  For more details
                </Link>
                {job.postedDate && (
                  <small className="text-gray-500">
                    {new Date(job.postedDate).toLocaleDateString()}
                  </small>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  ) : (
    <Navigate to={"/"} replace />
  );
}

export default JobListByCategory;
