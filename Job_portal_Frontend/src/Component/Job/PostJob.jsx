import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import API from "../../../config";

const EMPTY_FORM = {
  title: "",
  description: "",
  category: "",
  jobType: "",
  country: "",
  keySkill: "",
  location: "",
  salaryType: "",
  fixedSalary: "",
  salaryFrom: "",
  salaryTo: "",
};

function PostJob() {
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY_FORM);
  const [categories, setCategories] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  // Role guard ab <ProtectedRoute employerOnly> me hai. Pehle wo yahan comment
  // kiya hua tha, jiski wajah se jobSeeker bhi ye page khol leta tha.

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await axios.get(API.GET_ALL_CATEGORIES, {
          withCredentials: true,
        });
        setCategories(response.data?.data || []);
      } catch {
        toast.error("Failed to load categories");
      }
    };
    fetchCategories();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const {
      title,
      description,
      category,
      jobType,
      country,
      keySkill,
      location,
      salaryType,
      fixedSalary,
      salaryFrom,
      salaryTo,
    } = form;

    if (!category) return toast.error("Please select a category");
    if (!jobType) return toast.error("Please select a job type");

    // Pehle payload `fixedSalary.length >= 4` se decide hota tha — 3-digit fixed
    // salary chupchap "range" ban jati thi. Saath hi setSalaryFrom("") do baar
    // likha tha aur setSalaryTo kabhi clear hi nahi hota tha; aur setState async
    // hone ki wajah se turant baad wali request purani values bhejti thi.
    // Ab payload seedha salaryType se banta hai.
    let salaryPayload;
    if (salaryType === "Fixed Salary") {
      if (!fixedSalary) return toast.error("Please enter the fixed salary");
      salaryPayload = { fixedSalary };
    } else if (salaryType === "Ranged Salary") {
      if (!salaryFrom || !salaryTo) {
        return toast.error("Please enter both 'Salary From' and 'Salary To'");
      }
      if (Number(salaryFrom) > Number(salaryTo)) {
        return toast.error("'Salary From' cannot be greater than 'Salary To'");
      }
      salaryPayload = { salaryFrom, salaryTo };
    } else {
      return toast.error("Please select a salary type");
    }

    try {
      setSubmitting(true);
      // POST_JOB config me ek string hai, function nahi. Pehle `API.POST_JOB(id)`
      // call hota tha -> "API.POST_JOB is not a function" -> job kabhi post hi
      // nahi hota tha.
      const { data } = await axios.post(
        API.POST_JOB,
        {
          title,
          description,
          category,
          jobType,
          country,
          keySkill,
          location,
          ...salaryPayload,
        },
        { withCredentials: true }
      );

      toast.success(data?.message || "Job posted successfully");
      setForm(EMPTY_FORM);
      // Pehle yahan setIsAuthorized(true) tha jo is file me defined hi nahi tha
      // (Context import comment kiya hua tha) -> ReferenceError.
      navigate("/job/me");
    } catch (error) {
      // Pehle `error.response.data.message` tha — network error pe khud crash karta tha.
      toast.error(error?.response?.data?.message || "Failed to post job");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bgimg min-h-screen flex items-center justify-center px-4 py-8 sm:p-6">
      <div className="w-full max-w-2xl bg-white p-5 sm:p-8 rounded-lg shadow-md animate-zoomIn">
        <h2 className="text-2xl font-semibold mb-6 text-dark-dark">Post a Job</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-2">
            <label className="block font-bold text-gray-700">Title</label>
            <input
              type="text"
              name="title"
              value={form.title}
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
              value={form.description}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-dark"
              required
              placeholder="Enter Your Description"
            />
          </div>

          <div className="mb-4">
            <label className="block font-bold text-gray-700">Category</label>
            <select
              name="category"
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-dark"
              value={form.category}
              onChange={handleChange}
              required
            >
              <option value="">Select Category</option>
              {categories.map((cat) => (
                <option
                  key={cat._id || cat.categoryName}
                  value={cat.categoryName}
                >
                  {cat.categoryName}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-4">
            <label className="block font-bold text-gray-700">Country</label>
            <input
              type="text"
              name="country"
              value={form.country}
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
              value={form.jobType}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-dark"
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
              value={form.keySkill}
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
              value={form.location}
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
              value={form.salaryType}
              onChange={handleChange}
              required
            >
              <option value="">Select Salary Type</option>
              <option value="Fixed Salary">Fixed Salary</option>
              <option value="Ranged Salary">Ranged Salary</option>
            </select>

            {form.salaryType === "Fixed Salary" && (
              <div className="mt-2">
                <input
                  type="number"
                  name="fixedSalary"
                  min="0"
                  className="w-full px-4 py-2 border rounded-md"
                  placeholder="Enter Fixed Salary"
                  value={form.fixedSalary}
                  onChange={handleChange}
                />
              </div>
            )}

            {form.salaryType === "Ranged Salary" && (
              <div className="mt-2">
                <input
                  type="number"
                  name="salaryFrom"
                  min="0"
                  className="w-full px-4 py-2 border rounded-md mb-2"
                  placeholder="Salary From"
                  value={form.salaryFrom}
                  onChange={handleChange}
                />
                <input
                  type="number"
                  name="salaryTo"
                  min="0"
                  className="w-full px-4 py-2 border rounded-md"
                  placeholder="Salary To"
                  value={form.salaryTo}
                  onChange={handleChange}
                />
              </div>
            )}

            {!form.salaryType && (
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
            {submitting ? "Creating..." : "Create Job"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default PostJob;
