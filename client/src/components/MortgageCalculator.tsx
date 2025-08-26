import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function MortgageCalculator() {
  const [loanAmount, setLoanAmount] = useState(400000);
  const [interestRate, setInterestRate] = useState(4.5);
  const [loanTerm, setLoanTerm] = useState(25);
  const [result, setResult] = useState({
    monthlyPayment: 2110,
    totalInterest: 233000,
    totalPaid: 633000,
  });

  const calculateMortgage = () => {
    if (loanAmount > 0 && interestRate > 0) {
      const monthlyRate = interestRate / 100 / 12;
      const numPayments = loanTerm * 12;
      
      const monthlyPayment = loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, numPayments)) / (Math.pow(1 + monthlyRate, numPayments) - 1);
      const totalPaid = monthlyPayment * numPayments;
      const totalInterest = totalPaid - loanAmount;
      
      setResult({
        monthlyPayment: Math.round(monthlyPayment),
        totalInterest: Math.round(totalInterest),
        totalPaid: Math.round(totalPaid),
      });
    }
  };

  return (
    <div className="bg-gradient-to-br from-trust-blue to-deep-blue rounded-2xl p-8 md:p-12 text-white">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold mb-4">Mortgage Payment Calculator</h2>
          <p className="text-blue-100" style={{ color: "#000000" }}>Calculate your monthly payments and see the impact of different rates and terms</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="space-y-6">
            <div>
              <Label htmlFor="loan-amount" className="block text-sm font-medium mb-2" style={{color: '#000000'}}>
                Loan Amount
              </Label>
              <div className="relative">
                <span className="absolute left-3 top-3 text-gray-500">$</span>
                <Input
                  id="loan-amount"
                  type="number"
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(Number(e.target.value))}
                  className="pl-8 bg-white text-gray-900 border-blue-300 focus:ring-blue-300"
                  placeholder="400,000"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="interest-rate" className="block text-sm font-medium mb-2" style={{color: '#000000'}}>
                Interest Rate (%)
              </Label>
              <Input
                id="interest-rate"
                type="number"
                step="0.1"
                value={interestRate}
                onChange={(e) => setInterestRate(Number(e.target.value))}
                className="bg-white text-gray-900 border-blue-300 focus:ring-blue-300"
                placeholder="4.5"
              />
            </div>

            <div>
              <Label htmlFor="loan-term" className="block text-sm font-medium mb-2" style={{color: '#000000'}}>
                Amortization Period (years)
              </Label>
              <Select value={loanTerm.toString()} onValueChange={(value) => setLoanTerm(Number(value))}>
                <SelectTrigger className="bg-white text-gray-900 border-blue-300">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="15">15 years</SelectItem>
                  <SelectItem value="20">20 years</SelectItem>
                  <SelectItem value="25">25 years</SelectItem>
                  <SelectItem value="30">30 years</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button
              onClick={calculateMortgage}
              className="w-full  hover:bg-green-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              Calculate Monthly Payment
            </Button>
          </div>

          <div className="bg-white bg-opacity-10 rounded-xl p-6">
            <h3 className="text-xl font-bold mb-6">Payment Breakdown</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-blue-300 border-opacity-30">
                <span style={{color: '#000000'}}>Monthly Payment:</span>
                <span className="font-bold text-2xl" style={{color: '#000000'}}>${result.monthlyPayment.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-blue-300 border-opacity-30">
                <span style={{color: '#000000'}}>Total Interest:</span>
                <span className="font-semibold" style={{color: '#000000'}}>${result.totalInterest.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span style={{color: '#000000'}}>Total Paid:</span>
                <span className="font-semibold" style={{color: '#000000'}}>${result.totalPaid.toLocaleString()}</span>
              </div>
            </div>

            <div className="mt-6 p-4 bg-white bg-opacity-10 rounded-lg">
              <p className="text-sm" style={{color: '#000000'}}>
                <i className="fas fa-info-circle mr-2"></i>
                Add ~$200-400/month for property taxes, insurance, and maintenance costs.
              </p>
            </div>
          </div>
        </div>

        {/* Additional Information */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white bg-opacity-10 rounded-xl p-6">
            <h4 className="font-bold text-lg mb-3">CMHC Insurance</h4>
            <p className="text-blue-100 text-sm mb-3" style={{color: '#000000'}}>Required for down payments less than 20%</p>
            <div className="text-sm space-y-1 text-blue-100">
              <p>• 5-9.99% down: 4.00% premium</p>
              <p>• 10-14.99% down: 3.10% premium</p>
              <p>• 15-19.99% down: 2.80% premium</p>
            </div>
          </div>
          <div className="bg-white bg-opacity-10 rounded-xl p-6">
            <h4 className="font-bold text-lg mb-3">Rate Comparison</h4>
            <p className="text-blue-100 text-sm mb-3" style={{color: '#000000'}}>Fixed vs Variable considerations</p>
            <div className="text-sm space-y-1 text-blue-100">
              <p>• Fixed: Rate security, predictable payments</p>
              <p>• Variable: Potential savings, rate risk</p>
              <p>• Consider your risk tolerance</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
