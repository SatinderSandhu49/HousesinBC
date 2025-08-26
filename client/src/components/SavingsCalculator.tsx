import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

export default function SavingsCalculator() {
  const [homePrice, setHomePrice] = useState(500000);
  const [rrspAmount, setRrspAmount] = useState(35000);
  const [isNewHome, setIsNewHome] = useState(false);
  const [isCalculating, setIsCalculating] = useState(false);
  const [result, setResult] = useState({
    pttSavings: 8000,
    rrspSavings: 35000,
    gstSavings: 0,
    totalSavings: 43000,
  });

  const calculateSavings = async () => {
    console.log('Button clicked! Calculating savings with:', { homePrice, rrspAmount, isNewHome });
    setIsCalculating(true);
    
    // Add a small delay to show the loading state
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Calculate Property Transfer Tax savings (BC first-time buyer exemption)
    let pttSavings = 0;
    if (homePrice <= 500000) {
      // Full exemption for homes up to $500K
      pttSavings = Math.min(homePrice * 0.01 + (Math.max(0, homePrice - 200000)) * 0.01, 8000);
    } else if (homePrice <= 525000) {
      // Partial exemption for homes $500K-$525K
      const baseExemption = 8000;
      const reduction = (homePrice - 500000) * 0.32;
      pttSavings = Math.max(0, baseExemption - reduction);
    }
    
    // RRSP Home Buyer's Plan (can withdraw up to $35K tax-free)
    const rrspSavings = Math.min(rrspAmount, 35000);
    
    // GST Rebate for new homes
    let gstSavings = 0;
    if (isNewHome) {
      if (homePrice <= 350000) {
        gstSavings = Math.min(homePrice * 0.05 * 0.36, 6300);
      } else if (homePrice <= 450000) {
        const baseRebate = 6300;
        const reduction = (homePrice - 350000) * 0.063;
        gstSavings = Math.max(0, baseRebate - reduction);
      }
    }
    
    const totalSavings = pttSavings + rrspSavings + gstSavings;
    
    const newResult = {
      pttSavings: Math.round(pttSavings),
      rrspSavings: Math.round(rrspSavings),
      gstSavings: Math.round(gstSavings),
      totalSavings: Math.round(totalSavings),
    };
    
    console.log('Calculated result:', newResult);
    setResult(newResult);
    setIsCalculating(false);
  };

  return (
    <div className="bg-gray-50 rounded-2xl p-8 md:p-12">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Calculate Your Potential Savings</h2>
          <p className="text-gray-600">See how much you could save with BC government incentives</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          <div className="space-y-6">
            <div>
              <Label htmlFor="home-price" className="block text-sm font-medium text-gray-700 mb-2">
                Home Purchase Price
              </Label>
              <div className="relative">
                <span className="absolute left-3 top-3 text-gray-500">$</span>
                <Input
                  id="home-price"
                  type="number"
                  value={homePrice}
                  onChange={(e) => setHomePrice(Number(e.target.value))}
                  className="pl-8"
                  placeholder="500,000"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="rrsp-amount" className="block text-sm font-medium text-gray-700 mb-2">
                RRSP Available
              </Label>
              <div className="relative">
                <span className="absolute left-3 top-3 text-gray-500">$</span>
                <Input
                  id="rrsp-amount"
                  type="number"
                  value={rrspAmount}
                  onChange={(e) => setRrspAmount(Number(e.target.value))}
                  className="pl-8"
                  placeholder="35,000"
                />
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <Checkbox
                id="is-new-home"
                checked={isNewHome}
                onCheckedChange={(checked) => setIsNewHome(checked as boolean)}
              />
              <Label htmlFor="is-new-home" className="text-sm text-gray-700">
                This is a new construction home
              </Label>
            </div>

            <Button
              onClick={calculateSavings}
              disabled={isCalculating}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              {isCalculating ? (
                <>
                  <i className="fas fa-spinner fa-spin mr-2"></i>
                  Calculating...
                </>
              ) : (
                <>
                  <i className="fas fa-calculator mr-2"></i>
                  Calculate My Savings
                </>
              )}
            </Button>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-lg">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Your Potential Savings</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-gray-200">
                <span className="text-gray-600">Property Transfer Tax Exemption:</span>
                <span className="font-semibold text-success-green">${result.pttSavings.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-200">
                <span className="text-gray-600">RRSP Home Buyer's Plan:</span>
                <span className="font-semibold text-success-green">${result.rrspSavings.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-200">
                <span className="text-gray-600">GST Rebate:</span>
                <span className="font-semibold text-success-green">${result.gstSavings.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center py-3 bg-success-green bg-opacity-10 rounded-lg px-4">
                <span className="font-bold text-gray-900">Total Potential Savings:</span>
                <span className="font-bold text-2xl text-success-green">${result.totalSavings.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
