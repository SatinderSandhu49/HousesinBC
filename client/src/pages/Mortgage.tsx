import { Link } from "wouter";
import MortgageCalculator from "@/components/MortgageCalculator";

export default function Mortgage() {
  return (
    <div>
      {/* Hero Section */}
      <section className="section bg-gradient">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl md:text-6xl font-extrabold text-white mb-6">
            Get Mortgage-Ready as a First-Time Buyer
          </h1>
          <p className="text-xl text-gray-200 max-w-4xl mx-auto mb-12">
            Understand pre-approval, down payments, and interest rates to make informed decisions. 
            Our comprehensive guide helps you navigate the mortgage process with confidence.
          </p>
          
          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
            <div className="stat-item">
              <div className="stat-number text-white" style={{ color: "#ffffff" }}>5%</div>
              <div className="stat-label text-gray-200" style={{ color: "#ffffff" }}>Minimum Down Payment</div>
            </div>
            <div className="stat-item">
              <div className="stat-number text-white" style={{ color: "#ffffff" }}>4.5%</div>
              <div className="stat-label text-gray-200" style={{ color: "#ffffff" }}>Current Average Rate</div>
            </div>
            <div className="stat-item">
              <div className="stat-number text-white" style={{ color: "#ffffff" }}>90%</div>
              <div className="stat-label text-gray-200" style={{ color: "#ffffff" }}>Pre-Approval Success Rate</div>
            </div>
          </div>
        </div>
      </section>

      {/* Mortgage Basics */}
      <section className="section section-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">Mortgage Essentials</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Three key areas every first-time buyer needs to understand
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
            {/* Pre-Approval */}
            <div className="card group hover:scale-105 transition-transform duration-300">
              <div className="feature-icon mb-6">
                <i className="fas fa-check-circle"></i>
              </div>
              <h3 className="text-2xl font-bold mb-4 text-primary">
                Pre-Approval
              </h3>
              <p className="text-gray-600 mb-6 leading-relaxed">
                Locks in your budget and strengthens your offers in competitive markets.
              </p>
              
              <div className="bg-gradient p-6 rounded-xl mb-6">
                <p className="text-sm font-semibold text-white mb-2">Benefits:</p>
                <p className="text-lg font-bold text-white">
                  Know your exact budget before you shop
                </p>
              </div>
              
              <div className="space-y-3">
                <h4 className="font-bold text-primary mb-3">Required Steps:</h4>
                <div className="flex items-center text-gray-600">
                  <i className="fas fa-check text-secondary mr-3"></i>
                  <span>Contact a mortgage broker</span>
                </div>
                <div className="flex items-center text-gray-600">
                  <i className="fas fa-check text-secondary mr-3"></i>
                  <span>Provide income documentation</span>
                </div>
                <div className="flex items-center text-gray-600">
                  <i className="fas fa-check text-secondary mr-3"></i>
                  <span>Review debt obligations</span>
                </div>
              </div>
            </div>

            {/* Down Payment */}
            <div className="card group hover:scale-105 transition-transform duration-300">
              <div className="feature-icon mb-6">
                <i className="fas fa-percentage"></i>
              </div>
              <h3 className="text-2xl font-bold mb-4 text-primary">
                Down Payment
              </h3>
              <p className="text-gray-600 mb-6 leading-relaxed">
                Minimum requirements vary based on your home's purchase price.
              </p>
              
              <div className="bg-gradient p-6 rounded-xl mb-6">
                <p className="text-sm font-semibold text-white mb-2">Starting At:</p>
                <p className="text-3xl font-bold text-white">
                  5% of purchase price
                </p>
              </div>
              
              <div className="space-y-3">
                <h4 className="font-bold text-primary mb-3">Requirements:</h4>
                <div className="flex items-center text-gray-600">
                  <i className="fas fa-check text-secondary mr-3"></i>
                  <span>5% for homes under $500K</span>
                </div>
                <div className="flex items-center text-gray-600">
                  <i className="fas fa-check text-secondary mr-3"></i>
                  <span>10% for $500K-$1M portion</span>
                </div>
                <div className="flex items-center text-gray-600">
                  <i className="fas fa-check text-secondary mr-3"></i>
                  <span>20% for amounts over $1M</span>
                </div>
              </div>
            </div>

            {/* Interest Rates */}
            <div className="card group hover:scale-105 transition-transform duration-300">
              <div className="feature-icon mb-6">
                <i className="fas fa-chart-line"></i>
              </div>
              <h3 className="text-2xl font-bold mb-4 text-primary">
                Interest Rates
              </h3>
              <p className="text-gray-600 mb-6 leading-relaxed">
                Current market rates for 2025 mortgage products.
              </p>
              
              <div className="bg-gradient p-6 rounded-xl mb-6">
                <p className="text-sm font-semibold text-white mb-2">Current Rates:</p>
                <p className="text-3xl font-bold text-white">
                  Fixed: 4-5% (stability)
                </p>
              </div>
              
              <div className="space-y-3">
                <h4 className="font-bold text-primary mb-3">Rate Types:</h4>
                <div className="flex items-center text-gray-600">
                  <i className="fas fa-check text-secondary mr-3"></i>
                  <span>Variable: 3-4% (potential savings)</span>
                </div>
                <div className="flex items-center text-gray-600">
                  <i className="fas fa-check text-secondary mr-3"></i>
                  <span>Consider rate trends</span>
                </div>
                <div className="flex items-center text-gray-600">
                  <i className="fas fa-check text-secondary mr-3"></i>
                  <span>Assess your risk tolerance</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Calculator Section */}
      <section className="section section-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">Mortgage Payment Calculator</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto" >
              Calculate your monthly payments and see the total cost breakdown for your mortgage
            </p>
          </div>
          
          <div className="card">
            <MortgageCalculator />
          </div>
        </div>
      </section>

      {/* CMHC & Rate Information */}
      <section className="section section-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">Additional Costs & Considerations</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Important information about mortgage insurance and rate options
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
            {/* CMHC Insurance */}
            <div className="card">
              <div className="feature-icon mb-6">
                <i className="fas fa-shield-alt"></i>
              </div>
              <h3 className="text-2xl font-bold mb-4 text-primary">CMHC Insurance</h3>
              <p className="text-gray-600 mb-6 leading-relaxed">
                Required for down payments less than 20%. Protects lenders and enables lower down payments.
              </p>
              
              <div className="space-y-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-gray-700">5-9.99% down:</span>
                    <span className="font-bold text-primary">4.00% premium</span>
                  </div>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-gray-700">10-14.99% down:</span>
                    <span className="font-bold text-primary">3.10% premium</span>
                  </div>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-gray-700">15-19.99% down:</span>
                    <span className="font-bold text-primary">2.80% premium</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Rate Comparison */}
            <div className="card">
              <div className="feature-icon mb-6">
                <i className="fas fa-balance-scale"></i>
              </div>
              <h3 className="text-2xl font-bold mb-4 text-primary">Fixed vs Variable Rates</h3>
              <p className="text-gray-600 mb-6 leading-relaxed">
                Choose the rate type that matches your financial situation and risk tolerance.
              </p>
              
              <div className="space-y-6">
                <div>
                  <h4 className="font-bold text-primary mb-3">Fixed Rate Benefits:</h4>
                  <ul className="space-y-2">
                    <li className="flex items-center text-gray-600">
                      <i className="fas fa-check text-secondary mr-3"></i>
                      <span>Rate security and predictable payments</span>
                    </li>
                    <li className="flex items-center text-gray-600">
                      <i className="fas fa-check text-secondary mr-3"></i>
                      <span>Budget certainty for planning</span>
                    </li>
                  </ul>
                </div>
                
                <div>
                  <h4 className="font-bold text-primary mb-3">Variable Rate Benefits:</h4>
                  <ul className="space-y-2">
                    <li className="flex items-center text-gray-600">
                      <i className="fas fa-check text-secondary mr-3"></i>
                      <span>Potential savings when rates drop</span>
                    </li>
                    <li className="flex items-center text-gray-600">
                      <i className="fas fa-check text-secondary mr-3"></i>
                      <span>Often lower starting rates</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pre-Approval CTA */}
      <section className="section bg-gradient">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">Ready to Get Pre-Approved?</h2>
          <p className="text-xl text-gray-200 mb-10 max-w-2xl mx-auto">
            Take the next step in your home buying journey. Get pre-approved and start shopping with confidence.
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <Link href="/landing" className="btn btn-accent text-lg px-12 py-4">
              Get Your Free Guide
              <i className="fas fa-download ml-3"></i>
            </Link>
            <Link href="/incentives" className="btn btn-secondary text-lg px-12 py-4">
              Explore Incentives
              <i className="fas fa-money-bill-wave ml-3"></i>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}