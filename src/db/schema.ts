import {
  boolean,
  doublePrecision,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export interface ItemSpec {
  icon: string;
  label: string;
  value: string;
  accent: string;
}

export interface LendingRule {
  icon: string;
  title: string;
  description: string;
}

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name').notNull(),
  initials: text('initials').notNull(),
  major: text('major').notNull().default('Computer Science & Automation'),
  year: text('year').notNull().default('Junior'),
  homeHubId: text('home_hub_id').notNull().default('north-quad'),
  rating: doublePrecision('rating').notNull().default(4.9),
  loansCount: integer('loans_count').notNull().default(0),
  verified: boolean('verified').notNull().default(true),
  encryptedStudentVault: text('encrypted_student_vault'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const safeHubs = pgTable('safe_hubs', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  shortName: text('short_name').notNull(),
  zoneCode: text('zone_code').notNull(),
  building: text('building').notNull(),
  floorDetail: text('floor_detail').notNull(),
  hoursWeekday: text('hours_weekday').notNull(),
  hoursWeekend: text('hours_weekend').notNull(),
  distanceLabel: text('distance_label').notNull(),
  mapX: integer('map_x').notNull(),
  mapY: integer('map_y').notNull(),
});

export const items = pgTable('items', {
  id: text('id').primaryKey(),
  ownerUid: text('owner_uid').notNull(),
  ownerName: text('owner_name').notNull(),
  ownerInitials: text('owner_initials').notNull(),
  ownerMajor: text('owner_major').notNull(),
  ownerYear: text('owner_year').notNull(),
  ownerMemberSince: text('owner_member_since').notNull(),
  ownerRating: doublePrecision('owner_rating').notNull().default(4.9),
  ownerReviewsCount: integer('owner_reviews_count').notNull().default(1),
  ownerLoansCount: integer('owner_loans_count').notNull().default(1),
  ownerResponseTime: text('owner_response_time').notNull().default('< 1h'),
  title: text('title').notNull(),
  subtitle: text('subtitle').notNull(),
  description: text('description').notNull(),
  categoryId: text('category_id').notNull(),
  categoryBadge: text('category_badge').notNull(),
  department: text('department').notNull(),
  condition: text('condition').notNull(),
  conditionFilter: text('condition_filter').notNull(),
  sharingMode: text('sharing_mode').notNull(),
  priceRon: integer('price_ron').notNull().default(0),
  priceLabel: text('price_label').notNull(),
  modeBadgeLabel: text('mode_badge_label').notNull(),
  statusBadgeLabel: text('status_badge_label').notNull(),
  statusIcon: text('status_icon').notNull(),
  statusAccent: text('status_accent').notNull(),
  hubId: text('hub_id').notNull(),
  hubName: text('hub_name').notNull(),
  distanceMiles: doublePrecision('distance_miles').notNull().default(0.2),
  availableWindow: text('available_window').notNull(),
  imageUrl: text('image_url'),
  svgKey: text('svg_key'),
  specsJson: jsonb('specs_json').$type<ItemSpec[]>().notNull().default([]),
  conditionNotes: text('condition_notes').notNull(),
  lendingRulesJson: jsonb('lending_rules_json').$type<LendingRule[]>().notNull().default([]),
  savedCount: integer('saved_count').notNull().default(0),
  minDays: integer('min_days').notNull().default(1),
  depositHold: text('deposit_hold').notNull().default('0.00 RON (ID Verified)'),
  tagsJson: jsonb('tags_json').$type<string[]>().notNull().default([]),
  views: integer('views').notNull().default(1),
  boosted: boolean('boosted').notNull().default(false),
  status: text('status').notNull().default('available'),
  createdAtOrder: integer('created_at_order').notNull().default(100),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const borrowRequests = pgTable('borrow_requests', {
  id: text('id').primaryKey(),
  loanRef: text('loan_ref').notNull(),
  itemId: text('item_id').notNull(),
  borrowerUid: text('borrower_uid').notNull(),
  borrowerName: text('borrower_name').notNull(),
  borrowerMajor: text('borrower_major').notNull(),
  borrowerRating: doublePrecision('borrower_rating').notNull().default(4.9),
  borrowerLoans: integer('borrower_loans').notNull().default(1),
  ownerUid: text('owner_uid').notNull(),
  ownerName: text('owner_name').notNull(),
  ownerDepartment: text('owner_department').notNull(),
  ownerRating: doublePrecision('owner_rating').notNull().default(4.9),
  ownerLoans: integer('owner_loans').notNull().default(1),
  ownerResponse: text('owner_response').notNull(),
  itemTitle: text('item_title').notNull(),
  itemDescription: text('item_description').notNull(),
  imageUrl: text('image_url'),
  svgKey: text('svg_key'),
  status: text('status').notNull().default('pending'),
  datesLabel: text('dates_label').notNull(),
  pickupLocation: text('pickup_location').notNull(),
  pickupSlot: text('pickup_slot').notNull(),
  durationLabel: text('duration_label').notNull(),
  dueLabel: text('due_label').notNull(),
  progressPercent: integer('progress_percent').notNull().default(50),
  depositFree: boolean('deposit_free').notNull().default(true),
  encryptedPurposeNote: text('encrypted_purpose_note').notNull(),
  encryptedHandoffPin: text('encrypted_handoff_pin').notNull(),
  securityNote: text('security_note').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const drafts = pgTable('drafts', {
  id: text('id').primaryKey(),
  userUid: text('user_uid').notNull(),
  title: text('title').notNull(),
  category: text('category').notNull(),
  department: text('department').notNull(),
  condition: text('condition').notNull(),
  notes: text('notes').notNull(),
  sharingMode: text('sharing_mode').notNull(),
  price: text('price').notNull(),
  priceUnit: text('price_unit').notNull(),
  deposit: text('deposit').notNull(),
  availStart: text('avail_start').notNull(),
  availEnd: text('avail_end').notNull(),
  pickupLocation: text('pickup_location').notNull(),
  encryptedCustomRules: text('encrypted_custom_rules').notNull(),
  savedAt: text('saved_at').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const messages = pgTable('messages', {
  id: text('id').primaryKey(),
  senderUid: text('sender_uid').notNull(),
  recipientUid: text('recipient_uid').notNull(),
  peerKey: text('peer_key').notNull(),
  senderName: text('sender_name').notNull(),
  peerName: text('peer_name').notNull(),
  itemTitle: text('item_title').notNull(),
  encryptedBody: text('encrypted_body').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const savedItems = pgTable('saved_items', {
  id: serial('id').primaryKey(),
  userUid: text('user_uid').notNull(),
  itemId: text('item_id').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const notifications = pgTable('notifications', {
  id: text('id').primaryKey(),
  userUid: text('user_uid').notNull(),
  title: text('title').notNull(),
  body: text('body').notNull(),
  timeAgo: text('time_ago').notNull(),
  unread: boolean('unread').notNull().default(true),
  targetScreen: text('target_screen').notNull(),
  targetTab: text('target_tab'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const encryptedBlobs = pgTable('encrypted_blobs', {
  id: text('id').primaryKey(),
  ownerUid: text('owner_uid').notNull(),
  filename: text('filename').notNull(),
  mimeType: text('mime_type').notNull(),
  byteSize: integer('byte_size').notNull(),
  sha256: text('sha256').notNull(),
  encryptedPayload: text('encrypted_payload').notNull(),
  scope: text('scope').notNull().default('public_listing'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
