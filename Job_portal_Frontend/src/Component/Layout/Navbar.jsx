import { useContext, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Context } from "../../main";
import axios from "axios";
import toast from "react-hot-toast";
import API from "../../../config";
import Logo from "../Common/Logo";

const FALLBACK_AVATAR = "/Image/anuragPi.png";

function Navbar() {
  const navigateTo = useNavigate();
  const { pathname } = useLocation();
  const { isAuthorized, setIsAuthorized, user, setUser, authLoading } =
    useContext(Context);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Scroll hote hi navbar compact + shadow ho jata hai.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogout = async () => {
    try {
      const { data } = await axios.post(
        API.SIGN_OUT,
        {},
        { withCredentials: true }
      );
      toast.success(data?.message || "Logged out successfully!");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Logout failed");
    } finally {
      // Server call fail hone par bhi local session clear karo, warna user
      // aadhe-adhure logged-in state me phans jata tha.
      setOpen(false);
      setIsAuthorized(false);
      setUser(null);
      navigateTo("/login", { replace: true });
    }
  };

  // Pehle yahan `<div>Loading...</div>` return hota tha jo poore navbar ki jagah
  // le leta tha. Aur jab isAuthorized false hota tha to nav ko `navbarHide`
  // (display:none) class milti thi — CSS se chhupa hua nav DOM me pada rehta tha.
  // Ab साफ़ tarike se kuch render hi nahi karte.
  if (authLoading || isAuthorized !== true) return null;

  const isEmployer = user?.role === "employer";

  // Desktop aur mobile dono ke liye ek hi list — pehle dono alag-alag likhi thi
  // aur unme links ka order mismatch tha.
  const navLinks = [
    { to: "/", label: "Home" },
    // Route "/job/getall" hai; pehle yahan "/job/getAll" likha tha.
    { to: "/job/getall", label: "All Job" },
    {
      to: "/application/me",
      label: isEmployer ? "Applications Applicant" : "My Applications",
    },
    ...(isEmployer
      ? [
          { to: "/job/post", label: "Post New Job" },
          { to: "/categoryInsert", label: "Post New Category" },
          { to: "/job/me", label: "View Your Job" },
        ]
      : []),
  ];

  return (
    <nav
      className={`sticky top-0 z-30 w-full bg-white/95 backdrop-blur px-3 md:flex md:justify-between md:items-center animate-slideInDown transition-all duration-300 ${
        scrolled ? "py-2 shadow-lg shadow-dark-dark/10" : "py-3 shadow-sm"
      }`}
    >
      <div className="logo flex justify-between items-center">
        <Logo
          variant="lockup"
          onClick={() => setOpen(false)}
          height={scrolled ? "h-9" : "h-12"}
          className="transition-all duration-300"
        />

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="md:hidden btn-anim"
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="1.5"
            stroke="currentColor"
            className={`w-8 h-8 text-dark-dark transition-transform duration-300 ${
              open ? "rotate-90" : ""
            }`}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75"
            />
          </svg>
        </button>
      </div>

      {/* Desktop menu */}
      <div className="menu md:flex hidden">
        <ul className="md:flex items-center gap-5 text-black font-semibold text-[17px] mt-2">
          {navLinks.map((link, i) => (
            <li
              className="nav-item animate-fadeInUp stagger"
              style={{ "--i": i }}
              key={link.to}
            >
              <Link
                to={link.to}
                onClick={() => setOpen(false)}
                className={`nav-underline hover:text-dark transition-colors duration-200 ${
                  pathname === link.to ? "is-active text-dark" : ""
                }`}
              >
                {link.label}
              </Link>
            </li>
          ))}

          <li className="nav-item rounded">
            <div className="tooltip-container">
              {/* Backend `image: { public_id, url }` bhejta hai — pehle yahan
                  `user.avatar` padha jata tha jo exist hi nahi karta, isliye
                  upload ki hui photo kabhi navbar me dikhti hi nahi thi. */}
              <Link to="/profile" onClick={() => setOpen(false)}>
                <img
                  src={user?.image?.url || FALLBACK_AVATAR}
                  alt="User Avatar"
                  className="w-12 h-12 rounded-full border-4 border-white shadow-lg object-cover transition-transform duration-300 hover:scale-110 hover:ring-2 hover:ring-dark"
                  onError={(e) => {
                    // Guard, warna fallback bhi fail hone par onError loop chalta rehta hai
                    if (e.currentTarget.src.endsWith(FALLBACK_AVATAR)) return;
                    e.currentTarget.src = FALLBACK_AVATAR;
                  }}
                />
              </Link>
              <span className="tooltip-text">{user?.name || "User"}</span>
            </div>
          </li>

          <li>
            <button
              type="button"
              className="btn-anim my-auto rounded px-4 py-2 text-white bg-danger hover:bg-red-500"
              onClick={handleLogout}
            >
              Logout
            </button>
          </li>
        </ul>
      </div>

      {/* Mobile menu — max-height transition se slide open/close hota hai,
          isliye conditional render ki jagah class toggle use kiya hai.
          `max-h-96` (384px) employer ke 8 items ke liye kam pad jata tha aur
          aakhri link cut ho jata tha — ab viewport se bandha hua hai aur
          zarurat pade to andar scroll ho jata hai. */}
      <div
        className={`md:hidden overflow-hidden transition-all duration-300 ease-out ${
          open
            ? "max-h-[70vh] overflow-y-auto opacity-100 py-3"
            : "max-h-0 opacity-0"
        }`}
      >
        <ul className="text-black font-semibold text-[17px] space-y-2 text-center">
          {navLinks.map((link, i) => (
            <li
              key={link.to}
              className={open ? "animate-fadeInUp stagger" : ""}
              style={{ "--i": i }}
            >
              <Link
                to={link.to}
                onClick={() => setOpen(false)}
                className={pathname === link.to ? "text-dark" : ""}
              >
                {link.label}
              </Link>
            </li>
          ))}

          <li>
            <Link
              to="/profile"
              className="text-dark"
              onClick={() => setOpen(false)}
            >
              {user?.name || "User"}
            </Link>
          </li>

          <li>
            <button
              type="button"
              className="btn-anim rounded px-4 py-2 bg-dark text-white"
              onClick={handleLogout}
            >
              Logout
            </button>
          </li>
        </ul>
      </div>
    </nav>
  );
}

export default Navbar;
