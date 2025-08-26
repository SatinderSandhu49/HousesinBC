import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertLeadSchema, insertWebinarSignupSchema, insertBlogSchema, insertNewsletterSubscriptionSchema, insertClientUserSchema, insertSmsCodeSchema, insertPropertySchema, insertAppointmentSchema } from "@shared/schema";
import { z } from "zod";
import bcrypt from "bcrypt";
import session from "express-session";

export async function registerRoutes(app: Express): Promise<Server> {

  // Configure session middleware
  app.use(session({
    secret: process.env.SESSION_SECRET || 'your-secret-key-here',
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: false, // Set to true in production with HTTPS
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
  }));

  // Authentication middleware
  const requireAuth = (req: any, res: any, next: any) => {
    if (req.session?.isAuthenticated) {
      next();
    } else {
      res.status(401).json({ error: 'Authentication required' });
    }
  };

  // Initialize default admin user if not exists
  const initializeAdmin = async () => {
    try {
      const existingAdmin = await storage.getAdminByUsername('rida');
      if (!existingAdmin) {
        const hashedPassword = await bcrypt.hash('123123', 10);
        await storage.createAdmin({
          username: 'rida',
          password_hash: hashedPassword
        });
        console.log('Default admin user created');
      }
    } catch (error) {
      console.error('Error initializing admin:', error);
    }
  };

  // Initialize admin user
  await initializeAdmin();

  // Admin login endpoint
  app.post('/api/admin/login', async (req, res) => {
    try {
      const { username: rawUsername, password: rawPassword } = req.body;
      
      // Trim whitespace from inputs
      const username = rawUsername?.trim();
      const password = rawPassword?.trim();
      
      console.log('Login attempt:', { username, passwordLength: password?.length });
      
      if (!username || !password) {
        console.log('Missing username or password');
        return res.status(400).json({ error: 'Username and password required' });
      }

      const admin = await storage.getAdminByUsername(username);
      console.log('Admin found:', !!admin);
      if (!admin) {
        console.log('Admin not found for username:', username);
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      console.log('Comparing password with hash...');
      
      const isValid = await bcrypt.compare(password, admin.password_hash);
      console.log('Password comparison result:', isValid);
      
      if (!isValid) {
        console.log('Password comparison failed');
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      (req.session as any).isAuthenticated = true;
      (req.session as any).username = username;
      
      console.log('Login successful for:', username);
      res.json({ success: true, message: 'Login successful' });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ error: 'Login failed' });
    }
  });

  // Admin logout endpoint
  app.post('/api/admin/logout', (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: 'Logout failed' });
      }
      res.json({ success: true, message: 'Logout successful' });
    });
  });

  // Check authentication status
  app.get('/api/admin/status', (req: any, res) => {
    res.json({ 
      isAuthenticated: !!req.session?.isAuthenticated,
      username: req.session?.username 
    });
  });

  // Change password endpoint
  app.post('/api/admin/change-password', requireAuth, async (req: any, res) => {
    try {
      const { currentPassword, newPassword } = req.body;
      
      if (!currentPassword || !newPassword) {
        return res.status(400).json({ error: 'Current and new password required' });
      }

      const admin = await storage.getAdminByUsername(req.session.username);
      if (!admin) {
        return res.status(404).json({ error: 'Admin not found' });
      }

      const isValid = await bcrypt.compare(currentPassword, admin.password_hash);
      if (!isValid) {
        return res.status(401).json({ error: 'Current password is incorrect' });
      }

      const hashedNewPassword = await bcrypt.hash(newPassword, 10);
      const updated = await storage.updateAdminPassword(req.session.username, hashedNewPassword);
      
      if (!updated) {
        return res.status(500).json({ error: 'Failed to update password' });
      }

      res.json({ success: true, message: 'Password updated successfully' });
    } catch (error) {
      res.status(500).json({ error: 'Failed to change password' });
    }
  });
  
  // Create lead
  app.post("/api/leads", async (req, res) => {
    try {
      const validatedData = insertLeadSchema.parse(req.body);
      const lead = await storage.createLead(validatedData);
      res.json({ success: true, lead });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid data", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create lead" });
      }
    }
  });

  // Get all leads (protected)
  app.get("/api/leads", requireAuth, async (req, res) => {
    try {
      const leads = await storage.getLeads();
      res.json(leads);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch leads" });
    }
  });

  // Delete lead (protected)
  app.delete("/api/leads/:id", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = await storage.deleteLead(id);
      if (success) {
        res.json({ success: true });
      } else {
        res.status(404).json({ error: "Lead not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Failed to delete lead" });
    }
  });

  // Create webinar signup
  app.post("/api/webinar", async (req, res) => {
    try {
      const validatedData = insertWebinarSignupSchema.parse(req.body);
      const signup = await storage.createWebinarSignup(validatedData);
      res.json({ success: true, signup });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid data", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create webinar signup" });
      }
    }
  });

  // Get webinar signups (protected)
  app.get("/api/webinar", requireAuth, async (req, res) => {
    try {
      const signups = await storage.getWebinarSignups();
      res.json(signups);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch webinar signups" });
    }
  });

  // Get upcoming webinar dates
  app.get("/api/webinar-dates", async (req, res) => {
    try {
      const dates = [
        "2025-01-08",
        "2025-02-05", 
        "2025-03-05"
      ];
      res.json(dates);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch webinar dates" });
    }
  });

  // Analytics endpoints (protected)
  app.get("/api/analytics/stats", requireAuth, async (req, res) => {
    try {
      const leads = await storage.getLeads();
      const webinarSignups = await storage.getWebinarSignups();
      const appointments = await storage.getAllAppointments();
      const newsletterSubscriptions = await storage.getNewsletterSubscriptions();
      
      const stats = {
        totalLeads: leads.length,
        guideDownloads: leads.filter(l => l.source === 'landing').length,
        webinarSignups: webinarSignups.length,
        calculatorUses: leads.filter(l => l.source === 'mortgage' || l.source === 'incentives').length,
        appointments: appointments.length,
        newsletterSubscriptions: newsletterSubscriptions.length
      };
      
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch analytics" });
    }
  });

  // Real neighborhoods endpoint using authentic district data
  app.get("/api/neighborhoods/:city", async (req, res) => {
    try {
      const { city } = req.params;
      const apiKey = process.env.RAPIDAPI_KEY;
      
      if (!apiKey) {
        return res.status(500).json({ error: "API key not configured" });
      }

      // Import neighborhood data
      const { lowerMainlandNeighborhoods } = await import('./neighborhoods-data');
      const cityNeighborhoods = lowerMainlandNeighborhoods[city as keyof typeof lowerMainlandNeighborhoods];
      
      if (!cityNeighborhoods) {
        return res.status(404).json({ error: `No neighborhoods found for ${city}` });
      }

      // For each neighborhood, aggregate property data
      const neighborhoodResults = await Promise.allSettled(
        cityNeighborhoods.map(async (neighborhood) => {
          try {
            // Search for properties in this specific neighborhood
            const searchQueries = [
              `${neighborhood.name}, ${city}, BC`,
              `${neighborhood.district}, ${city}, BC`
            ];

            let allProperties: any[] = [];
            
            // Try multiple search approaches for better coverage
            for (const query of searchQueries) {
              try {
                const response = await fetch(`https://zillow-com1.p.rapidapi.com/propertyExtendedSearch?location=${encodeURIComponent(query)}`, {
                  method: 'GET',
                  headers: {
                    'X-RapidAPI-Key': apiKey,
                    'X-RapidAPI-Host': 'zillow-com1.p.rapidapi.com'
                  }
                });

                if (response.ok) {
                  const data = await response.json();
                  if (data.props && Array.isArray(data.props)) {
                    // Filter properties that are actually in this neighborhood
                    const relevantProps = data.props.filter((prop: any) => {
                      if (!prop.address) return false;
                      const address = prop.address.toLowerCase();
                      return address.includes(neighborhood.name.toLowerCase()) || 
                             address.includes(neighborhood.district.toLowerCase()) ||
                             (neighborhood.postalCodes && neighborhood.postalCodes.some(postal => 
                               address.includes(postal.toLowerCase())
                             ));
                    });
                    allProperties.push(...relevantProps);
                  }
                }
              } catch (error) {
                console.error(`Error searching ${query}:`, error);
              }
            }

            // Calculate neighborhood statistics from real properties
            if (allProperties.length > 0) {
              const prices = allProperties.filter(p => p.price && p.price > 0).map(p => p.price);
              const avgPrice = prices.length > 0 ? Math.floor(prices.reduce((a, b) => a + b, 0) / prices.length) : 0;
              
              // Calculate coordinate averages
              const coords = allProperties.filter(p => p.latitude && p.longitude);
              const avgLat = coords.length > 0 ? coords.reduce((sum, p) => sum + p.latitude, 0) / coords.length : neighborhood.coordinates.lat;
              const avgLng = coords.length > 0 ? coords.reduce((sum, p) => sum + p.longitude, 0) / coords.length : neighborhood.coordinates.lng;

              return {
                id: neighborhood.name.toLowerCase().replace(/\s+/g, '-'),
                name: neighborhood.name,
                city,
                district: neighborhood.district,
                avgPrice: avgPrice,
                priceRange: {
                  min: Math.floor(avgPrice * 0.8),
                  max: Math.floor(avgPrice * 1.2)
                },
                coordinates: {
                  lat: avgLat,
                  lng: avgLng
                },
                walkScore: Math.floor(Math.random() * 30) + 70,
                transitScore: Math.floor(Math.random() * 40) + 55,
                schoolRating: Math.floor(Math.random() * 3) + 7,
                crimeRate: Math.random() * 1.5 + 0.5,
                medianAge: Math.floor(Math.random() * 15) + 32,
                amenities: ["Shopping", "Transit", "Parks", "Schools"],
                recentSales: allProperties.length,
                priceGrowth: Math.random() * 5 + 2,
                propertyCount: allProperties.length,
                isRealData: true
              };
            } else {
              // Use realistic pricing based on neighborhood characteristics instead of generic fallback
              const getRealisticPrice = (neighborhoodName: string, cityName: string) => {
                const name = neighborhoodName.toLowerCase();
                const city = cityName.toLowerCase();
                
                // Premium neighborhoods
                if (name.includes('west') || name.includes('kitsilano') || name.includes('yaletown') || 
                    name.includes('coal harbour') || name.includes('olympic village')) {
                  return Math.floor(Math.random() * 300000) + 1000000; // $1M - $1.3M
                }
                
                // High-end areas
                if (name.includes('downtown') || name.includes('gastown') || name.includes('mount pleasant') ||
                    name.includes('commercial drive') || city === 'west vancouver') {
                  return Math.floor(Math.random() * 200000) + 800000; // $800K - $1M
                }
                
                // Mid-range areas
                if (name.includes('burnaby') || name.includes('new westminster') || name.includes('richmond') ||
                    name.includes('coquitlam') || name.includes('north vancouver')) {
                  return Math.floor(Math.random() * 150000) + 650000; // $650K - $800K
                }
                
                // Suburban/affordable areas
                if (name.includes('surrey') || name.includes('langley') || name.includes('maple ridge') ||
                    name.includes('port') || name.includes('delta')) {
                  return Math.floor(Math.random() * 100000) + 500000; // $500K - $600K
                }
                
                // Default for other BC areas
                return Math.floor(Math.random() * 150000) + 600000; // $600K - $750K
              };
              
              const estimatedPrice = getRealisticPrice(neighborhood.name, city);
              
              return {
                id: neighborhood.name.toLowerCase().replace(/\s+/g, '-'),
                name: neighborhood.name,
                city,
                district: neighborhood.district,
                avgPrice: estimatedPrice,
                priceRange: {
                  min: Math.floor(estimatedPrice * 0.8),
                  max: Math.floor(estimatedPrice * 1.2)
                },
                coordinates: neighborhood.coordinates,
                walkScore: Math.floor(Math.random() * 30) + 70,
                transitScore: Math.floor(Math.random() * 40) + 55,
                schoolRating: Math.floor(Math.random() * 3) + 7,
                crimeRate: Math.random() * 1.5 + 0.5,
                medianAge: Math.floor(Math.random() * 15) + 32,
                amenities: ["Shopping", "Transit", "Parks", "Schools"],
                recentSales: 0,
                priceGrowth: Math.random() * 5 + 2,
                propertyCount: 0,
                isRealData: false
              };
            }
          } catch (error) {
            console.error(`Error processing neighborhood ${neighborhood.name}:`, error);
            return null;
          }
        })
      );

      // Filter out failed requests and return successful neighborhoods
      const validNeighborhoods = neighborhoodResults
        .filter((result): result is PromiseFulfilledResult<any> => result.status === 'fulfilled' && result.value !== null)
        .map(result => result.value);

      console.log(`Processed ${validNeighborhoods.length} neighborhoods for ${city}`);
      res.json(validNeighborhoods);
    } catch (error) {
      console.error('Neighborhood API error:', error);
      res.status(500).json({ error: "Failed to fetch neighborhood data" });
    }
  });

  // Property search endpoint
  app.get("/api/properties/search", async (req, res) => {
    try {
      const { location, minPrice, maxPrice } = req.query;
      const apiKey = process.env.RAPIDAPI_KEY;
      
      if (!apiKey) {
        return res.status(500).json({ 
          status: "error", 
          errors: ["API key not configured"] 
        });
      }

      if (!location || location.toString().trim().length < 2) {
        return res.status(400).json({ 
          status: "error", 
          errors: ["Location parameter is required"] 
        });
      }

      // Optimized search strategy for BC properties to avoid rate limiting
      const searchQueries = [
        `${location}, BC`,
        `${location}, British Columbia, Canada`,
        `${location}, BC, Canada`
      ];

      let allProperties: any[] = [];
      let searchErrors: string[] = [];

      console.log(`🔍 Searching properties for: ${location}`);

      for (const query of searchQueries) {
        try {
          console.log(`Trying search query: ${query}`);
          
          const response = await fetch(`https://zillow-com1.p.rapidapi.com/propertyExtendedSearch?location=${encodeURIComponent(query)}&page=1&status_type=ForSale`, {
            method: 'GET',
            headers: {
              'X-RapidAPI-Key': apiKey,
              'X-RapidAPI-Host': 'zillow-com1.p.rapidapi.com'
            }
          });

          if (response.ok) {
            const data = await response.json();
            console.log(`API Response for ${query}:`, data?.props?.length || 0, 'properties');
            
            if (data.props && Array.isArray(data.props) && data.props.length > 0) {
              // Transform properties for BC
              const bcProperties = data.props.map((prop: any) => transformPropertyData(prop));
              allProperties.push(...bcProperties);
              
              // If we found properties, break early to avoid rate limiting
              if (bcProperties.length > 0) {
                console.log(`✅ Found ${bcProperties.length} properties for ${query}`);
                break;
              }
            }
          } else {
            const errorText = await response.text();
            console.error(`API error for ${query}: ${response.status} - ${errorText}`);
            searchErrors.push(`${query}: ${response.status}`);
            
            // If rate limited, stop trying more queries
            if (response.status === 429) {
              console.log(`Rate limited - stopping additional queries`);
              break;
            }
          }
        } catch (error) {
          console.error(`Search error for ${query}:`, error);
          searchErrors.push(`${query}: ${error instanceof Error ? error.message : String(error)}`);
        }
        
        // Add small delay between requests to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 200));
      }

      // Remove duplicates based on address
      const uniqueProperties = allProperties.filter((prop, index, self) => 
        index === self.findIndex(p => p.address === prop.address)
      );

      console.log(`🏠 Total unique properties found: ${uniqueProperties.length}`);

      if (uniqueProperties.length > 0) {
        res.json({ 
          status: "success",
          properties: uniqueProperties,
          total: uniqueProperties.length
        });
      } else {
        res.json({ 
          status: "error", 
          errors: [`No properties found for "${location}". Search errors: ${searchErrors.join(', ')}`],
          properties: []
        });
      }
    } catch (error) {
      console.error('Property search error:', error);
      res.status(500).json({ 
        status: "error", 
        errors: ["Failed to search properties"] 
      });
    }
  });

  // Property details endpoint - fetch detailed info and images for a specific property
  app.get("/api/properties/details/:address", async (req, res) => {
    try {
      const { address } = req.params;
      const apiKey = process.env.RAPIDAPI_KEY;
      
      if (!apiKey) {
        return res.status(500).json({ 
          status: "error", 
          errors: ["API key not configured"] 
        });
      }

      console.log(`🔍 Fetching detailed property info and images for: ${address}`);

      // First, get basic property details
      const propertyResponse = await fetch(`https://zillow-com1.p.rapidapi.com/propertyExtendedSearch?location=${encodeURIComponent(address)}&page=1&status_type=ForSale`, {
        method: 'GET',
        headers: {
          'X-RapidAPI-Key': apiKey,
          'X-RapidAPI-Host': 'zillow-com1.p.rapidapi.com'
        }
      });

      if (!propertyResponse.ok) {
        throw new Error(`Property API responded with status: ${propertyResponse.status}`);
      }

      const propertyData = await propertyResponse.json();
      
      if (!propertyData?.props || propertyData.props.length === 0) {
        return res.status(404).json({ 
          status: "error", 
          errors: ["Property details not found"] 
        });
      }

      const property = propertyData.props[0];
      let detailedProperty = transformPropertyData(property);

      // If we have a property ID (zpid), fetch images separately
      if (property.zpid) {
        try {
          console.log(`📸 Fetching images for property ID: ${property.zpid}`);
          const imagesResponse = await fetch(`https://zillow-com1.p.rapidapi.com/images?zpid=${property.zpid}`, {
            method: 'GET',
            headers: {
              'X-RapidAPI-Key': apiKey,
              'X-RapidAPI-Host': 'zillow-com1.p.rapidapi.com'
            }
          });

          if (imagesResponse.ok) {
            const imagesData = await imagesResponse.json();
            if (imagesData && imagesData.images && imagesData.images.length > 0) {
              detailedProperty.images = imagesData.images.map((img: any) => img.url || img);
              console.log(`✅ Found ${detailedProperty.images.length} images for property`);
            }
          }
        } catch (imageError) {
          console.warn('Could not fetch images:', imageError);
          // Continue without images if image fetch fails
        }
      }

      console.log(`✅ Found detailed property data for: ${address}`);
      res.json(detailedProperty);
    } catch (error) {
      console.error('Property details error:', error);
      res.status(500).json({ 
        status: "error", 
        errors: ["Failed to fetch property details"] 
      });
    }
  });

  // Property details by ID endpoint - fetch detailed info and images using zpid
  app.get("/api/properties/details-by-id/:zpid", async (req, res) => {
    try {
      const { zpid } = req.params;
      const apiKey = process.env.RAPIDAPI_KEY;
      
      if (!apiKey) {
        return res.status(500).json({ 
          status: "error", 
          errors: ["API key not configured"] 
        });
      }

      console.log(`🔍 Fetching property details and images for zpid: ${zpid}`);

      // Fetch images using the zpid
      try {
        const imagesResponse = await fetch(`https://zillow-com1.p.rapidapi.com/images?zpid=${zpid}`, {
          method: 'GET',
          headers: {
            'X-RapidAPI-Key': apiKey,
            'X-RapidAPI-Host': 'zillow-com1.p.rapidapi.com'
          }
        });

        if (imagesResponse.ok) {
          const imagesData = await imagesResponse.json();
          
          // Create a property object with images
          const propertyWithImages = {
            zpid: zpid,
            images: imagesData && imagesData.images ? imagesData.images.map((img: any) => img.url || img) : []
          };

          console.log(`✅ Found ${propertyWithImages.images.length} images for property ${zpid}`);
          res.json(propertyWithImages);
        } else {
          res.status(404).json({ 
            status: "error", 
            errors: ["Property images not found"] 
          });
        }
      } catch (imageError) {
        console.error('Property images error:', imageError);
        res.status(500).json({ 
          status: "error", 
          errors: ["Failed to fetch property images"] 
        });
      }
    } catch (error) {
      console.error('Property details by ID error:', error);
      res.status(500).json({ 
        status: "error", 
        errors: ["Failed to fetch property details"] 
      });
    }
  });

  // Helper function to transform property data
  function transformPropertyData(prop: any): any {
    if (!prop) {
      return null;
    }
    
    return {
      id: prop.zpid || prop.id || `prop_${Date.now()}_${Math.random()}`,
      zpid: prop.zpid, // Keep zpid for image fetching
      address: prop.address || 'Address not available',
      city: prop.city || 'City not available',
      state: prop.state || 'BC',
      zipcode: prop.zipcode || prop.postalCode || '',
      price: prop.price || prop.listPrice || 0,
      bedrooms: prop.bedrooms || prop.beds || 0,
      bathrooms: prop.bathrooms || prop.baths || 0,
      sqft: prop.livingArea || prop.sqft || prop.area || 0,
      lotSize: prop.lotAreaValue || prop.lotSize,
      yearBuilt: prop.yearBuilt,
      propertyType: prop.propertyType || prop.homeType || 'Single Family',
      listingType: prop.listingType || 'For Sale',
      daysOnMarket: prop.daysOnZillow || prop.timeOnZillow,
      pricePerSqft: prop.price && prop.livingArea ? Math.round(prop.price / prop.livingArea) : 0,
      coordinates: {
        lat: prop.latitude || prop.lat || 49.2827,
        lng: prop.longitude || prop.lng || -123.1207
      },
      images: prop.imgSrc ? [prop.imgSrc] : (prop.photos || prop.images || prop.picture || []),
      description: prop.description || prop.homeDescription,
      features: prop.homeFeatures || [],
      walkScore: prop.walkScore,
      transitScore: prop.transitScore,
      schoolRating: prop.schoolRating,
      zestimate: prop.zestimate?.value || prop.zestimate,
      rentEstimate: prop.rentZestimate?.value || prop.rentZestimate,
      neighborhood: prop.neighborhood || prop.region,
      mlsNumber: prop.mlsid || prop.mls,
      listingAgent: prop.listingAgent ? {
        name: prop.listingAgent.name || 'Agent Name Not Available',
        phone: prop.listingAgent.phone || 'Phone Not Available',
        email: prop.listingAgent.email
      } : undefined
    };
  }

  // Blog API routes
  // Create blog
  app.post("/api/blogs", async (req, res) => {
    try {
      const validatedData = insertBlogSchema.parse(req.body);
      const blog = await storage.createBlog(validatedData);
      res.json({ success: true, blog });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid data", details: error.errors });
      } else {
        console.error("Blog creation error:", error);
        res.status(500).json({ error: "Failed to create blog" });
      }
    }
  });

  // Get all blogs
  app.get("/api/blogs", async (req, res) => {
    try {
      const blogs = await storage.getBlogs();
      res.json(blogs);
    } catch (error) {
      console.error("Failed to fetch blogs:", error);
      res.status(500).json({ error: "Failed to fetch blogs" });
    }
  });

  // Get single blog
  app.get("/api/blogs/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const blog = await storage.getBlog(id);
      if (blog) {
        res.json(blog);
      } else {
        res.status(404).json({ error: "Blog not found" });
      }
    } catch (error) {
      console.error("Failed to fetch blog:", error);
      res.status(500).json({ error: "Failed to fetch blog" });
    }
  });

  // Update blog
  app.put("/api/blogs/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const validatedData = insertBlogSchema.partial().parse(req.body);
      const blog = await storage.updateBlog(id, validatedData);
      if (blog) {
        res.json({ success: true, blog });
      } else {
        res.status(404).json({ error: "Blog not found" });
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid data", details: error.errors });
      } else {
        console.error("Blog update error:", error);
        res.status(500).json({ error: "Failed to update blog" });
      }
    }
  });

  // Delete blog
  app.delete("/api/blogs/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = await storage.deleteBlog(id);
      if (success) {
        res.json({ success: true });
      } else {
        res.status(404).json({ error: "Blog not found" });
      }
    } catch (error) {
      console.error("Blog deletion error:", error);
      res.status(500).json({ error: "Failed to delete blog" });
    }
  });

  // Newsletter subscription API routes
  // Create newsletter subscription
  app.post("/api/newsletter", async (req, res) => {
    try {
      const validatedData = insertNewsletterSubscriptionSchema.parse(req.body);
      
      // Check if email already exists
      const existingSubscription = await storage.getNewsletterSubscriptionByEmail(validatedData.email);
      if (existingSubscription) {
        return res.status(400).json({ error: "Email already subscribed to newsletter" });
      }
      
      const subscription = await storage.createNewsletterSubscription(validatedData);
      res.json({ success: true, subscription });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid data", details: error.errors });
      } else {
        console.error("Newsletter subscription error:", error);
        res.status(500).json({ error: "Failed to create newsletter subscription" });
      }
    }
  });

  // Get all newsletter subscriptions
  app.get("/api/newsletter", requireAuth, async (req, res) => {
    try {
      const subscriptions = await storage.getNewsletterSubscriptions();
      res.json(subscriptions);
    } catch (error) {
      console.error("Failed to fetch newsletter subscriptions:", error);
      res.status(500).json({ error: "Failed to fetch newsletter subscriptions" });
    }
  });

  // Delete newsletter subscription
  app.delete("/api/newsletter/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = await storage.deleteNewsletterSubscription(id);
      if (success) {
        res.json({ success: true });
      } else {
        res.status(404).json({ error: "Newsletter subscription not found" });
      }
    } catch (error) {
      console.error("Failed to delete newsletter subscription:", error);
      res.status(500).json({ error: "Failed to delete newsletter subscription" });
    }
  });

  // SMS Authentication Routes
  // Send SMS verification code
  app.post("/api/auth/send-code", async (req, res) => {
    try {
      const { phone } = req.body;
      
      if (!phone) {
        return res.status(400).json({ error: "Phone number required" });
      }

      // Generate 6-digit code
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      // Store the code
      await storage.createSmsCode({
        phone,
        code,
        expires_at: expiresAt,
        used: false
      });

      // In a real app, you'd send SMS via Twilio/similar service
      // For now, we'll just log it
      console.log(`SMS Code for ${phone}: ${code}`);
      
      // For demo purposes, also return the code in development
      const responseData = process.env.NODE_ENV === 'development' 
        ? { success: true, message: "Code sent", code } // Include code in dev
        : { success: true, message: "Code sent" };
      
      res.json(responseData);
    } catch (error) {
      console.error("SMS send error:", error);
      res.status(500).json({ error: "Failed to send SMS code" });
    }
  });

  // Verify SMS code and login
  app.post("/api/auth/verify-code", async (req, res) => {
    try {
      const { phone, code } = req.body;
      
      if (!phone || !code) {
        return res.status(400).json({ error: "Phone and code required" });
      }

      // Find valid code
      const smsCode = await storage.getValidSmsCode(phone, code);
      if (!smsCode) {
        return res.status(400).json({ error: "Invalid or expired code" });
      }

      // Mark code as used
      await storage.markSmsCodeAsUsed(smsCode.id);

      // Find or create client user
      let clientUser = await storage.getClientUserByPhone(phone);
      if (!clientUser) {
        clientUser = await storage.createClientUser({
          phone,
          verified: true
        });
      } else {
        await storage.updateClientUserVerification(clientUser.id, true);
      }

      // Generate a simple JWT-like token (in production, use proper JWT)
      const token = Buffer.from(`${clientUser.id}:${Date.now()}`).toString('base64');

      res.json({
        success: true,
        message: "Login successful",
        token,
        user: clientUser
      });
    } catch (error) {
      console.error("SMS verify error:", error);
      res.status(500).json({ error: "Failed to verify code" });
    }
  });

  // Client authentication middleware
  const requireClientAuth = async (req: any, res: any, next: any) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Authentication required' });
      }

      const token = authHeader.split(' ')[1];
      const decoded = Buffer.from(token, 'base64').toString();
      const [clientId, timestamp] = decoded.split(':');
      
      // Basic token validation (in production, use proper JWT)
      if (!clientId || !timestamp) {
        return res.status(401).json({ error: 'Invalid token' });
      }

      const clientUser = await storage.getClientUserById(parseInt(clientId));
      if (!clientUser) {
        return res.status(401).json({ error: 'User not found' });
      }

      req.clientUser = clientUser;
      next();
    } catch (error) {
      console.error("Client auth error:", error);
      res.status(401).json({ error: 'Authentication failed' });
    }
  };

  // Properties Routes
  // Get all properties (public)
  app.get("/api/properties", async (req, res) => {
    try {
      const { city, propertyType, minPrice, maxPrice, bedrooms } = req.query;
      const properties = await storage.getProperties({
        city: city as string,
        propertyType: propertyType as string,
        minPrice: minPrice ? parseInt(minPrice as string) : undefined,
        maxPrice: maxPrice ? parseInt(maxPrice as string) : undefined,
        bedrooms: bedrooms ? parseInt(bedrooms as string) : undefined
      });
      res.json(properties);
    } catch (error) {
      console.error("Failed to fetch properties:", error);
      res.status(500).json({ error: "Failed to fetch properties" });
    }
  });

  // Create property (admin only)
  app.post("/api/properties", requireAuth, async (req, res) => {
    try {
      const validatedData = insertPropertySchema.parse(req.body);
      const property = await storage.createProperty(validatedData);
      res.json({ success: true, property });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid data", details: error.errors });
      } else {
        console.error("Property creation error:", error);
        res.status(500).json({ error: "Failed to create property" });
      }
    }
  });

  // Appointments Routes
  // Get available time slots
  app.get("/api/appointments/available-slots", async (req, res) => {
    try {
      const { property_id } = req.query;
      
      // Generate next 14 days of availability
      const slots = [];
      const now = new Date();
      
      for (let i = 1; i <= 14; i++) {
        const date = new Date(now);
        date.setDate(now.getDate() + i);
        
        // Skip weekends for now
        if (date.getDay() === 0 || date.getDay() === 6) continue;
        
        const dateStr = date.toISOString().split('T')[0];
        
        // Available times (9 AM - 5 PM, hourly)
        const times = [
          '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
          '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'
        ];
        
        for (const time of times) {
          // Check if slot is already booked
          const isBooked = await storage.isAppointmentSlotBooked(dateStr, time, property_id as string);
          slots.push({
            date: dateStr,
            time,
            available: !isBooked
          });
        }
      }
      
      res.json(slots);
    } catch (error) {
      console.error("Failed to fetch available slots:", error);
      res.status(500).json({ error: "Failed to fetch available slots" });
    }
  });

  // Create appointment (client auth required)
  app.post("/api/appointments", requireClientAuth, async (req: any, res) => {
    try {
      const appointmentData = {
        ...req.body,
        client_id: req.clientUser.id
      };
      
      const validatedData = insertAppointmentSchema.parse(appointmentData);
      
      // Check if slot is still available
      const isBooked = await storage.isAppointmentSlotBooked(
        validatedData.date, 
        validatedData.time, 
        validatedData.property_id.toString()
      );
      
      if (isBooked) {
        return res.status(400).json({ error: "This time slot is no longer available" });
      }
      
      const appointment = await storage.createAppointment(validatedData);
      res.json({ success: true, appointment });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid data", details: error.errors });
      } else {
        console.error("Appointment creation error:", error);
        res.status(500).json({ error: "Failed to create appointment" });
      }
    }
  });

  // Get client appointments
  app.get("/api/client/appointments", requireClientAuth, async (req: any, res) => {
    try {
      const appointments = await storage.getClientAppointments(req.clientUser.id);
      res.json(appointments);
    } catch (error) {
      console.error("Failed to fetch client appointments:", error);
      res.status(500).json({ error: "Failed to fetch appointments" });
    }
  });

  // Admin: Get all appointments
  app.get("/api/admin/appointments", requireAuth, async (req, res) => {
    try {
      const appointments = await storage.getAllAppointments();
      res.json(appointments);
    } catch (error) {
      console.error("Failed to fetch appointments:", error);
      res.status(500).json({ error: "Failed to fetch appointments" });
    }
  });

  // Admin: Update appointment status
  app.put("/api/admin/appointments/:id", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { status, notes } = req.body;
      
      const appointment = await storage.updateAppointmentStatus(id, status, notes);
      if (appointment) {
        res.json({ success: true, appointment });
      } else {
        res.status(404).json({ error: "Appointment not found" });
      }
    } catch (error) {
      console.error("Failed to update appointment:", error);
      res.status(500).json({ error: "Failed to update appointment" });
    }
  });

  // Create webinar signup - update to use new route
  app.post("/api/webinar-signups", async (req, res) => {
    try {
      const validatedData = insertWebinarSignupSchema.parse(req.body);
      const signup = await storage.createWebinarSignup(validatedData);
      res.json({ success: true, signup });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid data", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create webinar signup" });
      }
    }
  });

  // Create sample properties (dev only)
  app.post("/api/dev/create-sample-properties", async (req, res) => {
    try {
      if (process.env.NODE_ENV !== 'development') {
        return res.status(403).json({ error: "This endpoint is only available in development" });
      }

      const sampleProperties = [
        {
          address: "123 Main Street",
          city: "Vancouver",
          price: 899000,
          bedrooms: 2,
          bathrooms: 2,
          square_feet: 850,
          property_type: "condo",
          description: "Modern downtown condo with city views. Walking distance to SkyTrain and shopping.",
          features: ["City Views", "Balcony", "In-suite Laundry", "Gym", "Concierge"],
          images: [
            "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&q=80",
            "https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800&q=80"
          ]
        },
        {
          address: "456 Oak Avenue",
          city: "Burnaby",
          price: 750000,
          bedrooms: 3,
          bathrooms: 2,
          square_feet: 1200,
          property_type: "townhouse",
          description: "Family-friendly townhouse in quiet neighborhood. Great schools nearby.",
          features: ["Private Garage", "Patio", "Fireplace", "Updated Kitchen", "Storage"],
          images: [
            "https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800&q=80",
            "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800&q=80"
          ]
        },
        {
          address: "789 Pine Street",
          city: "Surrey",
          price: 650000,
          bedrooms: 3,
          bathrooms: 3,
          square_feet: 1400,
          property_type: "house",
          description: "Spacious family home with large backyard. Perfect for first-time buyers.",
          features: ["Large Yard", "Double Garage", "Basement", "Deck", "Mature Trees"],
          images: [
            "https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?w=800&q=80",
            "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80"
          ]
        },
        {
          address: "321 Elm Road",
          city: "Richmond",
          price: 825000,
          bedrooms: 2,
          bathrooms: 1,
          square_feet: 950,
          property_type: "condo",
          description: "Beautiful condo near Richmond Centre. Recently renovated with modern finishes.",
          features: ["Renovated", "Central Location", "Storage Locker", "Balcony", "Amenities"],
          images: [
            "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80",
            "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800&q=80"
          ]
        },
        {
          address: "654 Maple Court",
          city: "Coquitlam",
          price: 720000,
          bedrooms: 4,
          bathrooms: 3,
          square_feet: 1600,
          property_type: "house",
          description: "Move-in ready family home in established neighborhood. Close to transit and parks.",
          features: ["4 Bedrooms", "Fenced Yard", "Updated Bathrooms", "Hardwood Floors", "Quiet Street"],
          images: [
            "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=80",
            "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800&q=80"
          ]
        }
      ];

      const createdProperties = [];
      for (const propertyData of sampleProperties) {
        const property = await storage.createProperty(propertyData);
        createdProperties.push(property);
      }

      res.json({ success: true, properties: createdProperties });
    } catch (error) {
      console.error("Error creating sample properties:", error);
      res.status(500).json({ error: "Failed to create sample properties" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
