import axios from "axios";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import API from "../../../config";

function CategoryInsert() {
  const [categoryName, setCategoryName] = useState("");
  const [categories, setCategories] = useState([]);
  const [icon, setIcon] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchCategories = useCallback(async () => {
    try {
      const response = await axios.get(API.EMPLOYER_CATEGORIES, {
        withCredentials: true,
      });
      setCategories(response.data?.category || []);
    } catch (error) {
      // Backend khali list par 404 bhejta hai — wo error nahi hai, bas
      // "abhi koi category nahi" hai.
      if (error?.response?.status === 404) {
        setCategories([]);
        return;
      }
      console.error("Error fetching Category listings:", error);
      toast.error(
        error?.response?.data?.message || "Failed to load your categories"
      );
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!categoryName.trim() || !icon.trim()) {
      toast.error("Category name and icon dono required hain");
      return;
    }

    try {
      setSubmitting(true);
      // axios.post(url, BODY, CONFIG) — pehle `withCredentials` body ke andar
      // chala jata tha, isliye cookie hi nahi jati thi (401).
      const response = await axios.post(
        API.INSERT_CATEGORY,
        { categoryName, icon },
        { withCredentials: true }
      );
      setCategoryName("");
      setIcon("");
      toast.success(response.data?.message || "Category inserted successfully!");
      fetchCategories();
    } catch (error) {
      // Pehle yahan alert() tha jabki baaki app toast use karti hai.
      toast.error(error?.response?.data?.message || "An error occurred");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this category?")) {
      return;
    }
    try {
      // Yahan `withCredentials` bilkul missing tha -> hamesha 401.
      const response = await axios.delete(API.DELETE_CATEGORY(id), {
        withCredentials: true,
      });
      toast.success(response.data?.message || "Category deleted successfully!");
      fetchCategories();
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "An error occurred while deleting"
      );
    }
  };

  // Pehle `navigate("/categoryInsert")` seedha component body me call hota tha
  // (kisi handler/effect me nahi) — React warning + re-render loop. Wo call
  // bekaar bhi tha, kyunki hum already isi route pe hain.
  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);


  return (
    <>
      {/* `col-md-5` bina `.row` parent ke tha — Bootstrap col ki width tab
          apply hi nahi hoti. Ab Tailwind ka centered container. */}
      <div className="max-w-md mx-auto px-4 py-8">
        <h2 className="text-2xl font-bold mb-6 text-center text-dark-dark animate-fadeInUp">
          Category Insert
        </h2>
        <form onSubmit={handleSubmit} className="animate-zoomIn space-y-3">
          <input
            type="text"
            placeholder="Category Name"
            className="form-control w-full"
            value={categoryName}
            onChange={(e) => setCategoryName(e.target.value)}
          />
          <input
            type="text"
            placeholder="Icon (e.g. fa-laptop-code)"
            className="form-control w-full"
            value={icon}
            onChange={(e) => setIcon(e.target.value)}
          />
          <div className="flex justify-center pt-2">
            <button
              className="btn-anim w-full sm:w-auto bg-dark hover:bg-dark-dark text-white font-semibold py-2 px-8 rounded disabled:opacity-60 disabled:hover:translate-y-0"
              type="submit"
              disabled={submitting}
            >
              {submitting ? "Saving..." : "Submit"}
            </button>
          </div>
        </form>
      </div>
      <div className="container mx-auto py-10 px-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-center mb-8">
          Categories Posted By You
        </h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {categories.length > 0 ? (
            categories.map((category) => (
              <div
                key={category._id}
                className="bg-white p-4 rounded-lg shadow-md hover-lift animate-fadeInUp"
              >
                <h5 className="text-lg font-bold mb-2">
                  {category.categoryName}
                </h5>
                <p className="text-sm mb-2">
                  <i className="fas fa-map-marker-alt text-blue-600 mr-2"></i>
                  {category.icon}
                </p>
                <p className="text-sm">
                  <i className="far fa-calendar-alt text-blue-600 mr-2"></i>
                  Posted on:{" "}
                  {new Date(category.createdAt).toLocaleDateString()}
                </p>
                <div className="mt-4 flex space-x-3">
                  <button
                    className="btn-anim text-white bg-red-500 hover:bg-red-700 py-1 px-3 rounded"
                    onClick={() => handleDelete(category._id)}
                  >
                    <i className="fa-solid fa-trash"></i>
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center text-gray-600">
              No Category posted yet.
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default CategoryInsert;
