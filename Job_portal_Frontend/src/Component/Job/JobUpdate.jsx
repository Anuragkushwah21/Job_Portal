import { useState, useEffect } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import API from "../../../config";
import LoadingScreen from "../Common/LoadingScreen";

const EMPTY_FORM = {
  title: "",
  description: "",
  category: "",
  country: "",
  jobType: "",
  keySkill: "",
  location: "",
  salaryType: "",
  fixedSalary: "",
  salaryFrom: "",
  salaryTo: "",
};

function JobUpdate() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchJobDetails = async () => {
      try {
        const response = await axios.get(API.JOB_BY_ID(id), {
          withCredentials: true,
        });
        const job = response.data?.job;

        // Backend galat id pe bhi 200 + { job: null } bhejta hai, isliye guard.
        if (!job) {
          toast.error("Job not found.");
          navigate("/job/me");
          return;
        }

        // `salaryType` DB me store hi nahi hota — isliye use fixedSalary ki
        // presence se derive karna padta hai. Warna edit form pe hamesha
        // "Please provide Salary Type" dikhta tha aur salary inputs chhupe rehte the.
        setFormData({
          ...EMPTY_FORM,
          ...job,
          salaryType: job.fixedSalary ? "Fixed Salary" : "Ranged Salary",
          fixedSalary: job.fixedSalary || "",
          salaryFrom: job.salaryFrom || "",
          salaryTo: job.salaryTo || "",
        });
      } catch (error) {
        console.error("Error fetching job details", error);
        toast.error(
          error?.response?.data?.message || "Failed to fetch job details."
        );
      } finally {
        setLoading(false);
      }
    };
    fetchJobDetails();
  }, [id, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { salaryType, fixedSalary, salaryFrom, salaryTo } = formData;

    // Backend dono salary sets ek saath aane par reject karta hai, isliye
    // sirf selected type wala hi bhejte hain.
    let salaryPayload;
    if (salaryType === "Fixed Salary") {
      if (!fixedSalary) return toast.error("Please enter the fixed salary");
      salaryPayload = { fixedSalary, salaryFrom: "", salaryTo: "" };
    } else if (salaryType === "Ranged Salary") {
      if (!salaryFrom || !salaryTo) {
        return toast.error("Please enter both 'Salary From' and 'Salary To'");
      }
      if (Number(salaryFrom) > Number(salaryTo)) {
        return toast.error("'Salary From' cannot be greater than 'Salary To'");
      }
      salaryPayload = { salaryFrom, salaryTo, fixedSalary: "" };
    } else {
      return toast.error("Please select a salary type");
    }

    try {
      setSubmitting(true);
      // axios.put(url, BODY, CONFIG) — pehle body ki jagah {withCredentials}
      // jata tha aur formData config ban jata tha, isliye na cookie jati thi
      // (401) aur na hi koi field update hoti thi.
      const { data } = await axios.put(
        API.UPDATE_JOB(id),
        {
          title: formData.title,
          description: formData.description,
          category: formData.category,
          country: formData.country,
          jobType: formData.jobType,
          keySkill: formData.keySkill,
          location: formData.location,
          ...salaryPayload,
        },
        { withCredentials: true }
      );

      toast.success(data?.message || "Job updated successfully!");
      navigate("/job/me");
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
          "Failed to update job. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <div className="bgimg min-h-screen flex items-center justify-center px-4 py-8 sm:p-6">
      <div className="w-full max-w-2xl bg-white p-5 sm:p-8 rounded-lg shadow-md animate-zoomIn">
        <h2 className="text-2xl font-semibold mb-6 text-dark-dark">Update Job</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-2">
            <label className="block font-bold text-gray-700">Title</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-dark"
              required
              placeholder="Enter Your Title"
            />
          </div>

          <div className="mb-4">
            <label className="block font-bold text-gray-700">Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-dark"
              required
              placeholder="Enter Your Description"
            />
          </div>

          <div className="mb-4">
            <label className="block font-bold text-gray-700">Category</label>
            <input
              type="text"
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-dark"
              required
              placeholder="Enter Category"
            />
          </div>

          <div className="mb-4">
            <label className="block font-bold text-gray-700">Country</label>
            <input
              type="text"
              name="country"
              value={formData.country}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-dark"
              required
              placeholder="Enter Your Country"
            />
          </div>

          <div className="mb-4">
            <label className="block font-bold text-gray-700">Job Type</label>
            <select
              name="jobType"
              value={formData.jobType}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-dark"
              required
            >
              <option value="">Choose The Job Type</option>
              <option value="Part Time">Part Time</option>
              <option value="Full Time">Full Time</option>
              <option value="Remote">Remote</option>
            </select>
          </div>

          <div className="mb-4">
            <label className="block font-bold text-gray-700">Key Skills</label>
            <input
              type="text"
              name="keySkill"
              value={formData.keySkill}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-dark"
              required
              placeholder="Enter Your Key Skills"
            />
          </div>

          <div className="mb-4">
            <label className="block font-bold text-gray-700">Location</label>
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-dark"
              required
              placeholder="Enter Your Location"
            />
          </div>

          {/* Salary */}
          <div className="mb-3">
            <label
              htmlFor="salaryType"
              className="block font-bold text-gray-700"
            >
              Salary
            </label>
            <select
              id="salaryType"
              name="salaryType"
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-dark"
              value={formData.salaryType}
              onChange={handleChange}
              required
            >
              <option value="">Select Salary Type</option>
              <option value="Fixed Salary">Fixed Salary</option>
              <option value="Ranged Salary">Ranged Salary</option>
            </select>

            {formData.salaryType === "Fixed Salary" && (
              <div className="mt-2">
                <input
                  type="number"
                  name="fixedSalary"
                  min="0"
                  className="w-full px-4 py-2 border rounded-md"
                  placeholder="Enter Fixed Salary"
                  value={formData.fixedSalary}
                  onChange={handleChange}
                />
              </div>
            )}

            {formData.salaryType === "Ranged Salary" && (
              <div className="mt-2">
                <input
                  type="number"
                  name="salaryFrom"
                  min="0"
                  className="w-full px-4 py-2 border rounded-md mb-2"
                  placeholder="Salary From"
                  value={formData.salaryFrom}
                  onChange={handleChange}
                />
                <input
                  type="number"
                  name="salaryTo"
                  min="0"
                  className="w-full px-4 py-2 border rounded-md"
                  placeholder="Salary To"
                  value={formData.salaryTo}
                  onChange={handleChange}
                />
              </div>
            )}

            {!formData.salaryType && (
              <div className="mt-2 text-red-600">
                Please provide Salary Type.
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-anim w-full bg-dark text-white py-2 px-4 rounded-md hover:bg-dark-dark disabled:opacity-60 disabled:hover:translate-y-0"
          >
            {submitting ? "Updating..." : "Update Job"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default JobUpdate;
