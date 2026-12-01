import { relations } from "drizzle-orm";
import {
  bigserial,
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";

/* -------------------------------------------------------------------------- */
/*                                    Enums                                   */
/* -------------------------------------------------------------------------- */

export const planTierEnum = pgEnum("plan_tier", ["STATIC", "ECOM_BASIC", "ECOM_PLUS", "ECOM_PRO"]);
export const subStatusEnum = pgEnum("sub_status", ["ACTIVE", "PAST_DUE", "CANCELED"]);
export const siteTypeEnum = pgEnum("site_type", ["STATIC", "ECOMMERCE"]);
export const animationPresetEnum = pgEnum("animation_preset", [
  "SUBTLE",
  "BOUNCY",
  "CINEMATIC",
  "NONE",
]);
export const domainTypeEnum = pgEnum("domain_type", ["SUBDOMAIN", "CUSTOM"]);
export const sslStatusEnum = pgEnum("ssl_status", ["PENDING", "ACTIVE", "FAILED"]);
export const checkoutModeEnum = pgEnum("checkout_mode", ["WHATSAPP", "GATEWAY"]);
export const paymentStatusEnum = pgEnum("payment_status", [
  "WA_INITIATED",
  "PENDING",
  "PAID",
  "FAILED",
  "REFUNDED",
]);
export const fulfillmentStatusEnum = pgEnum("fulfillment_status", [
  "NEW",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELED",
]);

/* -------------------------------------------------------------------------- */
/*                               JSONB value types                            */
/* -------------------------------------------------------------------------- */

// Relative import: drizzle-kit loads this file without the `@/` path alias.
export type { PaletteConfig, SectionsSchema } from "../types/template";
import type { PaletteConfig, SectionsSchema } from "../types/template";

export interface MerchantPaymentConfig {
  whatsappNumber?: string;
  gateway?: "RAZORPAY" | "STRIPE";
  /** Encrypted linked/connected account identifier. Never store plaintext. */
  encryptedAccountId?: string;
}

export interface ProductImage {
  url: string;
  alt?: string;
}

export interface ProductVariant {
  name: string; // e.g. "Size", "Color"
  options: string[];
}

/* -------------------------------------------------------------------------- */
/*                                   Tables                                   */
/* -------------------------------------------------------------------------- */

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: varchar("email", { length: 320 }).notNull(),
    passwordHash: text("password_hash").notNull(),
    fullName: varchar("full_name", { length: 255 }).notNull(),
    whatsappNumber: varchar("whatsapp_number", { length: 32 }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("users_email_uidx").on(t.email)],
);

export const subscriptions = pgTable(
  "subscriptions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    planTier: planTierEnum("plan_tier").notNull().default("STATIC"),
    status: subStatusEnum("status").notNull().default("ACTIVE"),
    providerSubId: varchar("provider_sub_id", { length: 255 }),
    currentPeriodEnd: timestamp("current_period_end", { withTimezone: true }),
  },
  (t) => [
    uniqueIndex("subscriptions_user_uidx").on(t.userId),
    index("subscriptions_provider_sub_idx").on(t.providerSubId),
  ],
);

export const templates = pgTable(
  "templates",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: varchar("slug", { length: 100 }).notNull(),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description").notNull().default(""),
    category: siteTypeEnum("category").notNull(),
    animationPreset: animationPresetEnum("animation_preset").notNull().default("SUBTLE"),
    defaultPaletteId: varchar("default_palette_id", { length: 64 })
      .notNull()
      .default("slate-minimal"),
    previewImage: text("preview_image"),
    defaultSchema: jsonb("default_schema").$type<SectionsSchema>().notNull(),
    version: integer("version").notNull().default(1),
  },
  (t) => [uniqueIndex("templates_slug_uidx").on(t.slug)],
);

export const sites = pgTable(
  "sites",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ownerId: uuid("owner_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 255 }).notNull(),
    siteType: siteTypeEnum("site_type").notNull().default("STATIC"),
    // Circular reference with site_versions; set null if the version row is ever removed.
    publishedVersionId: uuid("published_version_id").references(
      (): AnyPgColumn => siteVersions.id,
      { onDelete: "set null" },
    ),
    merchantPaymentConfig: jsonb("merchant_payment_config").$type<MerchantPaymentConfig>(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("sites_owner_idx").on(t.ownerId)],
);

export const siteVersions = pgTable(
  "site_versions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    siteId: uuid("site_id")
      .notNull()
      .references(() => sites.id, { onDelete: "cascade" }),
    templateId: uuid("template_id")
      .notNull()
      .references(() => templates.id),
    versionNumber: integer("version_number").notNull(),
    paletteConfig: jsonb("palette_config").$type<PaletteConfig>().notNull(),
    sectionsSchema: jsonb("sections_schema").$type<SectionsSchema>().notNull(),
    isPublished: boolean("is_published").notNull().default(false),
    createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("site_versions_site_version_uidx").on(t.siteId, t.versionNumber),
    index("site_versions_site_published_idx").on(t.siteId, t.isPublished),
    index("site_versions_template_idx").on(t.templateId),
  ],
);

export const domains = pgTable(
  "domains",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    siteId: uuid("site_id")
      .notNull()
      .references(() => sites.id, { onDelete: "cascade" }),
    hostname: varchar("hostname", { length: 255 }).notNull(),
    domainType: domainTypeEnum("domain_type").notNull().default("SUBDOMAIN"),
    sslStatus: sslStatusEnum("ssl_status").notNull().default("PENDING"),
    cfCustomHostnameId: varchar("cf_custom_hostname_id", { length: 255 }),
  },
  (t) => [
    uniqueIndex("domains_hostname_uidx").on(t.hostname),
    index("domains_site_idx").on(t.siteId),
  ],
);

export const products = pgTable(
  "products",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    siteId: uuid("site_id")
      .notNull()
      .references(() => sites.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 255 }).notNull(),
    slug: varchar("slug", { length: 255 }).notNull(),
    description: text("description"),
    pricePaise: integer("price_paise").notNull(),
    compareAtPricePaise: integer("compare_at_price_paise"),
    images: jsonb("images").$type<ProductImage[]>().notNull().default([]),
    variants: jsonb("variants").$type<ProductVariant[]>().notNull().default([]),
    stockCount: integer("stock_count").notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (t) => [
    uniqueIndex("products_site_slug_uidx").on(t.siteId, t.slug),
    index("products_site_active_idx").on(t.siteId, t.isActive, t.sortOrder),
  ],
);

export const orders = pgTable(
  "orders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    siteId: uuid("site_id")
      .notNull()
      .references(() => sites.id, { onDelete: "cascade" }),
    customerName: varchar("customer_name", { length: 255 }).notNull(),
    customerPhone: varchar("customer_phone", { length: 32 }).notNull(),
    customerAddress: text("customer_address").notNull(),
    totalPaise: integer("total_paise").notNull(),
    checkoutMode: checkoutModeEnum("checkout_mode").notNull().default("WHATSAPP"),
    paymentStatus: paymentStatusEnum("payment_status").notNull().default("WA_INITIATED"),
    fulfillmentStatus: fulfillmentStatusEnum("fulfillment_status").notNull().default("NEW"),
    /** Gateway order/payment id; unique when present to make webhooks idempotent. */
    providerOrderId: varchar("provider_order_id", { length: 255 }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("orders_site_created_idx").on(t.siteId, t.createdAt),
    index("orders_site_fulfillment_idx").on(t.siteId, t.fulfillmentStatus),
    uniqueIndex("orders_provider_order_uidx").on(t.providerOrderId),
  ],
);

export const orderItems = pgTable(
  "order_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    siteId: uuid("site_id")
      .notNull()
      .references(() => sites.id, { onDelete: "cascade" }),
    productId: uuid("product_id").references(() => products.id, { onDelete: "set null" }),
    titleSnapshot: varchar("title_snapshot", { length: 255 }).notNull(),
    unitPricePaise: integer("unit_price_paise").notNull(),
    quantity: integer("quantity").notNull(),
    selectedVariant: jsonb("selected_variant").$type<Record<string, string>>(),
  },
  (t) => [
    index("order_items_order_idx").on(t.orderId),
    index("order_items_site_idx").on(t.siteId),
    index("order_items_product_idx").on(t.productId),
  ],
);

export const auditLogs = pgTable(
  "audit_logs",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    siteId: uuid("site_id").references(() => sites.id, { onDelete: "set null" }),
    actorId: uuid("actor_id").references(() => users.id, { onDelete: "set null" }),
    action: varchar("action", { length: 100 }).notNull(),
    entityType: varchar("entity_type", { length: 100 }).notNull(),
    entityId: varchar("entity_id", { length: 255 }).notNull(),
    previousState: jsonb("previous_state"),
    newState: jsonb("new_state"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("audit_logs_site_created_idx").on(t.siteId, t.createdAt),
    index("audit_logs_entity_idx").on(t.entityType, t.entityId),
    index("audit_logs_actor_idx").on(t.actorId),
  ],
);

/* -------------------------------------------------------------------------- */
/*                                  Relations                                 */
/* -------------------------------------------------------------------------- */

export const usersRelations = relations(users, ({ one, many }) => ({
  subscription: one(subscriptions, {
    fields: [users.id],
    references: [subscriptions.userId],
  }),
  sites: many(sites),
}));

export const subscriptionsRelations = relations(subscriptions, ({ one }) => ({
  user: one(users, { fields: [subscriptions.userId], references: [users.id] }),
}));

export const sitesRelations = relations(sites, ({ one, many }) => ({
  owner: one(users, { fields: [sites.ownerId], references: [users.id] }),
  publishedVersion: one(siteVersions, {
    fields: [sites.publishedVersionId],
    references: [siteVersions.id],
    relationName: "publishedVersion",
  }),
  versions: many(siteVersions, { relationName: "siteVersions" }),
  domains: many(domains),
  products: many(products),
  orders: many(orders),
}));

export const siteVersionsRelations = relations(siteVersions, ({ one }) => ({
  site: one(sites, {
    fields: [siteVersions.siteId],
    references: [sites.id],
    relationName: "siteVersions",
  }),
  template: one(templates, { fields: [siteVersions.templateId], references: [templates.id] }),
}));

export const domainsRelations = relations(domains, ({ one }) => ({
  site: one(sites, { fields: [domains.siteId], references: [sites.id] }),
}));

export const productsRelations = relations(products, ({ one }) => ({
  site: one(sites, { fields: [products.siteId], references: [sites.id] }),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  site: one(sites, { fields: [orders.siteId], references: [sites.id] }),
  items: many(orderItems),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, { fields: [orderItems.orderId], references: [orders.id] }),
  product: one(products, { fields: [orderItems.productId], references: [products.id] }),
}));

export type User = typeof users.$inferSelect;
export type Subscription = typeof subscriptions.$inferSelect;
export type Template = typeof templates.$inferSelect;
export type Site = typeof sites.$inferSelect;
export type SiteVersion = typeof siteVersions.$inferSelect;
export type Domain = typeof domains.$inferSelect;
export type Product = typeof products.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;
export type AuditLog = typeof auditLogs.$inferSelect;
