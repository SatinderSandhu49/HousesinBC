import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { eq, and, sql, desc, gte, lte, ne } from "drizzle-orm";
import { 
  leads, webinar_signups, blogs, users, newsletter_subscriptions, admin_users, 
  client_users, sms_codes, properties, appointments,
  type Lead, type InsertLead, type WebinarSignup, type InsertWebinarSignup, 
  type User, type InsertUser, type Blog, type InsertBlog, 
  type NewsletterSubscription, type InsertNewsletterSubscription, 
  type AdminUser, type InsertAdminUser, type ClientUser, type InsertClientUser,
  type SmsCode, type InsertSmsCode, type Property, type InsertProperty,
  type Appointment, type InsertAppointment
} from "@shared/schema";

const connection = neon(process.env.DATABASE_URL!);
const db = drizzle(connection);

export interface IStorage {
  // User management
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Lead management
  createLead(lead: InsertLead): Promise<Lead>;
  getLeads(): Promise<Lead[]>;
  getLeadsBySource(source: string): Promise<Lead[]>;
  deleteLead(id: number): Promise<boolean>;
  
  // Webinar management
  createWebinarSignup(signup: InsertWebinarSignup): Promise<WebinarSignup>;
  getWebinarSignups(): Promise<WebinarSignup[]>;
  deleteWebinarSignup(id: number): Promise<boolean>;
  
  // Blog management
  createBlog(blog: InsertBlog): Promise<Blog>;
  getBlogs(): Promise<Blog[]>;
  getBlog(id: number): Promise<Blog | undefined>;
  updateBlog(id: number, blog: Partial<InsertBlog>): Promise<Blog | undefined>;
  deleteBlog(id: number): Promise<boolean>;
  
  // Newsletter subscription management
  createNewsletterSubscription(subscription: InsertNewsletterSubscription): Promise<NewsletterSubscription>;
  getNewsletterSubscriptions(): Promise<NewsletterSubscription[]>;
  getNewsletterSubscriptionByEmail(email: string): Promise<NewsletterSubscription | undefined>;
  deleteNewsletterSubscription(id: number): Promise<boolean>;
  
  // Admin authentication
  getAdminByUsername(username: string): Promise<AdminUser | undefined>;
  createAdmin(admin: InsertAdminUser): Promise<AdminUser>;
  updateAdminPassword(username: string, passwordHash: string): Promise<boolean>;
  
  // Client user management
  getClientUserById(id: number): Promise<ClientUser | undefined>;
  getClientUserByPhone(phone: string): Promise<ClientUser | undefined>;
  createClientUser(clientUser: InsertClientUser): Promise<ClientUser>;
  updateClientUserVerification(id: number, verified: boolean): Promise<boolean>;
  
  // SMS code management
  createSmsCode(smsCode: InsertSmsCode): Promise<SmsCode>;
  getValidSmsCode(phone: string, code: string): Promise<SmsCode | undefined>;
  markSmsCodeAsUsed(id: number): Promise<boolean>;
  
  // Property management
  getProperties(filters: PropertyFilters): Promise<Property[]>;
  getProperty(id: number): Promise<Property | undefined>;
  createProperty(property: InsertProperty): Promise<Property>;
  updateProperty(id: number, property: Partial<InsertProperty>): Promise<Property | undefined>;
  deleteProperty(id: number): Promise<boolean>;
  
  // Appointment management
  createAppointment(appointment: InsertAppointment): Promise<Appointment>;
  getClientAppointments(clientId: number): Promise<AppointmentWithProperty[]>;
  getAllAppointments(): Promise<AppointmentWithProperty[]>;
  updateAppointmentStatus(id: number, status: string, notes?: string): Promise<Appointment | undefined>;
  isAppointmentSlotBooked(date: string, time: string, propertyId: string): Promise<boolean>;
}

export interface PropertyFilters {
  city?: string;
  propertyType?: string;
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number;
}

export interface AppointmentWithProperty extends Appointment {
  property: {
    id: number;
    address: string;
    city: string;
    price: number;
    images: string[];
  };
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  async createLead(insertLead: InsertLead): Promise<Lead> {
    const result = await db.insert(leads).values(insertLead).returning();
    return result[0];
  }

  async getLeads(): Promise<Lead[]> {
    return await db.select().from(leads).orderBy(desc(leads.created_at));
  }

  async getLeadsBySource(source: string): Promise<Lead[]> {
    return await db.select().from(leads).where(eq(leads.source, source)).orderBy(desc(leads.created_at));
  }

  async deleteLead(id: number): Promise<boolean> {
    const result = await db.delete(leads).where(eq(leads.id, id));
    return result.rowCount > 0;
  }

  async createWebinarSignup(insertWebinarSignup: InsertWebinarSignup): Promise<WebinarSignup> {
    const result = await db.insert(webinar_signups).values(insertWebinarSignup).returning();
    return result[0];
  }

  async getWebinarSignups(): Promise<WebinarSignup[]> {
    return await db.select().from(webinar_signups).orderBy(desc(webinar_signups.created_at));
  }

  async deleteWebinarSignup(id: number): Promise<boolean> {
    const result = await db.delete(webinar_signups).where(eq(webinar_signups.id, id));
    return result.rowCount > 0;
  }

  async createBlog(insertBlog: InsertBlog): Promise<Blog> {
    const result = await db.insert(blogs).values(insertBlog).returning();
    return result[0];
  }

  async getBlogs(): Promise<Blog[]> {
    return await db.select().from(blogs).orderBy(desc(blogs.created_at));
  }

  async getBlog(id: number): Promise<Blog | undefined> {
    const result = await db.select().from(blogs).where(eq(blogs.id, id)).limit(1);
    return result[0];
  }

  async updateBlog(id: number, blog: Partial<InsertBlog>): Promise<Blog | undefined> {
    const result = await db.update(blogs).set(blog).where(eq(blogs.id, id)).returning();
    return result[0];
  }

  async deleteBlog(id: number): Promise<boolean> {
    const result = await db.delete(blogs).where(eq(blogs.id, id));
    return result.rowCount > 0;
  }

  async createNewsletterSubscription(insertNewsletterSubscription: InsertNewsletterSubscription): Promise<NewsletterSubscription> {
    const result = await db.insert(newsletter_subscriptions).values(insertNewsletterSubscription).returning();
    return result[0];
  }

  async getNewsletterSubscriptions(): Promise<NewsletterSubscription[]> {
    return await db.select().from(newsletter_subscriptions).orderBy(desc(newsletter_subscriptions.created_at));
  }

  async getNewsletterSubscriptionByEmail(email: string): Promise<NewsletterSubscription | undefined> {
    const result = await db.select().from(newsletter_subscriptions).where(eq(newsletter_subscriptions.email, email)).limit(1);
    return result[0];
  }

  async deleteNewsletterSubscription(id: number): Promise<boolean> {
    const result = await db.delete(newsletter_subscriptions).where(eq(newsletter_subscriptions.id, id));
    return result.rowCount > 0;
  }

  async getAdminByUsername(username: string): Promise<AdminUser | undefined> {
    const result = await db.select().from(admin_users).where(eq(admin_users.username, username)).limit(1);
    return result[0];
  }

  async createAdmin(insertAdmin: InsertAdminUser): Promise<AdminUser> {
    const result = await db.insert(admin_users).values(insertAdmin).returning();
    return result[0];
  }

  async updateAdminPassword(username: string, passwordHash: string): Promise<boolean> {
    const result = await db.update(admin_users)
      .set({ password_hash: passwordHash, updated_at: new Date() })
      .where(eq(admin_users.username, username));
    return result.rowCount > 0;
  }

  // Client user methods
  async getClientUserById(id: number): Promise<ClientUser | undefined> {
    const result = await db.select().from(client_users).where(eq(client_users.id, id)).limit(1);
    return result[0];
  }

  async getClientUserByPhone(phone: string): Promise<ClientUser | undefined> {
    const result = await db.select().from(client_users).where(eq(client_users.phone, phone)).limit(1);
    return result[0];
  }

  async createClientUser(insertClientUser: InsertClientUser): Promise<ClientUser> {
    const result = await db.insert(client_users).values(insertClientUser).returning();
    return result[0];
  }

  async updateClientUserVerification(id: number, verified: boolean): Promise<boolean> {
    const result = await db.update(client_users)
      .set({ verified, last_login: new Date(), updated_at: new Date() })
      .where(eq(client_users.id, id));
    return result.rowCount > 0;
  }

  // SMS code methods
  async createSmsCode(insertSmsCode: InsertSmsCode): Promise<SmsCode> {
    const result = await db.insert(sms_codes).values(insertSmsCode).returning();
    return result[0];
  }

  async getValidSmsCode(phone: string, code: string): Promise<SmsCode | undefined> {
    const now = new Date();
    const result = await db.select().from(sms_codes)
      .where(
        and(
          eq(sms_codes.phone, phone),
          eq(sms_codes.code, code),
          eq(sms_codes.used, false),
          gte(sms_codes.expires_at, now)
        )
      )
      .limit(1);
    return result[0];
  }

  async markSmsCodeAsUsed(id: number): Promise<boolean> {
    const result = await db.update(sms_codes)
      .set({ used: true })
      .where(eq(sms_codes.id, id));
    return result.rowCount > 0;
  }

  // Property methods
  async getProperties(filters: PropertyFilters): Promise<Property[]> {
    let query = db.select().from(properties).where(eq(properties.status, 'active'));

    if (filters.city) {
      query = query.where(eq(properties.city, filters.city));
    }
    if (filters.propertyType) {
      query = query.where(eq(properties.property_type, filters.propertyType));
    }
    if (filters.minPrice) {
      query = query.where(gte(properties.price, filters.minPrice));
    }
    if (filters.maxPrice) {
      query = query.where(lte(properties.price, filters.maxPrice));
    }
    if (filters.bedrooms) {
      query = query.where(gte(properties.bedrooms, filters.bedrooms));
    }

    return await query.orderBy(desc(properties.created_at));
  }

  async getProperty(id: number): Promise<Property | undefined> {
    const result = await db.select().from(properties).where(eq(properties.id, id)).limit(1);
    return result[0];
  }

  async createProperty(insertProperty: InsertProperty): Promise<Property> {
    const result = await db.insert(properties).values(insertProperty).returning();
    return result[0];
  }

  async updateProperty(id: number, property: Partial<InsertProperty>): Promise<Property | undefined> {
    const result = await db.update(properties).set(property).where(eq(properties.id, id)).returning();
    return result[0];
  }

  async deleteProperty(id: number): Promise<boolean> {
    const result = await db.delete(properties).where(eq(properties.id, id));
    return result.rowCount > 0;
  }

  // Appointment methods
  async createAppointment(insertAppointment: InsertAppointment): Promise<Appointment> {
    const result = await db.insert(appointments).values(insertAppointment).returning();
    return result[0];
  }

  async getClientAppointments(clientId: number): Promise<AppointmentWithProperty[]> {
    const result = await db
      .select({
        id: appointments.id,
        client_id: appointments.client_id,
        property_id: appointments.property_id,
        date: appointments.date,
        time: appointments.time,
        status: appointments.status,
        notes: appointments.notes,
        client_name: appointments.client_name,
        client_phone: appointments.client_phone,
        client_email: appointments.client_email,
        created_at: appointments.created_at,
        updated_at: appointments.updated_at,
        property: {
          id: properties.id,
          address: properties.address,
          city: properties.city,
          price: properties.price,
          images: properties.images
        }
      })
      .from(appointments)
      .innerJoin(properties, eq(appointments.property_id, properties.id))
      .where(eq(appointments.client_id, clientId))
      .orderBy(desc(appointments.created_at));

    return result as AppointmentWithProperty[];
  }

  async getAllAppointments(): Promise<AppointmentWithProperty[]> {
    const result = await db
      .select({
        id: appointments.id,
        client_id: appointments.client_id,
        property_id: appointments.property_id,
        date: appointments.date,
        time: appointments.time,
        status: appointments.status,
        notes: appointments.notes,
        client_name: appointments.client_name,
        client_phone: appointments.client_phone,
        client_email: appointments.client_email,
        created_at: appointments.created_at,
        updated_at: appointments.updated_at,
        property: {
          id: properties.id,
          address: properties.address,
          city: properties.city,
          price: properties.price,
          images: properties.images
        }
      })
      .from(appointments)
      .innerJoin(properties, eq(appointments.property_id, properties.id))
      .orderBy(desc(appointments.created_at));

    return result as AppointmentWithProperty[];
  }

  async updateAppointmentStatus(id: number, status: string, notes?: string): Promise<Appointment | undefined> {
    const updateData: any = { status, updated_at: new Date() };
    if (notes !== undefined) {
      updateData.notes = notes;
    }
    
    const result = await db.update(appointments)
      .set(updateData)
      .where(eq(appointments.id, id))
      .returning();
    return result[0];
  }

  async isAppointmentSlotBooked(date: string, time: string, propertyId: string): Promise<boolean> {
    const result = await db
      .select({ count: sql<number>`count(*)` })
      .from(appointments)
      .where(
        and(
          eq(appointments.date, date),
          eq(appointments.time, time),
          eq(appointments.property_id, parseInt(propertyId)),
          ne(appointments.status, 'cancelled')
        )
      );
    
    return result[0].count > 0;
  }
}

export const storage: IStorage = new DatabaseStorage();