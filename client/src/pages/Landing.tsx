import LeadForm from "@/components/LeadForm";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="text-white">
            <h1
              className="text-5xl md:text-6xl font-extrabold mb-6 leading-tight"
              style={{ color: "#ffffff" }}
            >
              Unlock Your BC Dream Home
            </h1>
            <h2 className="text-3xl md:text-4xl font-bold text-secondary mb-8">
              Free First-Time Home Buyers' Guide
            </h2>
            <p className="text-xl mb-10 text-gray-200 leading-relaxed">
              Learn how to buy your first home with government incentives,
              mortgage tips, and affordable market insights specifically for
              British Columbia buyers.
            </p>

            <div className="card bg-white bg-opacity-10 backdrop-blur-sm border border-white border-opacity-20 mb-10">
              <h3
                className="text-2xl font-bold mb-6"
                style={{ color: "#000000" }}
              >
                What You'll Discover:
              </h3>
              <ul className="space-y-4">
                <li className="flex items-center" style={{ color: "#000000" }}>
                  <i className="fas fa-check-circle text-secondary mr-4 text-xl"></i>
                  <span className="text-lg" style={{ color: "#000000" }}>
                    Discover tax exemptions worth thousands
                  </span>
                </li>
                <li className="flex items-center" style={{ color: "#000000" }}>
                  <i className="fas fa-check-circle text-secondary mr-4 text-xl"></i>
                  <span className="text-lg" style={{ color: "#000000" }}>
                    Find affordable neighborhoods
                  </span>
                </li>
                <li className="flex items-center" style={{ color: "#000000" }}>
                  <i className="fas fa-check-circle text-secondary mr-4 text-xl"></i>
                  <span className="text-lg" style={{ color: "#000000" }}>
                    Get mortgage-ready with our checklist
                  </span>
                </li>
                <li className="flex items-center" style={{ color: "#000000" }}>
                  <i className="fas fa-check-circle text-secondary mr-4 text-xl"></i>
                  <span className="text-lg" style={{ color: "#000000" }}>
                    Navigate the BC real estate market
                  </span>
                </li>
              </ul>
            </div>

            {/* Trust Signals */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-8 text-gray-200">
              <div className="flex items-center">
                <i className="fas fa-users mr-3"></i>
                <span className="text-lg font-semibold">
                  1000+ Happy Homeowners
                </span>
              </div>
              <div className="flex items-center">
                <i className="fas fa-shield-alt mr-3"></i>
                <span className="text-lg font-semibold">
                  100% Free Resource
                </span>
              </div>
            </div>
          </div>

          {/* Lead Capture Form */}
          <div className="bg-white rounded-2xl p-8 shadow-2xl">
            <LeadForm source="landing" />
          </div>
        </div>

        {/* Testimonial */}
        <div className="mt-16 text-center">
          <div className="bg-white bg-opacity-10 rounded-xl p-6 max-w-2xl mx-auto">
            <p className="text-white text-lg italic mb-4">
              "This guide made buying our first condo in Burnaby so easy! The
              step-by-step process saved us months of confusion."
            </p>
            <p className="text-blue-100 font-medium">— Emily & Jack, Burnaby</p>
          </div>
        </div>
      </div>
    </div>
  );
}
