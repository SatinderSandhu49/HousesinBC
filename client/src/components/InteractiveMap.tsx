import { useState } from "react";

const locationData = {
  vancouver: {
    name: 'Vancouver',
    prices: ['Condo: $750,000', 'Townhouse: $1,200,000', 'Detached: $1,800,000'],
    condition: 'High demand market with competitive bidding. Limited inventory drives prices higher.',
    lifestyle: 'Urban lifestyle with excellent transit, dining, and cultural amenities. Perfect for professionals.'
  },
  burnaby: {
    name: 'Burnaby',
    prices: ['Condo: $650,000', 'Townhouse: $900,000', 'Detached: $1,400,000'],
    condition: 'Competitive condo market with good value. Growing development along transit lines.',
    lifestyle: 'Great transit access to Vancouver. Family-friendly with parks and shopping centers.'
  },
  richmond: {
    name: 'Richmond',
    prices: ['Condo: $580,000', 'Townhouse: $850,000', 'Detached: $1,600,000'],
    condition: 'Strong market with new construction. Airport proximity affects some areas.',
    lifestyle: 'Diverse community with excellent Asian cuisine. Close to YVR airport.'
  },
  surrey: {
    name: 'Surrey',
    prices: ['Condo: $450,000', 'Townhouse: $650,000', 'Detached: $1,000,000'],
    condition: 'High demand with rapid development. Best value in Lower Mainland.',
    lifestyle: 'Growing rapidly with new amenities. More affordable option with good schools.'
  },
  coquitlam: {
    name: 'Coquitlam',
    prices: ['Condo: $550,000', 'Townhouse: $800,000', 'Detached: $1,300,000'],
    condition: 'Steady market with family-focused developments. Good inventory levels.',
    lifestyle: 'Family-friendly community with parks and recreation. Quieter suburban feel.'
  },
  langley: {
    name: 'Langley',
    prices: ['Condo: $500,000', 'Townhouse: $750,000', 'Detached: $1,200,000'],
    condition: 'Growing market with new developments. Good value for larger homes.',
    lifestyle: 'Family-oriented with newer builds. Rural feel with urban amenities.'
  }
};

export default function InteractiveMap() {
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);

  const showLocationInfo = (location: string) => {
    setSelectedLocation(location);
  };

  const locations = [
    { id: 'vancouver', name: 'Vancouver', position: 'top-1/4 left-1/3', color: 'bg-red-500' },
    { id: 'burnaby', name: 'Burnaby', position: 'top-1/3 left-1/2', color: 'bg-blue-500' },
    { id: 'richmond', name: 'Richmond', position: 'top-1/2 left-1/4', color: 'bg-green-500' },
    { id: 'surrey', name: 'Surrey', position: 'top-2/3 left-1/3', color: 'bg-yellow-500' },
    { id: 'coquitlam', name: 'Coquitlam', position: 'top-1/2 right-1/4', color: 'bg-purple-500' },
    { id: 'langley', name: 'Langley', position: 'bottom-1/4 left-2/3', color: 'bg-orange-500' },
  ];

  return (
    <div className="bg-gray-50 rounded-2xl p-8 mb-16">
      <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Lower Mainland Housing Market</h2>
      
      {/* Map Container */}
      <div className="relative bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl h-96 mb-8 overflow-hidden">
        {/* Background info */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <i className="fas fa-map text-6xl text-trust-blue mb-4"></i>
            <p className="text-gray-600">Interactive Map</p>
            <p className="text-sm text-gray-500">Click on pins to explore neighborhoods</p>
          </div>
        </div>

        {/* Map Pins */}
        {locations.map((location) => (
          <div
            key={location.id}
            className={`absolute ${location.position} cursor-pointer transform -translate-x-1/2 -translate-y-1/2`}
            onClick={() => showLocationInfo(location.id)}
          >
            <div className={`w-8 h-8 ${location.color} rounded-full flex items-center justify-center text-white text-xs font-bold shadow-lg hover:scale-110 transition-transform`}>
              <i className="fas fa-map-marker-alt"></i>
            </div>
            <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 text-xs font-medium text-gray-700 whitespace-nowrap">
              {location.name}
            </div>
          </div>
        ))}
      </div>

      {/* Location Info Panel */}
      {selectedLocation && (
        <div className="bg-white rounded-xl p-6 shadow-lg">
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-2xl font-bold text-gray-900">
              {locationData[selectedLocation as keyof typeof locationData].name}
            </h3>
            <button
              onClick={() => setSelectedLocation(null)}
              className="text-gray-400 hover:text-gray-600"
            >
              <i className="fas fa-times"></i>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Median Prices</h4>
              <div className="space-y-1 text-sm text-gray-600">
                {locationData[selectedLocation as keyof typeof locationData].prices.map((price, index) => (
                  <p key={index}>{price}</p>
                ))}
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Market Condition</h4>
              <p className="text-sm text-gray-600">
                {locationData[selectedLocation as keyof typeof locationData].condition}
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Lifestyle</h4>
              <p className="text-sm text-gray-600">
                {locationData[selectedLocation as keyof typeof locationData].lifestyle}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
