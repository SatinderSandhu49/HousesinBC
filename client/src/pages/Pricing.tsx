import React, { useState, useEffect, useMemo, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface NeighborhoodData {
  id: string;
  name: string;
  city: string;
  avgPrice: number;
  priceRange: {
    min: number;
    max: number;
  };
  medianAge: number;
  crimeRate: number;
  schoolRating: number;
  walkScore: number;
  transitScore: number;
  coordinates: {
    lat: number;
    lng: number;
  };
  amenities: string[];
  recentSales: number;
  priceGrowth: number;
}

interface PropertyData {
  id: string;
  zpid?: string;
  address: string;
  city: string;
  state: string;
  zipcode: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  lotSize?: number;
  yearBuilt?: number;
  propertyType: string;
  listingType: string;
  daysOnMarket?: number;
  pricePerSqft: number;
  coordinates: {
    lat: number;
    lng: number;
  };
  images?: string[];
  description?: string;
  features?: string[];
  walkScore?: number;
  transitScore?: number;
  schoolRating?: number;
  zestimate?: number;
  rentEstimate?: number;
  taxHistory?: Array<{
    year: number;
    amount: number;
  }>;
  priceHistory?: Array<{
    date: string;
    price: number;
    event: string;
  }>;
  neighborhood?: string;
  mlsNumber?: string;
  listingAgent?: {
    name: string;
    phone: string;
    email?: string;
  };
}

const bcNeighborhoods = [
  {
    id: "vancouver-downtown",
    name: "Downtown Vancouver",
    city: "Vancouver",
    avgPrice: 850000,
    priceRange: { min: 600000, max: 1200000 },
    medianAge: 35,
    crimeRate: 2.1,
    schoolRating: 8,
    walkScore: 95,
    transitScore: 90,
    coordinates: { lat: 49.2827, lng: -123.1207 },
    amenities: ["Shopping", "Restaurants", "Entertainment", "Transit"],
    recentSales: 156,
    priceGrowth: 3.2
  },
  {
    id: "vancouver-kitsilano",
    name: "Kitsilano",
    city: "Vancouver",
    avgPrice: 1200000,
    priceRange: { min: 900000, max: 1800000 },
    medianAge: 38,
    crimeRate: 1.2,
    schoolRating: 9,
    walkScore: 85,
    transitScore: 75,
    coordinates: { lat: 49.2676, lng: -123.1574 },
    amenities: ["Beach", "Parks", "Shopping", "Yoga Studios"],
    recentSales: 89,
    priceGrowth: 4.1
  },
  {
    id: "vancouver-west-end",
    name: "West End",
    city: "Vancouver",
    avgPrice: 780000,
    priceRange: { min: 550000, max: 1100000 },
    medianAge: 42,
    crimeRate: 1.8,
    schoolRating: 7,
    walkScore: 92,
    transitScore: 88,
    coordinates: { lat: 49.2897, lng: -123.1351 },
    amenities: ["English Bay", "Parks", "Restaurants", "Dense Living"],
    recentSales: 134,
    priceGrowth: 2.8
  },
  {
    id: "burnaby-metrotown",
    name: "Metrotown",
    city: "Burnaby",
    avgPrice: 650000,
    priceRange: { min: 450000, max: 900000 },
    medianAge: 34,
    crimeRate: 1.5,
    schoolRating: 8,
    walkScore: 80,
    transitScore: 95,
    coordinates: { lat: 49.2254, lng: -123.0103 },
    amenities: ["Shopping Mall", "Transit Hub", "Diverse Food", "High-rises"],
    recentSales: 201,
    priceGrowth: 5.2
  },
  {
    id: "richmond-city-centre",
    name: "Richmond City Centre",
    city: "Richmond",
    avgPrice: 720000,
    priceRange: { min: 500000, max: 1000000 },
    medianAge: 40,
    crimeRate: 0.9,
    schoolRating: 9,
    walkScore: 75,
    transitScore: 85,
    coordinates: { lat: 49.1967, lng: -123.1364 },
    amenities: ["YVR Airport", "Shopping", "Asian Cuisine", "New Developments"],
    recentSales: 167,
    priceGrowth: 3.8
  },
  {
    id: "north-vancouver-lonsdale",
    name: "Lower Lonsdale",
    city: "North Vancouver",
    avgPrice: 950000,
    priceRange: { min: 700000, max: 1400000 },
    medianAge: 39,
    crimeRate: 0.8,
    schoolRating: 9,
    walkScore: 70,
    transitScore: 65,
    coordinates: { lat: 49.3163, lng: -123.0778 },
    amenities: ["Waterfront", "Mountains", "SeaBus", "Outdoor Recreation"],
    recentSales: 78,
    priceGrowth: 4.5
  }
];

export default function Pricing() {
  const [selectedNeighborhood, setSelectedNeighborhood] = useState<NeighborhoodData | null>(null);
  const [filterBy, setFilterBy] = useState<"price" | "safety" | "schools" | "transit">("price");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [selectedCity, setSelectedCity] = useState("Vancouver");
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const [useRealData, setUseRealData] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [detailNeighborhood, setDetailNeighborhood] = useState<NeighborhoodData | null>(null);

  // Auto-enable real data when city changes to get authentic neighborhood data
  useEffect(() => {
    // Reset selected neighborhood when city changes
    setSelectedNeighborhood(null);
  }, [selectedCity]);

  // Fetch real neighborhood data from API with detailed logging
  const { data: realNeighborhoods, isLoading, error, refetch } = useQuery({
    queryKey: ['/api/neighborhoods', selectedCity],
    queryFn: async () => {
      console.log(`🔄 Fetching data for: ${selectedCity}`);
      const response = await fetch(`/api/neighborhoods/${encodeURIComponent(selectedCity)}`);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      const data = await response.json();
      console.log(`✅ API Response for ${selectedCity}:`, data?.length || 0, 'neighborhoods');
      return data;
    },
    enabled: true, // Always enabled, no fallback to sample data
    retry: 1,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Function to handle city change and data loading
  const handleCityChange = (city: string) => {
    setSelectedCity(city);
    setSelectedNeighborhood(null);
    
    // For non-Vancouver cities, automatically fetch live data
    if (city !== "Vancouver") {
      setUseRealData(true);
    }
  };

  // Property search functionality
  const [searchParams, setSearchParams] = useState({
    location: "",
    minPrice: "",
    maxPrice: ""
  });
  const [selectedProperty, setSelectedProperty] = useState<PropertyData | null>(null);
  const [showPropertyModal, setShowPropertyModal] = useState(false);
  const [detailedProperty, setDetailedProperty] = useState<PropertyData | null>(null);
  const [loadingPropertyDetails, setLoadingPropertyDetails] = useState(false);

  const [executeSearch, setExecuteSearch] = useState(false);
  const [searchTrigger, setSearchTrigger] = useState('');

  const { data: searchResults, isLoading: searchLoading, error: searchError } = useQuery({
    queryKey: ['/api/properties/search', searchTrigger],
    queryFn: async () => {
      const response = await fetch(`/api/properties/search?location=${encodeURIComponent(searchParams.location)}&minPrice=${searchParams.minPrice}&maxPrice=${searchParams.maxPrice}`);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      return response.json();
    },
    enabled: executeSearch && searchParams.location.length > 2,
    retry: 1,
  });

  const handlePropertySearch = () => {
    if (!searchParams.location.trim()) return;
    setExecuteSearch(true);
    setSearchTrigger(`${searchParams.location}-${searchParams.minPrice}-${searchParams.maxPrice}-${Date.now()}`);
  };

  // Initialize Leaflet map
  useEffect(() => {
    if (mapRef.current && !mapInstanceRef.current) {
      // Create map centered on BC with broader view
      const map = L.map(mapRef.current).setView([53.7267, -127.6476], 6);
      
      // Add OpenStreetMap tile layer (free, no API key required)
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
      }).addTo(map);

      // Comprehensive BC property markets with representative pricing
      const bcPropertyMarkets = [
        // Lower Mainland
        { name: 'Vancouver Downtown', lat: 49.2827, lng: -123.1207, price: '$850K', region: 'Metro Vancouver' },
        { name: 'Vancouver Kitsilano', lat: 49.2676, lng: -123.1574, price: '$1.2M', region: 'Metro Vancouver' },
        { name: 'Vancouver West End', lat: 49.2900, lng: -123.1400, price: '$780K', region: 'Metro Vancouver' },
        { name: 'Burnaby', lat: 49.2488, lng: -122.9805, price: '$650K', region: 'Metro Vancouver' },
        { name: 'Richmond', lat: 49.1967, lng: -123.1364, price: '$720K', region: 'Metro Vancouver' },
        { name: 'North Vancouver', lat: 49.3163, lng: -123.0778, price: '$950K', region: 'Metro Vancouver' },
        { name: 'West Vancouver', lat: 49.3289, lng: -123.1529, price: '$2.1M', region: 'Metro Vancouver' },
        { name: 'Surrey', lat: 49.1913, lng: -122.8490, price: '$580K', region: 'Metro Vancouver' },
        { name: 'Coquitlam', lat: 49.2838, lng: -122.7932, price: '$690K', region: 'Metro Vancouver' },
        { name: 'Langley', lat: 49.1042, lng: -122.6604, price: '$620K', region: 'Metro Vancouver' },
        { name: 'Delta', lat: 49.0847, lng: -123.0586, price: '$750K', region: 'Metro Vancouver' },
        { name: 'New Westminster', lat: 49.2057, lng: -122.9110, price: '$680K', region: 'Metro Vancouver' },
        
        // Fraser Valley
        { name: 'Abbotsford', lat: 49.0504, lng: -122.3045, price: '$520K', region: 'Fraser Valley' },
        { name: 'Chilliwack', lat: 49.1579, lng: -121.9514, price: '$480K', region: 'Fraser Valley' },
        { name: 'Mission', lat: 49.1328, lng: -122.3117, price: '$550K', region: 'Fraser Valley' },
        { name: 'Maple Ridge', lat: 49.2136, lng: -122.6016, price: '$620K', region: 'Fraser Valley' },
        
        // Vancouver Island
        { name: 'Victoria', lat: 48.4284, lng: -123.3656, price: '$780K', region: 'Vancouver Island' },
        { name: 'Saanich', lat: 48.4918, lng: -123.3666, price: '$720K', region: 'Vancouver Island' },
        { name: 'Nanaimo', lat: 49.1659, lng: -123.9401, price: '$520K', region: 'Vancouver Island' },
        { name: 'Duncan', lat: 48.7787, lng: -123.7073, price: '$480K', region: 'Vancouver Island' },
        { name: 'Campbell River', lat: 50.0163, lng: -125.2444, price: '$420K', region: 'Vancouver Island' },
        { name: 'Courtenay', lat: 49.6872, lng: -124.9936, price: '$450K', region: 'Vancouver Island' },
        
        // Interior BC
        { name: 'Kelowna', lat: 49.8880, lng: -119.4960, price: '$650K', region: 'Okanagan' },
        { name: 'Vernon', lat: 50.2671, lng: -119.2720, price: '$520K', region: 'Okanagan' },
        { name: 'Penticton', lat: 49.4991, lng: -119.5937, price: '$580K', region: 'Okanagan' },
        { name: 'Kamloops', lat: 50.6745, lng: -120.3273, price: '$450K', region: 'Thompson-Nicola' },
        { name: 'Prince George', lat: 53.9171, lng: -122.7497, price: '$320K', region: 'Northern BC' },
        { name: 'Williams Lake', lat: 52.1417, lng: -122.1419, price: '$280K', region: 'Cariboo' },
        
        // Kootenays
        { name: 'Nelson', lat: 49.4928, lng: -117.2948, price: '$420K', region: 'Kootenays' },
        { name: 'Cranbrook', lat: 49.5120, lng: -115.7693, price: '$360K', region: 'Kootenays' },
        { name: 'Trail', lat: 49.0955, lng: -117.7132, price: '$340K', region: 'Kootenays' },
        
        // Northern BC
        { name: 'Fort St. John', lat: 56.2498, lng: -120.8531, price: '$380K', region: 'Northern BC' },
        { name: 'Dawson Creek', lat: 55.7596, lng: -120.2377, price: '$260K', region: 'Northern BC' },
        { name: 'Terrace', lat: 54.5162, lng: -128.6032, price: '$290K', region: 'Northern BC' },
        
        // Sunshine Coast & Sea-to-Sky
        { name: 'Whistler', lat: 50.1163, lng: -122.9574, price: '$1.8M', region: 'Sea-to-Sky' },
        { name: 'Squamish', lat: 49.7016, lng: -123.1558, price: '$720K', region: 'Sea-to-Sky' },
        { name: 'Sechelt', lat: 49.4743, lng: -123.7534, price: '$650K', region: 'Sunshine Coast' },
        { name: 'Powell River', lat: 49.8350, lng: -124.5244, price: '$420K', region: 'Sunshine Coast' }
      ];

      // Create custom markers with color coding by price range
      const getMarkerColor = (priceStr: string) => {
        // Extract number and unit (K or M)
        const match = priceStr.match(/\$?([0-9.]+)([KM]?)/);
        if (!match) return '#16a34a'; // Default green
        
        const number = parseFloat(match[1]);
        const unit = match[2];
        
        let priceInThousands;
        if (unit === 'M') {
          priceInThousands = number * 1000; // Convert millions to thousands
        } else if (unit === 'K') {
          priceInThousands = number; // Already in thousands
        } else {
          priceInThousands = number / 1000; // Convert raw number to thousands
        }
        
        if (priceInThousands >= 1000) return '#dc2626'; // Red for $1M+
        if (priceInThousands >= 600) return '#ea580c'; // Orange for $600K-$1M
        if (priceInThousands >= 400) return '#ca8a04'; // Yellow for $400K-$600K
        return '#16a34a'; // Green for under $400K
      };

      bcPropertyMarkets.forEach(market => {
        const color = getMarkerColor(market.price);
        
        // Create custom marker with color
        const customIcon = L.divIcon({
          className: 'custom-marker',
          html: `<div style="background-color: ${color}; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 6px rgba(0,0,0,0.3);"></div>`,
          iconSize: [20, 20],
          iconAnchor: [10, 10]
        });

        const marker = L.marker([market.lat, market.lng], { icon: customIcon }).addTo(map);
        marker.bindPopup(`
          <div class="p-3 min-w-[200px]">
            <h3 class="font-bold text-lg text-gray-800 mb-1">${market.name}</h3>
            <p class="text-sm text-gray-600 mb-2">${market.region}</p>
            <div class="flex items-center justify-between mb-3">
              <span class="text-xs text-gray-500">Average Price:</span>
              <span class="text-lg font-bold" style="color: ${color}">${market.price}</span>
            </div>
            <button onclick="window.location.href='/pricing'" class="w-full px-3 py-2 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition-colors">
              View Market Details
            </button>
          </div>
        `);
      });

      // Add legend
      const legend = L.control({ position: 'bottomright' });
      legend.onAdd = function() {
        const div = L.DomUtil.create('div', 'legend');
        div.innerHTML = `
          <div style="background: white; padding: 10px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); font-size: 12px;">
            <h4 style="margin: 0 0 8px 0; font-weight: bold;">Price Ranges</h4>
            <div style="margin: 4px 0;"><span style="display: inline-block; width: 12px; height: 12px; background: #dc2626; border-radius: 50%; margin-right: 6px;"></span>$1M+</div>
            <div style="margin: 4px 0;"><span style="display: inline-block; width: 12px; height: 12px; background: #ea580c; border-radius: 50%; margin-right: 6px;"></span>$600K-$1M</div>
            <div style="margin: 4px 0;"><span style="display: inline-block; width: 12px; height: 12px; background: #ca8a04; border-radius: 50%; margin-right: 6px;"></span>$400K-$600K</div>
            <div style="margin: 4px 0;"><span style="display: inline-block; width: 12px; height: 12px; background: #16a34a; border-radius: 50%; margin-right: 6px;"></span>Under $400K</div>
          </div>
        `;
        return div;
      };
      legend.addTo(map);

      mapInstanceRef.current = map;
    }

    // Cleanup function
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);;

  const openPropertyModal = async (property: PropertyData) => {
    setSelectedProperty(property);
    setShowPropertyModal(true);
    setLoadingPropertyDetails(true);
    
    try {
      // Fetch detailed property information using zpid if available
      const detailsUrl = property.zpid 
        ? `/api/properties/details-by-id/${property.zpid}`
        : `/api/properties/details/${encodeURIComponent(property.address)}`;
        
      const response = await fetch(detailsUrl);
      if (response.ok) {
        const detailedData = await response.json();
        setDetailedProperty(detailedData);
      } else {
        // Use the basic property data if detailed fetch fails
        setDetailedProperty(property);
      }
    } catch (error) {
      console.error('Error fetching property details:', error);
      setDetailedProperty(property);
    } finally {
      setLoadingPropertyDetails(false);
    }
  };

  // Generate city-specific sample data when not using real data
  const getCityNeighborhoods = (city: string): NeighborhoodData[] => {
    const baseNeighborhoods = {
      "Vancouver": bcNeighborhoods,
      "Surrey": [
        {
          id: "city-centre",
          name: "City Centre",
          city: "Surrey",
          avgPrice: 580000,
          priceRange: { min: 450000, max: 720000 },
          medianAge: 32,
          crimeRate: 1.8,
          schoolRating: 7,
          walkScore: 75,
          transitScore: 80,
          coordinates: { lat: 49.1897, lng: -122.8489 },
          amenities: ["SkyTrain", "Shopping", "Universities"],
          recentSales: 145,
          priceGrowth: 3.2
        },
        {
          id: "fleetwood",
          name: "Fleetwood",
          city: "Surrey",
          avgPrice: 520000,
          priceRange: { min: 420000, max: 650000 },
          medianAge: 35,
          crimeRate: 1.5,
          schoolRating: 8,
          walkScore: 65,
          transitScore: 70,
          coordinates: { lat: 49.1635, lng: -122.8006 },
          amenities: ["Parks", "Schools", "Shopping"],
          recentSales: 89,
          priceGrowth: 4.1
        },
        {
          id: "guildford",
          name: "Guildford",
          city: "Surrey",
          avgPrice: 495000,
          priceRange: { min: 380000, max: 620000 },
          medianAge: 38,
          crimeRate: 1.6,
          schoolRating: 7,
          walkScore: 70,
          transitScore: 75,
          coordinates: { lat: 49.1839, lng: -122.8017 },
          amenities: ["Mall", "Recreation", "Transit"],
          recentSales: 112,
          priceGrowth: 3.8
        }
      ],
      "Burnaby": [
        {
          id: "metrotown",
          name: "Metrotown",
          city: "Burnaby",
          avgPrice: 650000,
          priceRange: { min: 520000, max: 800000 },
          medianAge: 30,
          crimeRate: 1.2,
          schoolRating: 8,
          walkScore: 90,
          transitScore: 95,
          coordinates: { lat: 49.2268, lng: -123.0128 },
          amenities: ["Shopping Mall", "Transit Hub", "Diverse Food"],
          recentSales: 201,
          priceGrowth: 5.2
        },
        {
          id: "brentwood",
          name: "Brentwood",
          city: "Burnaby",
          avgPrice: 780000,
          priceRange: { min: 620000, max: 950000 },
          medianAge: 35,
          crimeRate: 0.8,
          schoolRating: 9,
          walkScore: 85,
          transitScore: 90,
          coordinates: { lat: 49.2661, lng: -123.0017 },
          amenities: ["SkyTrain", "Shopping", "Parks"],
          recentSales: 156,
          priceGrowth: 6.1
        }
      ],
      "Richmond": [
        {
          id: "richmond-centre",
          name: "Richmond City Centre",
          city: "Richmond",
          avgPrice: 720000,
          priceRange: { min: 580000, max: 880000 },
          medianAge: 33,
          crimeRate: 0.9,
          schoolRating: 9,
          walkScore: 88,
          transitScore: 85,
          coordinates: { lat: 49.1666, lng: -123.1336 },
          amenities: ["YVR Airport", "Shopping", "Asian Cuisine"],
          recentSales: 167,
          priceGrowth: 3.8
        },
        {
          id: "steveston",
          name: "Steveston",
          city: "Richmond",
          avgPrice: 850000,
          priceRange: { min: 680000, max: 1020000 },
          medianAge: 42,
          crimeRate: 0.6,
          schoolRating: 8,
          walkScore: 70,
          transitScore: 60,
          coordinates: { lat: 49.1248, lng: -123.1979 },
          amenities: ["Historic Village", "Waterfront", "Restaurants"],
          recentSales: 89,
          priceGrowth: 4.5
        }
      ]
    };
    
    return baseNeighborhoods[city as keyof typeof baseNeighborhoods] || [
      {
        id: "sample-area",
        name: `${city} Centre`,
        city: city,
        avgPrice: 600000,
        priceRange: { min: 480000, max: 720000 },
        medianAge: 35,
        crimeRate: 1.2,
        schoolRating: 7,
        walkScore: 70,
        transitScore: 65,
        coordinates: { lat: 49.2, lng: -123.1 },
        amenities: ["Shopping", "Parks", "Transit"],
        recentSales: 85,
        priceGrowth: 3.5
      }
    ];
  };

  // Always use live data - no sample data fallback
  const shouldUseRealData = true;
  
  const neighborhoods = useMemo(() => {
    if (isLoading) {
      console.log(`⏳ Loading data for ${selectedCity}...`);
      return [];
    }
    
    if (error) {
      console.error(`❌ Error loading ${selectedCity} data:`, error);
      return [];
    }
    
    if (realNeighborhoods && Array.isArray(realNeighborhoods) && realNeighborhoods.length > 0) {
      console.log(`✅ Using live data for ${selectedCity}: ${realNeighborhoods.length} neighborhoods`);
      return realNeighborhoods as NeighborhoodData[];
    }
    
    console.log(`📭 No data available for ${selectedCity}`);
    return [];
  }, [realNeighborhoods, selectedCity, isLoading, error]);

  // Function to open detailed neighborhood modal
  const openDetailModal = (neighborhood: NeighborhoodData) => {
    setDetailNeighborhood(neighborhood);
    setShowDetailModal(true);
  };

  // Download guide functionality
  const downloadGuide = () => {
    const guideContent = `
BC First-Time Home Buyer's Guide

Table of Contents:
1. Getting Started - Understanding the BC Market
2. Government Incentives and Programs
3. Mortgage Pre-Approval Process
4. Neighborhood Selection Guide
5. Property Search Strategies
6. Making an Offer
7. Home Inspection Checklist
8. Legal Requirements in BC
9. Moving Day Preparation
10. Post-Purchase Next Steps

Chapter 1: Getting Started - Understanding the BC Market

British Columbia's real estate market offers diverse opportunities for first-time home buyers. From urban condos in Vancouver to family homes in Surrey, understanding regional differences is crucial for making informed decisions.

Key Market Insights:
- Average home prices vary significantly by region
- Government incentives can save you $40,000+ on your first purchase
- Pre-approval is essential in competitive markets
- Location factors impact long-term value and lifestyle

Chapter 2: Government Incentives and Programs

First-Time Home Buyer Incentive:
- Shared equity mortgage with government
- Reduces monthly payments by up to $286/month
- Available for homes up to $789,000

Property Transfer Tax Exemption:
- Save up to $8,000 on your first home
- Partial exemption for homes up to $750,000
- Full exemption for homes up to $500,000

BC Home Owner Mortgage and Equity (HOME) Partnership:
- Up to $37,500 loan toward down payment
- Interest-free for 5 years
- Available province-wide

Chapter 3: Mortgage Pre-Approval Process

Steps to Get Pre-Approved:
1. Gather financial documents (T4s, pay stubs, bank statements)
2. Check your credit score (aim for 650+ for best rates)
3. Calculate your debt-to-income ratio
4. Shop around with multiple lenders
5. Get pre-approval letter before house hunting

Current Interest Rates (as of 2024):
- Fixed 5-year: 5.89% - 6.49%
- Variable rates: 6.95% - 7.45%
- First-time buyer programs may offer rate discounts

Chapter 4: Neighborhood Selection Guide

Factors to Consider:
- Commute time to work
- School ratings if you have children
- Public transit accessibility
- Future development plans
- Crime statistics
- Local amenities and services

Top BC Regions for First-Time Buyers:
- Surrey: Growing city with new transit, avg. $580K
- Burnaby: Close to Vancouver, excellent transit, avg. $650K
- Langley: Family-friendly with good schools, avg. $620K
- Victoria: Island lifestyle with steady market, avg. $780K

This comprehensive guide contains detailed information about buying your first home in British Columbia, including step-by-step processes, current market data, and expert tips for success.

For the complete guide with interactive tools and up-to-date market data, visit our website at bcfirsttimehomeguide.com
    `;

    const blob = new Blob([guideContent], { type: 'text/plain;charset=utf-8' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'BC-First-Time-Home-Buyer-Guide.txt');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };
  
  const sortedNeighborhoods = [...neighborhoods].sort((a, b) => {
    let aVal, bVal;
    switch (filterBy) {
      case "price":
        aVal = a.avgPrice;
        bVal = b.avgPrice;
        break;
      case "safety":
        aVal = a.crimeRate;
        bVal = b.crimeRate;
        // For safety, lower crime rate is better, so reverse
        return sortOrder === "asc" ? aVal - bVal : bVal - aVal;
      case "schools":
        aVal = a.schoolRating;
        bVal = b.schoolRating;
        break;
      case "transit":
        aVal = a.transitScore;
        bVal = b.transitScore;
        break;
      default:
        aVal = a.avgPrice;
        bVal = b.avgPrice;
    }
    return sortOrder === "asc" ? aVal - bVal : bVal - aVal;
  });

  const getRatingColor = (rating: number, max: number = 10) => {
    const percentage = rating / max;
    if (percentage >= 0.8) return "text-green-600";
    if (percentage >= 0.6) return "text-yellow-600";
    return "text-red-600";
  };

  const getSafetyRating = (crimeRate: number) => {
    if (crimeRate <= 1.0) return { rating: "Excellent", color: "text-green-600" };
    if (crimeRate <= 1.5) return { rating: "Very Good", color: "text-green-500" };
    if (crimeRate <= 2.0) return { rating: "Good", color: "text-yellow-600" };
    return { rating: "Fair", color: "text-orange-600" };
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="section bg-gradient">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl md:text-6xl font-extrabold text-white mb-6">
            BC Neighborhood Guide & Pricing
          </h1>
          <p className="text-xl text-gray-200 max-w-4xl mx-auto mb-12">
            Explore comprehensive neighborhood data including home prices, safety ratings, school quality, 
            and transit accessibility across Greater Vancouver.
          </p>
          
      
        </div>
      </section>

      {/* Interactive Neighborhood Explorer */}
      <section className="section section-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">Interactive Neighborhood Explorer</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
              Click on any neighborhood below to explore detailed pricing, safety, and lifestyle data
            </p>
            
            {/* Filter Controls */}
            <div className="flex flex-wrap justify-center gap-4 mb-8">
              <div className="flex items-center gap-2">
                <label className="form-label text-sm">City:</label>
                <select 
                  value={selectedCity} 
                  onChange={(e) => handleCityChange(e.target.value)}
                  className="form-input py-2 px-3 text-sm"
                >
                  <option value="Vancouver">Vancouver</option>
                  <option value="Burnaby">Burnaby</option>
                  <option value="Richmond">Richmond</option>
                  <option value="Surrey">Surrey</option>
                  <option value="North Vancouver">North Vancouver</option>
                  <option value="West Vancouver">West Vancouver</option>
                  <option value="Coquitlam">Coquitlam</option>
                  <option value="Port Coquitlam">Port Coquitlam</option>
                  <option value="New Westminster">New Westminster</option>
                  <option value="Delta">Delta</option>
                  <option value="Langley">Langley</option>
                  <option value="White Rock">White Rock</option>
                  <option value="Maple Ridge">Maple Ridge</option>
                  <option value="Pitt Meadows">Pitt Meadows</option>
                  <option value="Port Moody">Port Moody</option>
                  <option value="Tsawwassen">Tsawwassen</option>
                  <option value="Ladner">Ladner</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <label className="form-label text-sm">Sort by:</label>
                <select 
                  value={filterBy} 
                  onChange={(e) => setFilterBy(e.target.value as any)}
                  className="form-input py-2 px-3 text-sm"
                >
                  <option value="price">Price</option>
                  <option value="safety">Safety</option>
                  <option value="schools">School Rating</option>
                  <option value="transit">Transit Score</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <label className="form-label text-sm">Order:</label>
                <select 
                  value={sortOrder} 
                  onChange={(e) => setSortOrder(e.target.value as any)}
                  className="form-input py-2 px-3 text-sm"
                >
                  <option value="asc">Low to High</option>
                  <option value="desc">High to Low</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <label className="form-label text-sm">Data Source:</label>
                <div className="flex items-center gap-2 px-4 py-2 bg-green-100 border border-green-300 rounded-lg">
                  <i className="fas fa-check-circle text-green-600"></i>
                  <span className="text-sm font-medium text-green-800">Live MLS Data</span>
                </div>
              </div>
            </div>
            
            {isLoading && (
              <div className="text-center py-8">
                <div className="inline-flex items-center gap-2 text-primary">
                  <i className="fas fa-spinner fa-spin"></i>
                  <span>Loading {selectedCity} neighborhood data...</span>
                </div>
              </div>
            )}
            
            {neighborhoods.length === 0 && !isLoading && (
              <div className="text-center py-8">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 max-w-md mx-auto">
                  <i className="fas fa-info-circle text-blue-600 mr-2"></i>
                  <span className="text-blue-800">Loading {selectedCity} property data from MLS...</span>
                </div>
              </div>
            )}
          </div>

          {/* Neighborhood Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {sortedNeighborhoods.map((neighborhood) => (
              <div
                key={neighborhood.id}
                onClick={() => openDetailModal(neighborhood)}
                className="card cursor-pointer transition-all duration-300 hover:scale-102 hover:shadow-lg"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-primary">{neighborhood.name}</h3>
                    <p className="text-gray-600">{neighborhood.city}</p>
                    {(neighborhood as any).district && (
                      <p className="text-sm text-gray-500">{(neighborhood as any).district} District</p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-primary">
                      ${(neighborhood.avgPrice / 1000).toFixed(0)}K
                    </p>
                    <p className="text-sm text-gray-500">avg price</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="text-center">
                    <p className={`text-lg font-bold ${getRatingColor(neighborhood.schoolRating)}`}>
                      {neighborhood.schoolRating}/10
                    </p>
                    <p className="text-xs text-gray-500">Schools</p>
                  </div>
                  <div className="text-center">
                    <p className={`text-lg font-bold ${getSafetyRating(neighborhood.crimeRate).color}`}>
                      {getSafetyRating(neighborhood.crimeRate).rating}
                    </p>
                    <p className="text-xs text-gray-500">Safety</p>
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-1 mb-4">
                  {neighborhood.amenities.slice(0, 3).map((amenity: string, index: number) => (
                    <span key={index} className="px-2 py-1 bg-gray-100 text-xs rounded-full text-gray-600">
                      {amenity}
                    </span>
                  ))}
                  {neighborhood.amenities.length > 3 && (
                    <span className="px-2 py-1 bg-gray-100 text-xs rounded-full text-gray-600">
                      +{neighborhood.amenities.length - 3}
                    </span>
                  )}
                </div>
                
                <div className="flex justify-end text-sm text-gray-600">
                  <span className="text-green-600">+{neighborhood.priceGrowth.toFixed(1)}% growth</span>
                </div>
                
                {/* Real Data Indicator */}
                {(neighborhood as any).isRealData && (neighborhood as any).propertyCount > 0 && (
                  <div className="mt-3 pt-3 border-t">
                    <div className="flex items-center gap-2 px-3 py-2 bg-green-50 border border-green-200 rounded-lg">
                      <i className="fas fa-check-circle text-green-600 text-sm"></i>
                      <span className="text-sm font-medium text-green-800">Live MLS Data</span>
                      <span className="text-sm text-green-600">({(neighborhood as any).propertyCount} properties)</span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Detailed Neighborhood View */}
      {selectedNeighborhood && (
        <section className="section section-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="card">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h3 className="text-3xl font-bold text-primary mb-2">{selectedNeighborhood.name}</h3>
                  <p className="text-xl text-gray-600">{selectedNeighborhood.city}</p>
                </div>
                <button
                  onClick={() => setSelectedNeighborhood(null)}
                  className="text-gray-400 hover:text-gray-600 text-xl"
                >
                  <i className="fas fa-times"></i>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Pricing Information */}
                <div>
                  <h4 className="text-2xl font-bold mb-4">Pricing Overview</h4>
                  <div className="bg-gradient p-6 rounded-xl mb-6">
                    <div className="text-center text-white">
                      <p className="text-sm font-semibold mb-2">Average Home Price</p>
                      <p className="text-4xl font-bold">${selectedNeighborhood.avgPrice.toLocaleString()}</p>
                      <p className="text-sm mt-2">
                        Range: ${selectedNeighborhood.priceRange.min.toLocaleString()} - ${selectedNeighborhood.priceRange.max.toLocaleString()}
                      </p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-50 p-4 rounded-lg text-center">
                      <p className="text-2xl font-bold text-primary">{selectedNeighborhood.recentSales}</p>
                      <p className="text-sm text-gray-600">Recent Sales</p>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg text-center">
                      <p className="text-2xl font-bold text-green-600">+{selectedNeighborhood.priceGrowth}%</p>
                      <p className="text-sm text-gray-600">Price Growth</p>
                    </div>
                  </div>
                </div>

                {/* Lifestyle Scores */}
                <div>
                  <h4 className="text-2xl font-bold mb-4">Lifestyle Scores</h4>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold">School Rating</span>
                      <div className="flex items-center gap-2">
                        <div className="w-32 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-primary h-2 rounded-full" 
                            style={{ width: `${selectedNeighborhood.schoolRating * 10}%` }}
                          ></div>
                        </div>
                        <span className={`font-bold ${getRatingColor(selectedNeighborhood.schoolRating)}`}>
                          {selectedNeighborhood.schoolRating}/10
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="font-semibold">Safety Rating</span>
                      <div className="flex items-center gap-2">
                        <div className="w-32 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-green-500 h-2 rounded-full" 
                            style={{ width: `${Math.max(0, 100 - selectedNeighborhood.crimeRate * 30)}%` }}
                          ></div>
                        </div>
                        <span className={`font-bold ${getSafetyRating(selectedNeighborhood.crimeRate).color}`}>
                          {getSafetyRating(selectedNeighborhood.crimeRate).rating}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="font-semibold">Walk Score</span>
                      <div className="flex items-center gap-2">
                        <div className="w-32 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-secondary h-2 rounded-full" 
                            style={{ width: `${selectedNeighborhood.walkScore}%` }}
                          ></div>
                        </div>
                        <span className={`font-bold ${getRatingColor(selectedNeighborhood.walkScore, 100)}`}>
                          {selectedNeighborhood.walkScore}/100
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="font-semibold">Transit Score</span>
                      <div className="flex items-center gap-2">
                        <div className="w-32 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-accent h-2 rounded-full" 
                            style={{ width: `${selectedNeighborhood.transitScore}%` }}
                          ></div>
                        </div>
                        <span className={`font-bold ${getRatingColor(selectedNeighborhood.transitScore, 100)}`}>
                          {selectedNeighborhood.transitScore}/100
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-6">
                    <h5 className="font-bold mb-3">Demographics</h5>
                    <p className="text-gray-600">
                      <span className="font-semibold">Median Age:</span> {selectedNeighborhood.medianAge} years
                    </p>
                  </div>
                  
                  <div className="mt-4">
                    <h5 className="font-bold mb-3">Amenities</h5>
                    <div className="flex flex-wrap gap-2">
                      {selectedNeighborhood.amenities.map((amenity, index) => (
                        <span key={index} className="px-3 py-1 bg-primary text-white text-sm rounded-full">
                          {amenity}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Property Search Section */}
      <section className="section section-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">Property Search</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Search for properties with real MLS data and advanced filtering options
            </p>
          </div>
          
          <div className="card mb-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div>
                <label className="form-label">Location</label>
                <input
                  type="text"
                  placeholder="Enter city or neighborhood"
                  value={searchParams.location}
                  onChange={(e) => setSearchParams({...searchParams, location: e.target.value})}
                  className="form-input"
                />
              </div>
              <div>
                <label className="form-label">Min Price</label>
                <input
                  type="number"
                  placeholder="$500,000"
                  value={searchParams.minPrice}
                  onChange={(e) => setSearchParams({...searchParams, minPrice: e.target.value})}
                  className="form-input"
                />
              </div>
              <div>
                <label className="form-label">Max Price</label>
                <input
                  type="number"
                  placeholder="$1,500,000"
                  value={searchParams.maxPrice}
                  onChange={(e) => setSearchParams({...searchParams, maxPrice: e.target.value})}
                  className="form-input"
                />
              </div>
              <div className="flex items-end">
                <button
                  onClick={handlePropertySearch}
                  disabled={!searchParams.location.trim() || searchLoading}
                  className="btn btn-primary w-full"
                >
                  {searchLoading ? (
                    <><i className="fas fa-spinner fa-spin mr-2"></i>Searching...</>
                  ) : (
                    <><i className="fas fa-search mr-2"></i>Search Properties</>
                  )}
                </button>
              </div>
            </div>
            
            <div className="min-h-[400px]">
              {searchLoading && (
                <div className="text-center py-16">
                  <div className="inline-flex items-center gap-3 text-primary">
                    <i className="fas fa-spinner fa-spin text-2xl"></i>
                    <span className="text-lg">Searching properties...</span>
                  </div>
                </div>
              )}

              {searchResults && (searchResults as any).properties && (searchResults as any).properties.length > 0 ? (
                <>
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-2xl font-bold">Search Results</h3>
                    <span className="text-gray-600">{(searchResults as any).properties.length} properties found</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {(searchResults as any).properties.map((property: PropertyData) => (
                      <div key={property.id} className="card cursor-pointer transition-all duration-300 hover:scale-102 hover:shadow-lg" onClick={() => openPropertyModal(property)}>
                        {/* Property Image */}
                        <div className="relative mb-4">
                          {property.images && property.images.length > 0 ? (
                            <img 
                              src={property.images[0]} 
                              alt={property.address}
                              className="w-full h-48 object-cover rounded-lg"
                            />
                          ) : (
                            <div className="w-full h-48 bg-gray-200 rounded-lg flex items-center justify-center">
                              <i className="fas fa-home text-4xl text-gray-400"></i>
                            </div>
                          )}

                          {/* Property Type Badge */}
                          <div className="absolute top-3 left-3">
                            <span className="px-3 py-1 bg-primary text-white text-xs font-semibold rounded-full">
                              {property.propertyType}
                            </span>
                          </div>

                          {/* Days on Market */}
                          {property.daysOnMarket && (
                            <div className="absolute top-3 right-3">
                              <span className="px-3 py-1 bg-red-500 text-white text-xs font-semibold rounded-full">
                                {property.daysOnMarket} days
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Property Details */}
                        <div className="space-y-3">
                          <div>
                            <h4 className="text-xl font-bold text-primary mb-1">
                              ${property.price.toLocaleString()}
                            </h4>
                            <p className="text-gray-600 text-sm">{property.address}</p>
                            <p className="text-gray-500 text-xs">{property.city}, {property.state} {property.zipcode}</p>
                          </div>

                          {/* Property Stats */}
                          <div className="flex justify-between text-sm text-gray-600">
                            <div className="flex items-center gap-1">
                              <i className="fas fa-bed text-primary"></i>
                              <span>{property.bedrooms} bed</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <i className="fas fa-bath text-primary"></i>
                              <span>{property.bathrooms} bath</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <i className="fas fa-ruler-combined text-primary"></i>
                              <span>{property.sqft.toLocaleString()} sqft</span>
                            </div>
                          </div>

                          {/* Price per sqft */}
                          <div className="flex justify-between items-center pt-3 border-t border-gray-100">
                            <span className="text-sm text-gray-600">Price per sqft</span>
                            <span className="text-sm font-semibold text-primary">
                              ${property.pricePerSqft.toLocaleString()}
                            </span>
                          </div>

                          {/* Live Data Indicator */}
                          <div className="pt-2">
                            <div className="flex items-center gap-2 px-3 py-1 bg-green-50 border border-green-200 rounded-lg">
                              <i className="fas fa-check-circle text-green-600 text-xs"></i>
                              <span className="text-xs font-medium text-green-800">Live MLS Data</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : searchParams.location.length > 2 && !searchLoading ? (
                <div className="text-center py-16">
                  <div className="max-w-md mx-auto">
                    <i className="fas fa-search text-6xl text-gray-300 mb-4"></i>
                    <h3 className="text-xl font-semibold text-gray-700 mb-2">No Properties Found</h3>
                    <p className="text-gray-500 mb-6">
                      We couldn't find any properties matching your search criteria. Try adjusting your location or price range.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="text-center py-16">
                  <div className="max-w-md mx-auto">
                    <i className="fas fa-info-circle text-6xl text-gray-300 mb-4"></i>
                    <h3 className="text-xl font-semibold text-gray-700 mb-2">Ready to Search</h3>
                    <p className="text-gray-500">
                      Live property search results will appear here with real MLS data including photos, details, and contact information.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Map Section */}
      <section className="section section-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">BC Property Market Map</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Explore property markets across British Columbia with color-coded pricing data from Metro Vancouver to Northern BC
            </p>
          </div>
          
          <div className="card">
            <div 
              ref={mapRef}
              className="w-full h-96 bg-gray-100 rounded-lg relative overflow-hidden"
              style={{ minHeight: '400px' }}
            >
              {/* Loading state while map initializes */}
              {!mapInstanceRef.current && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-50">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading interactive map...</p>
                    <p className="text-sm text-gray-500 mt-1">No API key required</p>
                  </div>
                </div>
              )}
            </div>
            
            {/* Map Controls */}
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  <span className="text-sm font-medium">Interactive Neighborhood Map</span>
                </div>
                <div className="text-sm text-gray-600">
                  Click markers to view neighborhood details • Powered by OpenStreetMap
                </div>
              </div>
              
              <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                <div className="flex items-center gap-1">
                  <i className="fas fa-home text-blue-500"></i>
                  <span>Property prices</span>
                </div>
                <div className="flex items-center gap-1">
                  <i className="fas fa-graduation-cap text-green-500"></i>
                  <span>School ratings</span>
                </div>
                <div className="flex items-center gap-1">
                  <i className="fas fa-shield-alt text-purple-500"></i>
                  <span>Safety data</span>
                </div>
                <div className="flex items-center gap-1">
                  <i className="fas fa-subway text-orange-500"></i>
                  <span>Transit access</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section bg-gradient">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">Found Your Ideal Neighborhood?</h2>
          <p className="text-xl text-gray-200 mb-10 max-w-2xl mx-auto">
            Get personalized recommendations and start your home search in the neighborhoods that match your lifestyle.
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <a href="/landing"><button
              className="btn btn-accent text-lg px-12 py-4"
            >
              Download Guide
              <i className="fas fa-download ml-3"></i>
            </button></a>
            <a href="/mortgage">
              <button className="btn btn-secondary text-lg px-12 py-4">
                Calculate Mortgage
                <i className="fas fa-calculator ml-3"></i>
              </button>
            </a>
          </div>
        </div>
      </section>

      {/* Detailed Neighborhood Modal */}
      {showDetailModal && detailNeighborhood && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-8">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-3xl font-bold text-primary mb-2">{detailNeighborhood.name}</h2>
                  <p className="text-xl text-gray-600">{detailNeighborhood.city}</p>
                  {(detailNeighborhood as any).district && (
                    <p className="text-lg text-gray-500">{(detailNeighborhood as any).district} District</p>
                  )}
                  <div className="text-sm text-gray-500 mt-2">
                    <i className="fas fa-map-marker-alt mr-1"></i>
                    Lat: {detailNeighborhood.coordinates.lat.toFixed(4)}, Lng: {detailNeighborhood.coordinates.lng.toFixed(4)}
                  </div>
                  
                  {/* Data Source Indicator */}
                  <div className="mt-3">
                    {(detailNeighborhood as any).isRealData ? (
                      <div className="inline-flex items-center gap-2 px-3 py-1 bg-green-100 border border-green-300 rounded-lg">
                        <i className="fas fa-check-circle text-green-600"></i>
                        <span className="text-sm font-medium text-green-800">
                          Live MLS Data ({(detailNeighborhood as any).propertyCount} properties)
                        </span>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-100 border border-blue-300 rounded-lg">
                        <i className="fas fa-info-circle text-blue-600"></i>
                        <span className="text-sm font-medium text-blue-800">District Reference Data</span>
                      </div>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="btn btn-secondary"
                >
                  <i className="fas fa-times mr-2"></i>Close
                </button>
              </div>

              {/* Property Statistics Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-xl">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-600 mb-2">
                      ${(detailNeighborhood.avgPrice / 1000).toFixed(0)}K
                    </div>
                    <div className="text-sm text-blue-800">Average Price</div>
                    <div className="text-xs text-gray-600 mt-1">
                      ${(detailNeighborhood.priceRange.min / 1000).toFixed(0)}K - ${(detailNeighborhood.priceRange.max / 1000).toFixed(0)}K
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-xl">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-600 mb-2">
                      {detailNeighborhood.schoolRating}/10
                    </div>
                    <div className="text-sm text-green-800">School Rating</div>
                    <div className="text-xs text-gray-600 mt-1">Education Quality</div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-xl">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-purple-600 mb-2">
                      {detailNeighborhood.walkScore}
                    </div>
                    <div className="text-sm text-purple-800">Walk Score</div>
                    <div className="text-xs text-gray-600 mt-1">Walkability</div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 rounded-xl">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-orange-600 mb-2">
                      {detailNeighborhood.transitScore}
                    </div>
                    <div className="text-sm text-orange-800">Transit Score</div>
                    <div className="text-xs text-gray-600 mt-1">Public Transport</div>
                  </div>
                </div>
              </div>

              {/* Detailed Analytics */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                <div>
                  <h3 className="text-xl font-bold mb-4">Market Analytics</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span className="font-medium">Recent Sales</span>
                      <span className="text-primary font-bold">{detailNeighborhood.recentSales}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span className="font-medium">Price Growth</span>
                      <span className="text-green-600 font-bold">+{detailNeighborhood.priceGrowth.toFixed(1)}%</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span className="font-medium">Median Age</span>
                      <span className="text-gray-700 font-bold">{detailNeighborhood.medianAge} years</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span className="font-medium">Crime Rate</span>
                      <span className="text-gray-700 font-bold">{detailNeighborhood.crimeRate.toFixed(1)}/10</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-bold mb-4">Location Features</h3>
                  <div className="space-y-3">
                    {detailNeighborhood.amenities.map((amenity: string, index: number) => (
                      <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                        <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                          <i className="fas fa-check text-white text-sm"></i>
                        </div>
                        <span className="font-medium">{amenity}</span>
                      </div>
                    ))}
                  </div>

                  {/* Live Data Indicator */}
                  {shouldUseRealData && (
                    <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-center gap-2 text-green-700">
                        <i className="fas fa-check-circle"></i>
                        <span className="text-sm font-medium">Live MLS Data</span>
                      </div>
                      <p className="text-xs text-green-600 mt-1">
                        This data is sourced from real property listings and market analytics
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Investment Insights */}
              <div className="bg-gradient-to-r from-primary to-secondary p-6 rounded-xl text-white mb-6">
                <h3 className="text-xl font-bold mb-4">Investment Insights</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold mb-1">
                      {detailNeighborhood.priceGrowth > 4 ? 'High' : detailNeighborhood.priceGrowth > 2 ? 'Medium' : 'Stable'}
                    </div>
                    <div className="text-sm opacity-90">Growth Potential</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold mb-1">
                      {detailNeighborhood.walkScore > 80 ? 'Excellent' : detailNeighborhood.walkScore > 60 ? 'Good' : 'Fair'}
                    </div>
                    <div className="text-sm opacity-90">Lifestyle Score</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold mb-1">
                      {detailNeighborhood.schoolRating > 8 ? 'Premium' : detailNeighborhood.schoolRating > 6 ? 'Quality' : 'Standard'}
                    </div>
                    <div className="text-sm opacity-90">Family Rating</div>
                  </div>
                </div>
              </div>

              {/* CTA Buttons */}
              <div className="flex gap-4">
                <button className="btn btn-primary flex-1">
                  <i className="fas fa-heart mr-2"></i>Save to Favorites
                </button>
                <button className="btn btn-secondary flex-1">
                  <i className="fas fa-share mr-2"></i>Share Neighborhood
                </button>
                <button className="btn btn-secondary">
                  <i className="fas fa-map-marker-alt mr-2"></i>View on Map
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
 

      {/* Property Detail Modal */}
      {showPropertyModal && selectedProperty && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-8">
              {loadingPropertyDetails && (
                <div className="text-center py-8">
                  <i className="fas fa-spinner fa-spin text-3xl text-primary mb-4"></i>
                  <p className="text-gray-600">Loading detailed property information...</p>
                </div>
              )}

              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-3xl font-bold text-primary mb-2">
                    ${(detailedProperty?.price || selectedProperty.price).toLocaleString()}
                  </h2>
                  <p className="text-xl text-gray-600">{detailedProperty?.address || selectedProperty.address}</p>
                  <p className="text-lg text-gray-500">
                    {detailedProperty?.city || selectedProperty.city}, {detailedProperty?.state || selectedProperty.state} {detailedProperty?.zipcode || selectedProperty.zipcode}
                  </p>
                  
                  {/* Live Data Indicator */}
                  <div className="mt-3">
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-green-100 border border-green-300 rounded-lg">
                      <i className="fas fa-check-circle text-green-600"></i>
                      <span className="text-sm font-medium text-green-800">Live MLS Data</span>
                      {(detailedProperty?.mlsNumber || selectedProperty.mlsNumber) && (
                        <span className="text-xs text-green-600">MLS# {detailedProperty?.mlsNumber || selectedProperty.mlsNumber}</span>
                      )}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setShowPropertyModal(false);
                    setDetailedProperty(null);
                  }}
                  className="btn btn-secondary"
                >
                  <i className="fas fa-times"></i>
                </button>
              </div>

              {/* Property Images */}
              {((detailedProperty?.images && detailedProperty.images.length > 0) || (selectedProperty.images && selectedProperty.images.length > 0)) && (
                <div className="mb-8">
                  <h3 className="text-xl font-bold mb-4">Property Photos</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {(detailedProperty?.images || selectedProperty.images || []).slice(0, 6).map((image, index) => (
                      <img 
                        key={index}
                        src={image} 
                        alt={`Property photo ${index + 1}`}
                        className="w-full h-48 object-cover rounded-lg shadow-md hover:shadow-lg transition-shadow"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Property Overview */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-xl text-center">
                  <div className="text-3xl font-bold text-blue-600 mb-2">
                    {detailedProperty?.bedrooms || selectedProperty.bedrooms}
                  </div>
                  <div className="text-sm text-blue-800">Bedrooms</div>
                </div>
                <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-xl text-center">
                  <div className="text-3xl font-bold text-green-600 mb-2">
                    {detailedProperty?.bathrooms || selectedProperty.bathrooms}
                  </div>
                  <div className="text-sm text-green-800">Bathrooms</div>
                </div>
                <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-xl text-center">
                  <div className="text-3xl font-bold text-purple-600 mb-2">
                    {(detailedProperty?.sqft || selectedProperty.sqft).toLocaleString()}
                  </div>
                  <div className="text-sm text-purple-800">Square Feet</div>
                </div>
                <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 rounded-xl text-center">
                  <div className="text-3xl font-bold text-orange-600 mb-2">
                    ${(detailedProperty?.pricePerSqft || selectedProperty.pricePerSqft).toLocaleString()}
                  </div>
                  <div className="text-sm text-orange-800">Price/Sqft</div>
                </div>
              </div>

              {/* Property Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                <div>
                  <h3 className="text-xl font-bold mb-4">Property Details</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span className="font-medium">Property Type</span>
                      <span className="text-primary font-bold">{selectedProperty.propertyType}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span className="font-medium">Listing Type</span>
                      <span className="text-gray-700 font-bold">{selectedProperty.listingType}</span>
                    </div>
                    {selectedProperty.yearBuilt && (
                      <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <span className="font-medium">Year Built</span>
                        <span className="text-gray-700 font-bold">{selectedProperty.yearBuilt}</span>
                      </div>
                    )}
                    {selectedProperty.lotSize && (
                      <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <span className="font-medium">Lot Size</span>
                        <span className="text-gray-700 font-bold">{selectedProperty.lotSize.toLocaleString()} sqft</span>
                      </div>
                    )}
                    {selectedProperty.daysOnMarket && (
                      <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <span className="font-medium">Days on Market</span>
                        <span className="text-red-600 font-bold">{selectedProperty.daysOnMarket} days</span>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-bold mb-4">Location Scores</h3>
                  <div className="space-y-4">
                    {selectedProperty.walkScore && (
                      <div className="flex justify-between items-center">
                        <span className="font-medium">Walk Score</span>
                        <div className="flex items-center gap-2">
                          <div className="w-24 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-primary h-2 rounded-full" 
                              style={{ width: `${selectedProperty.walkScore}%` }}
                            ></div>
                          </div>
                          <span className="font-bold text-primary">{selectedProperty.walkScore}/100</span>
                        </div>
                      </div>
                    )}
                    {selectedProperty.transitScore && (
                      <div className="flex justify-between items-center">
                        <span className="font-medium">Transit Score</span>
                        <div className="flex items-center gap-2">
                          <div className="w-24 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-secondary h-2 rounded-full" 
                              style={{ width: `${selectedProperty.transitScore}%` }}
                            ></div>
                          </div>
                          <span className="font-bold text-secondary">{selectedProperty.transitScore}/100</span>
                        </div>
                      </div>
                    )}
                    {selectedProperty.schoolRating && (
                      <div className="flex justify-between items-center">
                        <span className="font-medium">School Rating</span>
                        <div className="flex items-center gap-2">
                          <div className="w-24 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-green-500 h-2 rounded-full" 
                              style={{ width: `${selectedProperty.schoolRating * 10}%` }}
                            ></div>
                          </div>
                          <span className="font-bold text-green-600">{selectedProperty.schoolRating}/10</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Property Description */}
              {(detailedProperty?.description || selectedProperty.description) && (
                <div className="mb-8">
                  <h3 className="text-xl font-bold mb-4">Description</h3>
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-gray-700 leading-relaxed">
                      {detailedProperty?.description || selectedProperty.description}
                    </p>
                  </div>
                </div>
              )}

              {/* Property Features */}
              {(detailedProperty?.features || selectedProperty.features) && 
               (detailedProperty?.features || selectedProperty.features).length > 0 && (
                <div className="mb-8">
                  <h3 className="text-xl font-bold mb-4">Features & Amenities</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {(detailedProperty?.features || selectedProperty.features || []).map((feature, index) => (
                      <div key={index} className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                        <i className="fas fa-check text-green-600"></i>
                        <span className="text-sm">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Financial Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                {(detailedProperty?.zestimate || selectedProperty.zestimate) && (
                  <div>
                    <h3 className="text-xl font-bold mb-4">Zestimate</h3>
                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600 mb-2">
                        ${(detailedProperty?.zestimate || selectedProperty.zestimate).toLocaleString()}
                      </div>
                      <p className="text-sm text-blue-700">Estimated market value</p>
                    </div>
                  </div>
                )}

                {(detailedProperty?.rentEstimate || selectedProperty.rentEstimate) && (
                  <div>
                    <h3 className="text-xl font-bold mb-4">Rent Estimate</h3>
                    <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                      <div className="text-2xl font-bold text-green-600 mb-2">
                        ${(detailedProperty?.rentEstimate || selectedProperty.rentEstimate).toLocaleString()}/month
                      </div>
                      <p className="text-sm text-green-700">Estimated rental income</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Tax and Price History */}
              {detailedProperty?.taxHistory && detailedProperty.taxHistory.length > 0 && (
                <div className="mb-8">
                  <h3 className="text-xl font-bold mb-4">Tax History</h3>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {detailedProperty.taxHistory.slice(0, 4).map((tax, index) => (
                        <div key={index} className="text-center">
                          <div className="text-lg font-bold text-gray-800">{tax.year}</div>
                          <div className="text-sm text-gray-600">${tax.amount.toLocaleString()}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Price History */}
              {detailedProperty?.priceHistory && detailedProperty.priceHistory.length > 0 && (
                <div className="mb-8">
                  <h3 className="text-xl font-bold mb-4">Price History</h3>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="space-y-3">
                      {detailedProperty.priceHistory.slice(0, 5).map((history, index) => (
                        <div key={index} className="flex justify-between items-center p-2 bg-white rounded">
                          <div>
                            <div className="font-medium">{history.event}</div>
                            <div className="text-sm text-gray-600">{history.date}</div>
                          </div>
                          <div className="text-lg font-bold text-primary">
                            ${history.price.toLocaleString()}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Additional Property Information */}
              {(detailedProperty?.neighborhood || detailedProperty?.yearBuilt || detailedProperty?.lotSize || detailedProperty?.daysOnMarket) && (
                <div className="mb-8">
                  <h3 className="text-xl font-bold mb-4">Additional Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {detailedProperty?.neighborhood && (
                      <div className="p-4 bg-gray-50 rounded-lg">
                        <div className="text-sm text-gray-600 mb-1">Neighborhood</div>
                        <div className="font-bold text-gray-800">{detailedProperty.neighborhood}</div>
                      </div>
                    )}
                    {(detailedProperty?.yearBuilt || selectedProperty.yearBuilt) && (
                      <div className="p-4 bg-gray-50 rounded-lg">
                        <div className="text-sm text-gray-600 mb-1">Year Built</div>
                        <div className="font-bold text-gray-800">{detailedProperty?.yearBuilt || selectedProperty.yearBuilt}</div>
                      </div>
                    )}
                    {(detailedProperty?.lotSize || selectedProperty.lotSize) && (
                      <div className="p-4 bg-gray-50 rounded-lg">
                        <div className="text-sm text-gray-600 mb-1">Lot Size</div>
                        <div className="font-bold text-gray-800">
                          {(detailedProperty?.lotSize || selectedProperty.lotSize).toLocaleString()} sqft
                        </div>
                      </div>
                    )}
                    {(detailedProperty?.daysOnMarket || selectedProperty.daysOnMarket) && (
                      <div className="p-4 bg-gray-50 rounded-lg">
                        <div className="text-sm text-gray-600 mb-1">Days on Market</div>
                        <div className="font-bold text-red-600">
                          {detailedProperty?.daysOnMarket || selectedProperty.daysOnMarket} days
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Contact Information */}
              {(detailedProperty?.listingAgent || selectedProperty.listingAgent) && (
                <div className="bg-gradient-to-r from-primary to-secondary p-6 rounded-xl text-white">
                  <h3 className="text-xl font-bold mb-4">Contact Listing Agent</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <div className="text-lg font-semibold">
                        {(detailedProperty?.listingAgent || selectedProperty.listingAgent).name}
                      </div>
                      <div className="text-sm opacity-90">Licensed Real Estate Agent</div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <i className="fas fa-phone"></i>
                        <span>{(detailedProperty?.listingAgent || selectedProperty.listingAgent).phone}</span>
                      </div>
                      {(detailedProperty?.listingAgent || selectedProperty.listingAgent).email && (
                        <div className="flex items-center gap-2">
                          <i className="fas fa-envelope"></i>
                          <span>{(detailedProperty?.listingAgent || selectedProperty.listingAgent).email}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}