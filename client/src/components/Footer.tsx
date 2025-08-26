export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3
              className="text-2xl font-bold mb-4"
              style={{ color: "#ffffff" }}
            >
              BC Home Guide
            </h3>
            <p className="text-gray-300 mb-4">
              Your trusted partner for first-time home buying in British
              Columbia.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-300 hover:text-white">
                <i className="fab fa-facebook text-xl"></i>
              </a>
              <a href="#" className="text-gray-300 hover:text-white">
                <i className="fab fa-twitter text-xl"></i>
              </a>
              <a href="#" className="text-gray-300 hover:text-white">
                <i className="fab fa-instagram text-xl"></i>
              </a>
              <a href="#" className="text-gray-300 hover:text-white">
                <i className="fab fa-linkedin text-xl"></i>
              </a>
            </div>
          </div>
          <div>
            <h4 className="font-semibold mb-4" style={{ color: "#ffffff" }}>
              Resources
            </h4>
            <ul className="space-y-2 text-gray-300">
              <li>
                <a href="/incentives" className="hover:text-white">
                  Government Incentives
                </a>
              </li>
              <li>
                <a href="/mortgage" className="hover:text-white">
                  Mortgage Calculator
                </a>
              </li>
              <li>
                <a href="/pricing" className="hover:text-white">
                  Neighborhood Guide
                </a>
              </li>
              <li>
                <a href="/blog" className="hover:text-white">
                  Market Insights
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4" style={{ color: "#ffffff" }}>
              Support
            </h4>
            <ul className="space-y-2 text-gray-300">
              <li>
                <a href="#" className="hover:text-white">
                  Contact Us
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white">
                  FAQ
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white">
                  Terms of Service
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4" style={{ color: "#ffffff" }}>
              Contact Info
            </h4>
            <div className="space-y-2 text-gray-300">
              <p>
                <i className="fas fa-envelope mr-2"></i>rkazmigroup@gmail.com
              </p>
              <p>
                <i className="fas fa-phone mr-2"></i>(778) 320-5031
              </p>
              <p>
                <i className="fas fa-map-marker-alt mr-2"></i>Vancouver, BC
              </p>
            </div>
          </div>
        </div>
        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-300">
          <p>&copy; 2024 BC Home Guide. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
