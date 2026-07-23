import Reveal from "../Common/Reveal";

function About() {
  return (
    <>
     {/* About */}

     <div className="py-10 sm:py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap items-center gap-8 lg:gap-5">
            {/* First column — `data-wow-delay` WOW.js ka attribute tha jo is
                project me load hi nahi hota. Ab <Reveal> se scroll animation. */}
            <Reveal className="lg:w-1/2 w-full">
              <div className="flex flex-wrap gap-0 rounded-lg overflow-hidden">
                <div className="w-1/2 text-start overflow-hidden">
                  <img
                    className="w-full object-cover transition-transform duration-500 hover:scale-110"
                    src="/Image/about-1.jpg"
                    alt="About 1"
                  />
                </div>
                <div className="w-1/2 text-start overflow-hidden">
                  <img
                    className="w-[85%] mt-1/6 object-cover transition-transform duration-500 hover:scale-110"
                    src="/Image/about-2.jpg"
                    alt="About 2"
                  />
                </div>
                <div className="w-1/2 text-end overflow-hidden">
                  <img
                    className="w-[85%] object-cover transition-transform duration-500 hover:scale-110"
                    src="/Image/about-3.jpg"
                    alt="About 3"
                  />
                </div>
                <div className="w-1/2 text-end overflow-hidden">
                  <img
                    className="w-full object-cover transition-transform duration-500 hover:scale-110"
                    src="/Image/about-4.jpg"
                    alt="About 4"
                  />
                </div>
              </div>
            </Reveal>

            {/* Second column */}
            <Reveal delay={200} className="lg:w-1/3 w-full">
              <h1 className="text-2xl sm:text-3xl font-bold mb-4 text-dark-dark">
                We Help To Get The Best Job And Find A Talent
              </h1>
              <p className="mb-4">
                Tempor erat elitr rebum at clita. Diam dolor diam ipsum sit.
                Aliqu diam amet diam et eos. Clita erat ipsum et lorem et sit,
                sed stet lorem sit clita duo justo magna dolore erat amet
              </p>
              <p className="flex items-center mb-2">
                <i className="fa fa-check text-dark mr-3"></i>Tempor erat
                elitr rebum at clita
              </p>
              <p className="flex items-center mb-2">
                <i className="fa fa-check text-dark mr-3"></i>Aliqu diam
                amet diam et eos
              </p>
              <p className="flex items-center mb-4">
                <i className="fa fa-check text-dark mr-3"></i>Clita duo
                justo magna dolore erat amet
              </p>
              <a
                className="btn-anim py-3 px-5 mt-3 inline-block bg-dark text-white rounded-lg hover:bg-dark-dark"
                href=""
              >
                Read More
              </a>
            </Reveal>
          </div>
        </div>
      </div>
      {/* About */}
    </>
  )
}

export default About
