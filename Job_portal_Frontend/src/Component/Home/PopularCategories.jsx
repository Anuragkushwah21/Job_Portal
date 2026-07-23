import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import API from "../../../config";
import Reveal from "../Common/Reveal";

function PopularCategories() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    // Fetch categories from API
    axios
      .get(API.GET_ALL_CATEGORIES, { withCredentials: true })
      .then((response) => setCategories(response.data?.data || []))
      .catch((error) => console.error("Error fetching categories:", error));
  }, []);

  return (
    <>
      {/* Category */}
      <div className="py-10 sm:py-12">
        <div className="container mx-auto px-4 overflow-hidden">
          <Reveal>
            <h1 className="text-center text-3xl sm:text-4xl lg:text-5xl font-semibold mb-10 lg:mb-16">
              Explore By Category
            </h1>
          </Reveal>
          <div className="flex flex-wrap -mx-2">
            {categories.map((category, i) => (
              // Pehle key={index} tha
              <Reveal
                key={category._id || category.categoryName}
                delay={(i % 4) * 100}
                className="w-full sm:w-1/2 lg:w-1/4 px-2 mb-8"
              >
                <Link
                  className="group block bg-white rounded-lg p-8 text-center shadow-lg hover-lift h-full"
                  to={`/categoryJobs/${category.categoryName}`}
                >
                  <i
                    className={`fa fa-3x ${category.icon} text-dark mb-4 inline-block transition-transform duration-300 group-hover:scale-125 group-hover:-rotate-6`}
                  ></i>
                  <h6 className="mb-3 font-semibold group-hover:text-dark transition-colors duration-200">
                    {category.categoryName}
                  </h6>
                  {/* `vacancyCount` category schema me hai hi nahi — pehle
                      har card pe "undefined Vacancy" print hota tha. */}
                  <p className="mb-0 text-gray-600">
                    View Jobs
                    <span className="inline-block ml-1 transition-transform duration-300 group-hover:translate-x-1">
                      →
                    </span>
                  </p>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
      {/* Category End */}
    </>
  );
}

export default PopularCategories;
