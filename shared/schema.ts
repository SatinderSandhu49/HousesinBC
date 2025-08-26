import { pgTable, text, serial, integer, boolean, timestamp, json, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const leads = pgTable("leads", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  webinar_optin: boolean("webinar_optin").default(false),
  source: text("source").notNull(), // 'landing', 'incentives', 'mortgage', 'pricing', 'blog'
  created_at: timestamp("created_at").defaultNow(),
});

export const webinar_signups = pgTable("webinar_signups", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  webinar_date: text("webinar_date").notNull(),
  created_at: timestamp("created_at").defaultNow(),
});

export const newsletter_subscriptions = pgTable("newsletter_subscriptions", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name"),
  subscribed: boolean("subscribed").default(true),
  source: text("source").notNull().default("blog"), // 'blog', 'landing', etc.
  created_at: timestamp("created_at").defaultNow(),
});

export const insertLeadSchema = createInsertSchema(leads).omit({
  id: true,
  created_at: true,
});

export const insertWebinarSignupSchema = createInsertSchema(webinar_signups).omit({
  id: true,
  created_at: true,
});

export const insertNewsletterSubscriptionSchema = createInsertSchema(newsletter_subscriptions).omit({
  id: true,
  created_at: true,
});

export type InsertLead = z.infer<typeof insertLeadSchema>;
export type Lead = typeof leads.$inferSelect;
export type InsertWebinarSignup = z.infer<typeof insertWebinarSignupSchema>;
export type WebinarSignup = typeof webinar_signups.$inferSelect;
export type InsertNewsletterSubscription = z.infer<typeof insertNewsletterSubscriptionSchema>;
export type NewsletterSubscription = typeof newsletter_subscriptions.$inferSelect;

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Neighborhoods table for Lower Mainland districts
export const neighborhoods = pgTable("neighborhoods", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  city: text("city").notNull(),
  district: text("district"),
  postalCodes: text("postal_codes").array(),
  coordinates: json("coordinates").$type<{ lat: number; lng: number }>(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertNeighborhoodSchema = createInsertSchema(neighborhoods).omit({
  id: true,
  createdAt: true,
});

export type InsertNeighborhood = z.infer<typeof insertNeighborhoodSchema>;
export type Neighborhood = typeof neighborhoods.$inferSelect;

// Blogs table for content management
export const blogs = pgTable("blogs", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  excerpt: text("excerpt"), // Short description for blog listing
  image_url: text("image_url"), // URL to blog featured image
  published: boolean("published").default(false),
  created_at: timestamp("created_at").defaultNow(),
  updated_at: timestamp("updated_at").defaultNow(),
});

export const insertBlogSchema = createInsertSchema(blogs).omit({
  id: true,
  created_at: true,
  updated_at: true,
});

export type InsertBlog = z.infer<typeof insertBlogSchema>;
export type Blog = typeof blogs.$inferSelect;

// Admin authentication table
export const admin_users = pgTable("admin_users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password_hash: text("password_hash").notNull(),
  created_at: timestamp("created_at").defaultNow(),
  updated_at: timestamp("updated_at").defaultNow(),
});

export const insertAdminUserSchema = createInsertSchema(admin_users).pick({
  username: true,
  password_hash: true,
});

export type InsertAdminUser = z.infer<typeof insertAdminUserSchema>;
export type AdminUser = typeof admin_users.$inferSelect;

// Client users table for SMS authentication
export const client_users = pgTable("client_users", {
  id: serial("id").primaryKey(),
  phone: text("phone").notNull().unique(),
  name: text("name"),
  email: text("email"),
  verified: boolean("verified").default(false),
  last_login: timestamp("last_login"),
  created_at: timestamp("created_at").defaultNow(),
  updated_at: timestamp("updated_at").defaultNow(),
});

// SMS verification codes table
export const sms_codes = pgTable("sms_codes", {
  id: serial("id").primaryKey(),
  phone: text("phone").notNull(),
  code: text("code").notNull(),
  expires_at: timestamp("expires_at").notNull(),
  used: boolean("used").default(false),
  created_at: timestamp("created_at").defaultNow(),
});

// Property listings table
export const properties = pgTable("properties", {
  id: serial("id").primaryKey(),
  mls_number: text("mls_number"),
  address: text("address").notNull(),
  city: text("city").notNull(),
  province: text("province").default("BC"),
  postal_code: text("postal_code"),
  price: integer("price").notNull(),
  bedrooms: integer("bedrooms"),
  bathrooms: integer("bathrooms"),
  square_feet: integer("square_feet"),
  property_type: text("property_type").notNull(), // 'house', 'condo', 'townhouse', etc.
  description: text("description"),
  features: text("features").array(),
  images: text("images").array(),
  listing_agent: text("listing_agent").default("Rida Kazmi"),
  status: text("status").default("active"), // 'active', 'sold', 'pending'
  coordinates: json("coordinates").$type<{ lat: number; lng: number }>(),
  created_at: timestamp("created_at").defaultNow(),
  updated_at: timestamp("updated_at").defaultNow(),
});

// Property viewings/appointments table
export const appointments = pgTable("appointments", {
  id: serial("id").primaryKey(),
  client_id: integer("client_id").references(() => client_users.id).notNull(),
  property_id: integer("property_id").references(() => properties.id).notNull(),
  date: text("date").notNull(),
  time: text("time").notNull(),
  status: text("status").default("scheduled"), // 'scheduled', 'completed', 'cancelled', 'no-show'
  notes: text("notes"),
  client_name: text("client_name").notNull(),
  client_phone: text("client_phone").notNull(),
  client_email: text("client_email"),
  created_at: timestamp("created_at").defaultNow(),
  updated_at: timestamp("updated_at").defaultNow(),
});

export const insertClientUserSchema = createInsertSchema(client_users).omit({
  id: true,
  created_at: true,
  updated_at: true,
  last_login: true,
});

export const insertSmsCodeSchema = createInsertSchema(sms_codes).omit({
  id: true,
  created_at: true,
});

export const insertPropertySchema = createInsertSchema(properties).omit({
  id: true,
  created_at: true,
  updated_at: true,
});

export const insertAppointmentSchema = createInsertSchema(appointments).omit({
  id: true,
  created_at: true,
  updated_at: true,
});

export type InsertClientUser = z.infer<typeof insertClientUserSchema>;
export type ClientUser = typeof client_users.$inferSelect;
export type InsertSmsCode = z.infer<typeof insertSmsCodeSchema>;
export type SmsCode = typeof sms_codes.$inferSelect;
export type InsertProperty = z.infer<typeof insertPropertySchema>;
export type Property = typeof properties.$inferSelect;
export type InsertAppointment = z.infer<typeof insertAppointmentSchema>;
export type Appointment = typeof appointments.$inferSelect;
