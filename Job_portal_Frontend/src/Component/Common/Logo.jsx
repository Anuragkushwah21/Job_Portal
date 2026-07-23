import { Link } from "react-router-dom";

/**
 * Site logo.
 *
 * Original file `public/logo of website.png` stacked lockup hai (mark upar,
 * "JOB PORTAL" neeche) — navbar jaisi jagah pe usko chhota karne se wordmark
 * padha hi nahi jata. Isliye do assets banayi hain:
 *
 *   logo.png       – trimmed full lockup (login/register/footer/404/loader)
 *   logo-mark.png  – sirf JP monogram (navbar, favicon)
 *
 * variant="full"  -> poora lockup image
 * variant="lockup"-> mark + text wordmark side-by-side (navbar ke liye)
 */
function Logo({
  className = "",
  height = "h-12",
  to = "/",
  onClick,
  animate = true,
  variant = "full",
}) {
  const hover = animate ? "logo-hover" : "";

  const content =
    variant === "lockup" ? (
      <span className="flex items-center gap-2">
        <img
          src="/logo-mark.png"
          alt=""
          aria-hidden="true"
          className={`${height} w-auto object-contain ${hover} ${className}`}
          decoding="async"
        />
        <span className="leading-none hidden sm:block">
          <span className="block text-xl md:text-2xl font-extrabold tracking-tight">
            <span className="text-brand-dark">JOB</span>{" "}
            <span className="text-brand">PORTAL</span>
          </span>
          <span className="block text-[9px] md:text-[10px] tracking-[0.22em] text-gray-500 font-semibold mt-0.5">
            FIND JOBS. BUILD FUTURE.
          </span>
        </span>
      </span>
    ) : (
      <img
        src="/logo.png"
        alt="Job Portal — Find Jobs. Build Future."
        className={`${height} w-auto object-contain ${hover} ${className}`}
        decoding="async"
      />
    );

  if (!to) return content;

  return (
    <Link to={to} onClick={onClick} aria-label="Job Portal home">
      {content}
    </Link>
  );
}

export default Logo;
