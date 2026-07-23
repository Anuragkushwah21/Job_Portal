import { useContext } from "react";
import { Link } from "react-router-dom";
import { Context } from "../../main";
import Logo from "../Common/Logo";
import Reveal from "../Common/Reveal";

const SOCIALS = [
  {
    href: "https://www.facebook.com/pninfosys/",
    icon: "fa-facebook",
    label: "Facebook",
  },
  {
    href: "https://www.instagram.com/pn_infosys/",
    icon: "fa-instagram",
    label: "Instagram",
  },
  {
    href: "https://www.linkedin.com/company/pninfosys/",
    icon: "fa-linkedin",
    label: "LinkedIn",
  },
];

const WORKSHOPS = [
  { company: "Xiaomi MI Company", detail: "August 20 / Mr. Vaibhav Shrivastava" },
  { company: "Bentchair Company", detail: "October 06 / Mr. Nicket Bansal" },
  { company: "MPCT College Gwalior", detail: "November 02 / PN Infosys Team" },
  { company: "RJIT College Tekanpur", detail: "February 24 / PN Infosys Team" },
];

function Footer() {
  const { isAuthorized, authLoading } = useContext(Context);

  // Pehle class `footerShow` lagti thi jo CSS me define hi nahi hai (sirf
  // `footerHide` tha), yaani footer chhupane ka logic aadha kaam karta tha.
  if (authLoading || isAuthorized !== true) return null;

  return (
    <footer className="bg-black text-white">
      {/* Pehle poora footer `cm` units pe chalta tha — pt-[2cm], pb-[3cm],
          ms-[1cm], text-[1cm], ms-[60px] — jo phone pe content ko screen ke
          bahar dhakel deta tha aur har column ka alignment alag-alag tha.
          Ab normal responsive spacing hai: mobile pe centered, md+ pe left. */}
      <div className="max-w-[1120px] mx-auto px-4 pt-12 md:pt-16 pb-8 grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8">
        <Reveal className="text-center md:text-left">
          {/* Pehle `/Image/colorlogo.png` reference tha jo public folder me
              exist hi nahi karta (broken image icon). Ab asli site logo. */}
          <div className="flex justify-center md:justify-start mb-4">
            <Logo
              height="h-20 sm:h-24"
              className="bg-white rounded-lg p-2 animate-float"
            />
          </div>
          <p className="font-light text-sm leading-relaxed text-white/80">
            PN INFOSYS is a leading global business consulting and IT service
            company. We provides a full range of maintenance and compliance
            services for Government and Commercial facilities both large and
            small. Whether you need to run your business more efficiently or
            accelerate revenue growth, PN INFOSYS can get you there.
          </p>

          {/* Icons pehle `fa-darks` class use kar rahe the (Font Awesome ki
              class `fa-brands` hai) — isliye teeno social icons bilkul
              render hi nahi hote the. Aur <button> ke andar <Link> yaani
              <a> tha, jo invalid HTML nesting hai. */}
          <div className="flex justify-center md:justify-start gap-3 mt-6">
            {SOCIALS.map((social) => (
              <Link
                key={social.icon}
                to={social.href}
                aria-label={social.label}
                className="btn-anim w-11 h-11 flex items-center justify-center rounded-lg border border-white/20 text-xl text-white hover:text-dark-light hover:border-dark-light"
              >
                <i className={`fa-brands ${social.icon}`} />
              </Link>
            ))}
          </div>
        </Reveal>

        <Reveal delay={120} className="text-center md:text-left">
          <h2 className="text-xl font-semibold mb-4">Get In Touch!</h2>
          <div className="font-light text-sm leading-relaxed text-white/80 space-y-1">
            <p>www.pninfosys.com</p>
            <p className="break-words">support@pninfosys.com</p>
          </div>

          <div className="font-light text-sm leading-relaxed text-white/80 mt-4 space-y-1">
            <p>+91 7000846823</p>
            <p>+91 7415289378</p>
          </div>

          <address className="not-italic font-light text-sm leading-relaxed text-white/80 mt-4 space-y-1">
            <p>MIG-332</p>
            <p>Darpan Colony, Thatipur,</p>
            <p>Gwalior, Madhya Pradesh</p>
          </address>
        </Reveal>

        <Reveal delay={240} className="text-center md:text-left">
          <h2 className="text-xl font-semibold mb-4">Companies Workshop</h2>
          <ul className="space-y-4">
            {WORKSHOPS.map((item) => (
              <li key={item.company} className="text-sm leading-relaxed">
                <p className="font-medium">{item.company}</p>
                <p className="font-light text-white/70">{item.detail}</p>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>

      <hr className="max-w-[1020px] mx-auto border-white/20" />

      <div className="px-4 py-6 text-center space-y-2">
        <p className="text-white/80 font-light text-sm">
          Copyright © 2024 |{" "}
          <span className="font-bold text-white">
            PN INFOSYS IT COMPANY IN GWALIOR!
          </span>{" "}
          All rights reserved.
        </p>

        <Link
          to="https://github.com/Anuragkushwah21"
          className="inline-block text-sm text-white/70 hover:text-white transition-colors duration-200"
        >
          Made By Anurag Kushwah (9669907552)
        </Link>
      </div>
    </footer>
  );
}

export default Footer;
