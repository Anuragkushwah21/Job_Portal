import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import Navbar from "./Component/Layout/Navbar";
import Login from "./Component/Auth/Login";
import Registrer from "./Component/Auth/Registrer";
import Home from "./Component/Home/Home";
import Jobs from "./Component/Job/Jobs";
import JobDetails from "./Component/Job/JobDetails";
import Application from "./Component/Application/Application";
import MyApplication from "./Component/Application/MyApplication";
import PostJob from "./Component/Job/PostJob";
import MyJobs from "./Component/Job/MyJobs";
import NotFound from "./Component/NotFound/NotFound";
import Footer from "./Component/Layout/Footer";
import "./App.css";
import { Toaster } from "react-hot-toast";
import PopularCategories from "./Component/Home/PopularCategories";
import About from "./Component/Layout/About";
import Profile from "./Component/Layout/Profile";
import CategoryInsert from "./Component/Home/CategoryInsert";
import JobListByCategory from "./Component/Job/JobListByCategory";
import ResetPassword from "./Component/Auth/ResetPassword";
import JobUpdate from "./Component/Job/JobUpdate";
import ProtectedRoute from "./Component/Layout/ProtectedRoute";

function App() {
  const location = useLocation();

  // Yahan pehle ek duplicate fetchUser tha jisme `axios` import hi nahi tha.
  // Wo har render pe ReferenceError throw karke setIsAuthorized(false) kar deta
  // tha -> Navbar `navbarHide` (display:none) le kar gayab ho jata tha.
  // Auth ab sirf main.jsx me resolve hota hai.

  const hideChrome = ["/login", "/registrer", "/reset-password"].includes(
    location.pathname.toLowerCase()
  );

  // Route badalne par top pe jaao, warna nayi page bich se khulti hai aur
  // entry animation dikhti hi nahi. `smooth` yahan jaan-boojh ke nahi —
  // navigation instant lagna chahiye.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [location.pathname]);

  return (
    <>
      {!hideChrome && <Navbar />}

      {/* key badalne se har route change pe fade-in dobara chalta hai */}
      <div key={location.pathname} className="animate-fadeIn">
        <Routes>
        {/* ---------- Public ---------- */}
        <Route path="/login" element={<Login />} />
        <Route path="/registrer" element={<Registrer />} />
        {/* ResetPassword token ko ?token= query se padhta hai (useSearchParams),
            isliye path me param nahi hona chahiye. Pehle "/reset-password?/:token"
            tha, jo React Router v6 me valid path hi nahi hai. */}
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* ---------- Sabhi logged-in users ---------- */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          }
        />
        <Route
          path="/job/getall"
          element={
            <ProtectedRoute>
              <Jobs />
            </ProtectedRoute>
          }
        />
        <Route
          path="/job/:id"
          element={
            <ProtectedRoute>
              <JobDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/application/me"
          element={
            <ProtectedRoute>
              <MyApplication />
            </ProtectedRoute>
          }
        />
        <Route
          path="/application/:id"
          element={
            <ProtectedRoute>
              <Application />
            </ProtectedRoute>
          }
        />
        <Route
          path="/category"
          element={
            <ProtectedRoute>
              <PopularCategories />
            </ProtectedRoute>
          }
        />
        <Route
          path="/categoryJobs/:cName"
          element={
            <ProtectedRoute>
              <JobListByCategory />
            </ProtectedRoute>
          }
        />
        <Route
          path="/about"
          element={
            <ProtectedRoute>
              <About />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        {/* ---------- Sirf employer ---------- */}
        <Route
          path="/job/post"
          element={
            <ProtectedRoute employerOnly>
              <PostJob />
            </ProtectedRoute>
          }
        />
        <Route
          path="/job/me"
          element={
            <ProtectedRoute employerOnly>
              <MyJobs />
            </ProtectedRoute>
          }
        />
        <Route
          path="/jobUpdate/:id"
          element={
            <ProtectedRoute employerOnly>
              <JobUpdate />
            </ProtectedRoute>
          }
        />
        <Route
          path="/categoryInsert"
          element={
            <ProtectedRoute employerOnly>
              <CategoryInsert />
            </ProtectedRoute>
          }
        />

          {/* Catch-all — pehle NotFound sirf /notfound pe hi milta tha */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>

      {!hideChrome && <Footer />}
      <Toaster />
    </>
  );
}

export default App;
