import { useState } from "react";
import { Link } from "wouter";
import SavingsCalculator from "@/components/SavingsCalculator";
import WebinarModal from "@/components/WebinarModal";

export default function Incentives() {
  const [isWebinarModalOpen, setIsWebinarModalOpen] = useState(false);

  return (
    <div>
      {/* Hero Section */}
      <section className="section bg-gradient">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl md:text-6xl font-extrabold text-white mb-6">
            Save Thousands with BC Government Incentives
          </h1>
          <p className="text-xl text-gray-200 max-w-4xl mx-auto mb-12">
            Explore programs designed specifically for first-time home buyers in
            British Columbia. These incentives can save you tens of thousands of
            dollars on your first home purchase.
          </p>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
            <div className="stat-item">
              <div
                className="stat-number text-white"
                style={{ color: "#ffffff" }}
              >
                $40,000+
              </div>
              <div
                className="stat-label text-gray-200"
                style={{ color: "#ffffff" }}
              >
                Maximum Savings Available
              </div>
            </div>
            <div className="stat-item">
              <div
                className="stat-number text-white"
                style={{ color: "#ffffff" }}
              >
                3
              </div>
              <div
                className="stat-label text-gray-200"
                style={{ color: "#ffffff" }}
              >
                Key Programs
              </div>
            </div>
            <div className="stat-item">
              <div
                className="stat-number text-white"
                style={{ color: "#ffffff" }}
              >
                85%
              </div>
              <div
                className="stat-label text-gray-200"
                style={{ color: "#ffffff" }}
              >
                Buyers Qualify
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Incentives Grid */}
      <section className="section section-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Available Programs
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Three major programs can significantly reduce your home buying
              costs
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
            {/* First Time Home Buyers' Program */}
            <div className="card group hover:scale-105 transition-transform duration-300">
              <div className="feature-icon mb-6">
                <i className="fas fa-home"></i>
              </div>
              <h3 className="text-2xl font-bold mb-4 text-primary">
                First Time Home Buyers' Program
              </h3>
              <p className="text-gray-600 mb-6 leading-relaxed">
                Exempts property transfer tax - full exemption for homes under
                $500,000, partial up to $525,000.
              </p>

              <div className="bg-gradient p-6 rounded-xl mb-6">
                <p className="text-sm font-semibold text-white mb-2">
                  Example Savings:
                </p>
                <p className="text-3xl font-bold text-white">
                  Save $8,000 on a $500,000 condo
                </p>
              </div>

              <div className="space-y-3">
                <h4 className="font-bold text-primary mb-3">
                  Eligibility Requirements:
                </h4>
                <div className="flex items-center text-gray-600">
                  <i className="fas fa-check text-secondary mr-3"></i>
                  <span>Must be Canadian citizen or PR</span>
                </div>
                <div className="flex items-center text-gray-600">
                  <i className="fas fa-check text-secondary mr-3"></i>
                  <span>BC resident for 12+ months</span>
                </div>
                <div className="flex items-center text-gray-600">
                  <i className="fas fa-check text-secondary mr-3"></i>
                  <span>First-time buyer</span>
                </div>
              </div>
            </div>

            {/* Home Buyer's Plan */}
            <div className="card group hover:scale-105 transition-transform duration-300">
              <div className="feature-icon mb-6">
                <i className="fas fa-piggy-bank"></i>
              </div>
              <h3 className="text-2xl font-bold mb-4 text-primary">
                Home Buyer's Plan
              </h3>
              <p className="text-gray-600 mb-6 leading-relaxed">
                Withdraw up to $35,000 from your RRSP tax-free to purchase your
                first home.
              </p>

              <div className="bg-gradient p-6 rounded-xl mb-6">
                <p className="text-sm font-semibold text-white mb-2">
                  Couple Benefits:
                </p>
                <p className="text-3xl font-bold text-white">
                  Up to $70,000 combined
                </p>
              </div>

              <div className="space-y-3">
                <h4 className="font-bold text-primary mb-3">Key Benefits:</h4>
                <div className="flex items-center text-gray-600">
                  <i className="fas fa-check text-secondary mr-3"></i>
                  <span>Tax-free withdrawal</span>
                </div>
                <div className="flex items-center text-gray-600">
                  <i className="fas fa-check text-secondary mr-3"></i>
                  <span>15-year repayment period</span>
                </div>
                <div className="flex items-center text-gray-600">
                  <i className="fas fa-check text-secondary mr-3"></i>
                  <span>No immediate tax implications</span>
                </div>
              </div>
            </div>

            {/* GST Rebate */}
            <div className="card group hover:scale-105 transition-transform duration-300">
              <div className="feature-icon mb-6">
                <i className="fas fa-receipt"></i>
              </div>
              <h3 className="text-2xl font-bold mb-4 text-primary">
                GST Rebate
              </h3>
              <p className="text-gray-600 mb-6 leading-relaxed">
                Get a rebate of up to 36% of GST paid on new home construction
                or substantial renovation.
              </p>

              <div className="bg-gradient p-6 rounded-xl mb-6">
                <p className="text-sm font-semibold text-white mb-2">
                  Maximum Savings:
                </p>
                <p className="text-3xl font-bold text-white">
                  Save up to $4,200
                </p>
              </div>

              <div className="space-y-3">
                <h4 className="font-bold text-primary mb-3">Applies To:</h4>
                <div className="flex items-center text-gray-600">
                  <i className="fas fa-check text-secondary mr-3"></i>
                  <span>New construction homes</span>
                </div>
                <div className="flex items-center text-gray-600">
                  <i className="fas fa-check text-secondary mr-3"></i>
                  <span>Substantial renovations</span>
                </div>
                <div className="flex items-center text-gray-600">
                  <i className="fas fa-check text-secondary mr-3"></i>
                  <span>Primary residence use</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Calculator Section */}
      <section className="section section-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Calculate Your Potential Savings
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              See how much you could save with BC government incentives based on
              your home purchase price
            </p>
          </div>

          <div className="card max-w-4xl mx-auto">
            <SavingsCalculator />
          </div>
        </div>
      </section>

      {/* Additional Resources */}
      <section className="section section-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Get Expert Guidance
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Don't navigate these programs alone. Our experts can help you
              maximize your savings.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="card text-center">
              <div className="feature-icon mb-6">
                <i className="fas fa-video"></i>
              </div>
              <h3 className="text-2xl font-bold mb-4">Free Webinar</h3>
              <p className="text-gray-600 mb-6">
                Join our expert-led webinar covering all BC government
                incentives and application processes.
              </p>
              <button
                onClick={() => setIsWebinarModalOpen(true)}
                className="btn btn-primary w-full"
              >
                Join Webinar
                <i className="fas fa-arrow-right ml-2"></i>
              </button>
            </div>

            <div className="card text-center">
              <div className="feature-icon mb-6">
                <i className="fas fa-download"></i>
              </div>
              <h3 className="text-2xl font-bold mb-4">Complete Guide</h3>
              <p className="text-gray-600 mb-6">
                Download our comprehensive guide with step-by-step instructions
                for each program.
              </p>
              <Link href="/landing" className="btn btn-accent w-full">
                Download Guide
                <i className="fas fa-download ml-2"></i>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section bg-gradient">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Ready to Save Thousands?
          </h2>
          <p className="text-xl text-gray-200 mb-10 max-w-2xl mx-auto">
            Start your home buying journey today and take advantage of all
            available BC government incentives.
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <Link
              href="/mortgage"
              className="btn btn-accent text-lg px-12 py-4"
            >
              Calculate Mortgage
              <i className="fas fa-calculator ml-3"></i>
            </Link>
            <Link
              href="/pricing"
              className="btn btn-secondary text-lg px-12 py-4"
            >
              Browse Neighborhoods
              <i className="fas fa-map-marker-alt ml-3"></i>
            </Link>
          </div>
        </div>
      </section>

      <WebinarModal
        isOpen={isWebinarModalOpen}
        onClose={() => setIsWebinarModalOpen(false)}
      />
    </div>
  );
}
