import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import API from "../../../config";

// Teeno search fields ek jaise — pehle ye lambi class string teen baar
// duplicate thi (aur usme `border-dark-200` tha jo kabhi define hi nahi hua).
const SEARCH_FIELD =
  "w-full p-3 rounded border border-white/20 transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-white/40 focus:-translate-y-0.5";

function HeroSection() {
  const navigate = useNavigate();
  const [category, setCategory] = useState("");
  const [selectedCategory, setSelectedCategory] = useState([]);
  const [location, setLocation] = useState("");
  const [locations, setLocations] = useState([]);
  const [keyword, setKeyword] = useState("");

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await axios.get(API.GET_ALL_CATEGORIES, {
          withCredentials: true, // backend categories likely need auth
        });
        setSelectedCategory(response?.data?.data || []);
      } catch (error) {
        console.error("Error loading categories:", error);
        toast.error(
          error?.response?.data?.message || "Failed to load categories"
        );
      }
    };

    const fetchLocations = async () => {
      try {
        // RestCountries v3.1 ab `fields` param ke bina 400 return karta hai —
        // pehle `/v3.1/all` call hoti thi aur location dropdown hamesha khali
        // reh jata tha.
        const response = await axios.get(
          "https://restcountries.com/v3.1/all?fields=name,cca3"
        );
        const locationData = (response?.data || [])
          .map((country) => ({
            id: country?.cca3,
            locationName: country?.name?.common,
          }))
          .filter((loc) => loc.id && loc.locationName)
          .sort((a, b) => a.locationName.localeCompare(b.locationName));
        setLocations(locationData);
      } catch (error) {
        console.error("Error loading locations:", error);
        toast.error("Failed to load locations");
      }
    };

    fetchCategories();
    fetchLocations();
  }, []);

  const handleSearch = () => {
    if (!category && !location && !keyword.trim()) {
      toast.error("Please enter a keyword, category, or location to search", {
        position: "top-center",
      });
      return;
    }

    // Pehle yahan sirf ek success toast tha aur ek TODO comment — search
    // button asal me kuch karta hi nahi tha. Ab filters Jobs page ko
    // router state se pass hote hain.
    navigate("/job/getall", {
      state: { keyword: keyword.trim(), category, location },
    });
  };

  return (
    <>
      {/* Pehle banner ek `<img w-full h-auto>` tha aur saara text uske upar
          `absolute inset-0` me. Phone pe image sirf ~130px unchi hoti hai, to
          heading + paragraph + buttons uske bahar nikal kar clip ho jate the.
          Ab image background hai aur section ki apni responsive min-height hai,
          isliye content kabhi cut nahi hota. */}
      <section
        className="relative w-full overflow-hidden bg-center bg-cover flex items-center min-h-[26rem] sm:min-h-[30rem] lg:min-h-[34rem]"
        style={{ backgroundImage: "url('/Image/carousel-1.jpg')" }}
      >
        {/* Halka sa moving gradient overlay — flat dark layer ki jagah */}
        <div className="absolute inset-0 bg-gradient-to-r from-dark-dark/90 via-dark-dark/75 to-dark/60 bg-[length:200%_200%] animate-gradientShift" />

        <div className="relative container mx-auto px-4 py-12 sm:py-16">
          <div className="w-full lg:w-4/5">
            <h1 className="text-3xl sm:text-4xl lg:text-6xl font-bold text-white mb-4 animate-slideInDown">
              Find The Perfect Job That You Deserve
            </h1>
            {/* Pehle `text-dark` tha — navy text navy overlay pe, bilkul
                padha hi nahi jata tha. */}
            <p
              className="text-base sm:text-lg lg:text-xl font-medium text-white/90 mb-6 animate-fadeInUp stagger"
              style={{ "--i": 2 }}
            >
              Vero elitr justo clita lorem. Ipsum dolor at sed stet sit diam
              no. Kasd rebum ipsum et diam justo clita et kasd rebum sea
              elitr.
            </p>
            {/* Phone pe buttons full-width stack — pehle `mr-3` ke saath
                inline the aur 360px screen pe doosra button wrap ho kar
                chipak jata tha. */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                className="btn-anim rounded bg-dark hover:bg-dark-light text-lg sm:text-xl py-3 px-5 text-white animate-slideInLeft"
                onClick={handleSearch}
              >
                Search A Job
              </button>
              <button
                type="button"
                className="btn-anim rounded bg-orange-500 hover:bg-orange-600 text-lg sm:text-xl py-3 px-5 text-white animate-slideInRight"
                onClick={(e) => e.preventDefault()}
              >
                Find A Talent
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Search Section — pehle ye nested `flex-wrap -mx-2` grid tha jisme
          phone pe stacked inputs ke beech koi vertical gap hi nahi tha (sirf
          horizontal px-2), aur `p-[35px]` fixed padding chhoti screen pe
          bahut zyada tha. Ab seedha responsive CSS grid. */}
      <div className="bg-dark mb-5 px-4 py-6 sm:p-8 animate-fadeInUp shadow-lg shadow-dark/25">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className={SEARCH_FIELD}
              placeholder="Keyword"
            />
            <select
              className={SEARCH_FIELD}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">Select Category</option>
              {selectedCategory.map((cat) => (
                <option key={cat._id || cat.categoryName} value={cat.categoryName}>
                  {cat.categoryName}
                </option>
              ))}
            </select>
            <select
              className={SEARCH_FIELD}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            >
              <option value="">Select Location</option>
              {locations.map((loc) => (
                <option key={loc.id} value={loc.locationName}>
                  {loc.locationName}
                </option>
              ))}
            </select>
            <button
              className="btn-anim bg-white hover:bg-gray-100 text-dark font-semibold w-full py-3 rounded md:col-span-2 lg:col-span-1"
              onClick={handleSearch}
            >
              <i className="fa-solid fa-magnifying-glass mr-2" />
              Search
            </button>
          </div>
        </div>
      </div>
      {/* Search Section Ends */}
    </>
  );
}

export default HeroSection;