import { Link } from "react-router-dom";
import Logo from "../Common/Logo";

function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 p-10 text-center">
      <Logo to={null} height="h-20" className="animate-float mb-2" />
      <h1 className="text-6xl font-bold text-dark-dark animate-zoomIn">404</h1>
      <p className="text-gray-600 animate-fadeInUp">
        Ye page exist nahi karta ya hata diya gaya hai.
      </p>
      <Link
        to="/"
        className="btn-anim py-2 px-5 bg-dark text-white rounded hover:bg-dark-dark animate-fadeInUp"
      >
        Back to Home
      </Link>
    </div>
  );
}

export default NotFound;
