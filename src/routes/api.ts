import crypto from 'node:crypto';
import { Router, Response } from 'express';
import { and, desc, eq, or, sql } from 'drizzle-orm';
import { db } from '../db/index.ts';
import {
  borrowRequests,
  drafts,
  encryptedBlobs,
  items,
  messages,
  notifications,
  safeHubs,
  savedItems,
  users,
} from '../db/schema.ts';
import { ensureSeedData } from '../db/seed.ts';
import { getOrCreateUser, readUserVault, updateUserVault } from '../db/users.ts';
import { AuthRequest, optionalAuth, requireAuth } from '../middleware/auth.ts';
import { decryptBuffer, decryptText, encryptBuffer, encryptText } from '../lib/crypto.ts';

const router = Router();

const ALLOWED_UPLOAD_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp', 'application/pdf']);
const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB

function cleanStr(val: unknown, maxLen: number, fallback = ''): string {
  if (typeof val !== 'string') return fallback;
  return val.trim().slice(0, maxLen);
}

function isSafeMediaUrl(url: string | null | undefined): boolean {
  if (!url) return true;
  if (url.startsWith('/assets/') || url.startsWith('/api/storage/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function serializeItem(row: typeof items.$inferSelect) {
  return {
    id: row.id,
    ownerUid: row.ownerUid,
    title: row.title,
    subtitle: row.subtitle,
    description: row.description,
    categoryId: row.categoryId,
    categoryBadge: row.categoryBadge,
    department: row.department,
    condition: row.condition,
    conditionFilter: row.conditionFilter,
    sharingMode: row.sharingMode as 'lend' | 'rent' | 'give',
    priceRon: row.priceRon,
    priceLabel: row.priceLabel,
    modeBadgeLabel: row.modeBadgeLabel,
    statusBadgeLabel: row.statusBadgeLabel,
    statusIcon: row.statusIcon,
    statusAccent: row.statusAccent,
    hubId: row.hubId,
    hubName: row.hubName,
    distanceMiles: row.distanceMiles,
    availableWindow: row.availableWindow,
    imageUrl: row.imageUrl ?? undefined,
    svgKey: row.svgKey ?? undefined,
    owner: {
      name: row.ownerName,
      initials: row.ownerInitials,
      major: row.ownerMajor,
      year: row.ownerYear,
      memberSince: row.ownerMemberSince,
      rating: row.ownerRating,
      reviewsCount: row.ownerReviewsCount,
      loansCount: row.ownerLoansCount,
      responseTime: row.ownerResponseTime,
      onTimeRate: '100% On-Time Return Rate',
      incidents: 0,
      avatarBgClass: 'bg-primary/10',
      avatarTextClass: 'text-primary',
      otherListingsCount: 2,
    },
    specs: row.specsJson,
    conditionNotes: row.conditionNotes,
    lendingRules: row.lendingRulesJson,
    savedCount: row.savedCount,
    minDays: row.minDays,
    depositHold: row.depositHold,
    tags: row.tagsJson,
    views: row.views,
    boosted: row.boosted,
    status: row.status,
    createdAtOrder: row.createdAtOrder,
  };
}

function serializeBorrow(row: typeof borrowRequests.$inferSelect) {
  return {
    id: row.id,
    loanRef: row.loanRef,
    itemId: row.itemId,
    borrowerUid: row.borrowerUid,
    borrowerName: row.borrowerName,
    borrowerMajor: row.borrowerMajor,
    borrowerRating: row.borrowerRating,
    borrowerLoans: row.borrowerLoans,
    ownerUid: row.ownerUid,
    ownerName: row.ownerName,
    ownerDepartment: row.ownerDepartment,
    ownerRating: row.ownerRating,
    ownerLoans: row.ownerLoans,
    ownerResponse: row.ownerResponse,
    itemTitle: row.itemTitle,
    itemDescription: row.itemDescription,
    imageUrl: row.imageUrl ?? undefined,
    svgKey: row.svgKey ?? undefined,
    status: row.status,
    datesLabel: row.datesLabel,
    pickupLocation: row.pickupLocation,
    pickupSlot: row.pickupSlot,
    durationLabel: row.durationLabel,
    dueLabel: row.dueLabel,
    progressPercent: row.progressPercent,
    depositFree: row.depositFree,
    purposeNote: decryptText(row.encryptedPurposeNote, ''),
    handoffPin: decryptText(row.encryptedHandoffPin, '4829'),
    securityNote: row.securityNote,
    requestedAgo: formatRelativeTime(row.createdAt),
    encryptedAtRest: true,
  };
}

function formatRelativeTime(date: Date): string {
  const diffMs = Math.max(0, Date.now() - date.getTime());
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

// Health check
router.get('/health', (_req, res: Response) => {
  res.json({ status: 'ok', service: 'neednear-api', encryption: 'AES-256-GCM' });
});

// Safe Hubs (public)
router.get('/hubs', async (_req, res: Response) => {
  try {
    await ensureSeedData();
    const hubs = await db.select().from(safeHubs);
    res.json({ hubs });
  } catch (error) {
    console.error('GET /api/hubs error:', error);
    res.status(500).json({ error: 'Unable to load campus safe hubs.' });
  }
});

// Marketplace Items (public read, optional auth for saved flags)
router.get('/items', optionalAuth, async (req: AuthRequest, res: Response) => {
  try {
    await ensureSeedData();
    const allItems = await db.select().from(items).orderBy(desc(items.createdAtOrder), desc(items.createdAt));

    let savedIds: string[] = [];
    if (req.user) {
      const savedRows = await db
        .select({ itemId: savedItems.itemId })
        .from(savedItems)
        .where(eq(savedItems.userUid, req.user.uid));
      savedIds = savedRows.map((r) => r.itemId);
    }

    res.json({
      items: allItems.map(serializeItem),
      savedIds,
    });
  } catch (error) {
    console.error('GET /api/items error:', error);
    res.status(500).json({ error: 'Unable to load campus items.' });
  }
});

router.get('/items/:id', async (req: AuthRequest, res: Response) => {
  try {
    await ensureSeedData();
    const itemId = cleanStr(req.params.id, 100);
    if (!itemId) return res.status(400).json({ error: 'Invalid item id.' });

    const rows = await db.select().from(items).where(eq(items.id, itemId)).limit(1);
    if (rows.length === 0) return res.status(404).json({ error: 'Item not found.' });

    await db
      .update(items)
      .set({ views: sql`${items.views} + 1` })
      .where(eq(items.id, itemId));

    res.json({ item: serializeItem(rows[0]) });
  } catch (error) {
    console.error('GET /api/items/:id error:', error);
    res.status(500).json({ error: 'Unable to load item details.' });
  }
});

// Publish a new listing (Auth required)
router.post('/items', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    await ensureSeedData();
    const uid = req.user!.uid;
    const [profile] = await db.select().from(users).where(eq(users.uid, uid)).limit(1);

    const title = cleanStr(req.body.title, 140);
    const description = cleanStr(req.body.description || req.body.notes, 2000);
    const categoryRaw = cleanStr(req.body.category || req.body.categoryId, 60, 'Books & Notes');
    const department = cleanStr(req.body.department, 50, 'CAMPUS');
    const condition = cleanStr(req.body.condition, 40, 'Like New');
    const sharingModeRaw = cleanStr(req.body.sharingMode, 16, 'lend');
    const sharingMode = ['lend', 'rent', 'give'].includes(sharingModeRaw) ? sharingModeRaw : 'lend';
    const priceNum = Math.max(0, Math.min(500, Number(req.body.priceRon ?? req.body.price ?? 0) || 0));
    const priceUnit = cleanStr(req.body.priceUnit, 30, 'per day');
    const pickupLocation = cleanStr(req.body.pickupLocation, 140, 'Student Union Info Desk');
    const customRules = cleanStr(req.body.customRules, 500);
    const imageUrl = cleanStr(req.body.imageUrl, 300) || null;
    const svgKey = cleanStr(req.body.svgKey, 40) || null;

    if (title.length < 3 || description.length < 5) {
      return res.status(400).json({ error: 'Title and description are required.' });
    }
    if (!isSafeMediaUrl(imageUrl)) {
      return res.status(400).json({ error: 'Invalid image URL protocol.' });
    }

    const categoryMap: Record<string, { id: string; badge: string }> = {
      'Books & Notes': { id: 'textbooks', badge: 'Textbooks' },
      'Electronics & Tech': { id: 'calculators', badge: 'Tech & Calc' },
      'Lab & Sci Supplies': { id: 'lab', badge: 'Lab Gear' },
      'Sports & Rec': { id: 'sports', badge: 'Sports' },
      'Creative & Media': { id: 'media', badge: 'Creative' },
      'Dorm Essentials': { id: 'dorm', badge: 'Dorm Gear' },
    };
    const mappedCat = categoryMap[categoryRaw] || {
      id: ['textbooks', 'calculators', 'lab', 'sports', 'media', 'dorm'].includes(categoryRaw)
        ? categoryRaw
        : 'textbooks',
      badge: categoryRaw,
    };

    const hubs = await db.select().from(safeHubs);
    const matchedHub =
      hubs.find(
        (h) =>
          pickupLocation.toLowerCase().includes(h.shortName.toLowerCase()) ||
          pickupLocation.toLowerCase().includes(h.name.toLowerCase()) ||
          h.id === req.body.hubId
      ) || hubs[1] || hubs[0];

    const priceLabel =
      sharingMode === 'give'
        ? 'Give Away (Free)'
        : sharingMode === 'rent'
          ? `${priceNum} RON / ${priceUnit.replace('per ', '')}`
          : 'Free Lend (7 days)';

    const itemId = `item-${crypto.randomUUID().slice(0, 12)}`;
    const newRow = {
      id: itemId,
      ownerUid: uid,
      ownerName: profile?.displayName || 'Campus Peer',
      ownerInitials: profile?.initials || 'CP',
      ownerMajor: profile?.major || 'Computer Science & Automation',
      ownerYear: profile?.year || 'Junior',
      ownerMemberSince: 'Oct 2024',
      ownerRating: profile?.rating || 4.9,
      ownerReviewsCount: Math.max(1, profile?.loansCount || 1),
      ownerLoansCount: Math.max(1, profile?.loansCount || 1),
      ownerResponseTime: '< 1h',
      title,
      subtitle: cleanStr(req.body.subtitle, 180) || `${department} · Verified peer listing`,
      description,
      categoryId: mappedCat.id,
      categoryBadge: mappedCat.badge,
      department,
      condition,
      conditionFilter: condition.toLowerCase().includes('good') ? 'Good (Minor wear)' : 'Like New (Mint)',
      sharingMode,
      priceRon: sharingMode === 'rent' ? priceNum : 0,
      priceLabel,
      modeBadgeLabel: sharingMode === 'give' ? 'Keep It Forever' : priceLabel,
      statusBadgeLabel: 'Available Now',
      statusIcon: sharingMode === 'give' ? 'volunteer_activism' : 'flash_on',
      statusAccent: sharingMode === 'give' ? 'tertiary' : 'secondary',
      hubId: matchedHub ? matchedHub.id : 'student-union',
      hubName: matchedHub ? matchedHub.name : pickupLocation,
      distanceMiles: 0.18,
      availableWindow: cleanStr(req.body.availableWindow, 80, 'Available this semester'),
      imageUrl: imageUrl || (!svgKey ? '/assets/images/laptop_riser.jpg' : null),
      svgKey,
      specsJson: [
        { icon: 'verified_user', label: 'Condition', value: condition, accent: 'primary' },
        { icon: 'school', label: 'Department', value: department, accent: 'primary' },
        { icon: 'pin_drop', label: 'Safe Hub', value: matchedHub?.zoneCode || 'POLI-N01', accent: 'secondary' },
        { icon: 'security', label: 'Escrow', value: 'Student ID + QR', accent: 'tertiary' },
      ],
      conditionNotes: `“${description.slice(0, 260)}”`,
      lendingRulesJson: [
        {
          icon: 'pin_drop',
          title: 'Campus Safe Hub Handoff',
          description: `Meet at ${matchedHub?.name || pickupLocation} with NeedNear QR pass.`,
        },
        ...(customRules
          ? [{ icon: 'rule', title: 'Owner Care Note', description: customRules }]
          : [{ icon: 'verified_user', title: 'ID Verified', description: 'Standard university ID verification required at handoff.' }]),
      ],
      savedCount: 0,
      minDays: 1,
      depositHold: cleanStr(req.body.deposit, 40, '0.00 RON (ID Verified)'),
      tagsJson: sharingMode === 'rent' ? ['Due for Midterms'] : ['Free Lend (100%)'],
      views: 1,
      boosted: false,
      status: 'available',
      createdAtOrder: Math.floor(Date.now() / 1000),
    };

    const [inserted] = await db.insert(items).values(newRow).returning();

    await db.insert(notifications).values({
      id: `notif-${crypto.randomUUID().slice(0, 10)}`,
      userUid: uid,
      title: 'Listing Published to Campus Hub',
      body: `"${title}" is now live at ${newRow.hubName}.`,
      timeAgo: 'Just now',
      unread: true,
      targetScreen: 'activity',
      targetTab: 'lending',
    });

    res.status(201).json({ item: serializeItem(inserted) });
  } catch (error) {
    console.error('POST /api/items error:', error);
    res.status(500).json({ error: 'Unable to publish listing.' });
  }
});

// Boost a listing (Owner only)
router.post('/items/:id/boost', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const uid = req.user!.uid;
    const itemId = cleanStr(req.params.id, 100);
    const rows = await db.select().from(items).where(eq(items.id, itemId)).limit(1);
    if (rows.length === 0) return res.status(404).json({ error: 'Listing not found.' });
    if (rows[0].ownerUid !== uid) {
      return res.status(403).json({ error: 'Forbidden: Only the listing owner can boost this item.' });
    }

    const [updated] = await db
      .update(items)
      .set({ boosted: true, views: sql`${items.views} + 14` })
      .where(and(eq(items.id, itemId), eq(items.ownerUid, uid)))
      .returning();

    res.json({ item: serializeItem(updated) });
  } catch (error) {
    console.error('POST /api/items/:id/boost error:', error);
    res.status(500).json({ error: 'Unable to boost listing.' });
  }
});

// Current authenticated user profile + encrypted vault + saved IDs + notifications
router.get('/me', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const uid = req.user!.uid;
    const email = req.user!.email || '';
    const profile = await getOrCreateUser(uid, email, req.user!.name);
    const vault = readUserVault(profile.encryptedStudentVault, profile.email, uid);

    const savedRows = await db
      .select({ itemId: savedItems.itemId })
      .from(savedItems)
      .where(eq(savedItems.userUid, uid));

    const userNotifications = await db
      .select()
      .from(notifications)
      .where(eq(notifications.userUid, uid))
      .orderBy(desc(notifications.createdAt))
      .limit(20);

    res.json({
      profile: {
        uid: profile.uid,
        email: profile.email,
        displayName: profile.displayName,
        initials: profile.initials,
        major: profile.major,
        year: profile.year,
        homeHubId: profile.homeHubId,
        rating: profile.rating,
        loansCount: profile.loansCount,
        verified: profile.verified,
        memberSince: profile.createdAt.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      },
      vault,
      savedIds: savedRows.map((r) => r.itemId),
      notifications: userNotifications.map((n) => ({
        id: n.id,
        title: n.title,
        body: n.body,
        timeAgo: formatRelativeTime(n.createdAt),
        unread: n.unread,
        targetScreen: n.targetScreen,
        targetTab: n.targetTab || undefined,
      })),
    });
  } catch (error) {
    console.error('GET /api/me error:', error);
    res.status(500).json({ error: 'Unable to fetch authenticated profile.' });
  }
});

// Update profile + AES-256-GCM encrypted student vault
router.put('/me/vault', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const uid = req.user!.uid;
    const result = await updateUserVault(uid, {
      displayName: typeof req.body.displayName === 'string' ? req.body.displayName : undefined,
      major: typeof req.body.major === 'string' ? req.body.major : undefined,
      year: typeof req.body.year === 'string' ? req.body.year : undefined,
      homeHubId: typeof req.body.homeHubId === 'string' ? req.body.homeHubId : undefined,
      studentIdCode: typeof req.body.studentIdCode === 'string' ? req.body.studentIdCode : undefined,
      emergencyHubNote: typeof req.body.emergencyHubNote === 'string' ? req.body.emergencyHubNote : undefined,
    });

    res.json({
      profile: {
        uid: result.user.uid,
        email: result.user.email,
        displayName: result.user.displayName,
        initials: result.user.initials,
        major: result.user.major,
        year: result.user.year,
        homeHubId: result.user.homeHubId,
        rating: result.user.rating,
        loansCount: result.user.loansCount,
        verified: result.user.verified,
        memberSince: result.user.createdAt.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      },
      vault: result.vault,
    });
  } catch (error) {
    console.error('PUT /api/me/vault error:', error);
    res.status(500).json({ error: 'Unable to save encrypted profile vault.' });
  }
});

// Toggle saved bookmark
router.post('/saved/:itemId', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const uid = req.user!.uid;
    const itemId = cleanStr(req.params.itemId, 100);
    if (!itemId) return res.status(400).json({ error: 'Invalid item id.' });

    const existing = await db
      .select()
      .from(savedItems)
      .where(and(eq(savedItems.userUid, uid), eq(savedItems.itemId, itemId)))
      .limit(1);

    let saved = false;
    if (existing.length > 0) {
      await db.delete(savedItems).where(and(eq(savedItems.userUid, uid), eq(savedItems.itemId, itemId)));
      await db
        .update(items)
        .set({ savedCount: sql`GREATEST(0, ${items.savedCount} - 1)` })
        .where(eq(items.id, itemId));
      saved = false;
    } else {
      await db.insert(savedItems).values({ userUid: uid, itemId });
      await db
        .update(items)
        .set({ savedCount: sql`${items.savedCount} + 1` })
        .where(eq(items.id, itemId));
      saved = true;
    }

    const allSaved = await db
      .select({ itemId: savedItems.itemId })
      .from(savedItems)
      .where(eq(savedItems.userUid, uid));

    res.json({ saved, savedIds: allSaved.map((r) => r.itemId) });
  } catch (error) {
    console.error('POST /api/saved/:itemId error:', error);
    res.status(500).json({ error: 'Unable to update saved items.' });
  }
});

// Borrow requests for the authenticated borrower
router.get('/borrows', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const uid = req.user!.uid;
    const rows = await db
      .select()
      .from(borrowRequests)
      .where(eq(borrowRequests.borrowerUid, uid))
      .orderBy(desc(borrowRequests.createdAt));

    res.json({ borrows: rows.map(serializeBorrow) });
  } catch (error) {
    console.error('GET /api/borrows error:', error);
    res.status(500).json({ error: 'Unable to load borrow requests.' });
  }
});

// Create borrow request (AES-256-GCM encrypts purposeNote & generated 4-digit Handoff PIN)
router.post('/borrows', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    await ensureSeedData();
    const uid = req.user!.uid;
    const [borrower] = await db.select().from(users).where(eq(users.uid, uid)).limit(1);

    const itemId = cleanStr(req.body.itemId, 100);
    const datesLabel = cleanStr(req.body.datesLabel, 100);
    const pickupSlot = cleanStr(req.body.pickupSlot, 140);
    const durationLabel = cleanStr(req.body.durationLabel, 60, '3 Days Proposed');
    const purposeNote = cleanStr(req.body.purposeNote, 1000, 'Campus coursework & study use.');

    if (!itemId || !datesLabel || !pickupSlot) {
      return res.status(400).json({ error: 'Item, dates, and pickup slot are required.' });
    }

    const itemRows = await db.select().from(items).where(eq(items.id, itemId)).limit(1);
    if (itemRows.length === 0) return res.status(404).json({ error: 'Item not found.' });
    const item = itemRows[0];

    const pin = String(crypto.randomInt(1000, 9999));
    const loanRef = `#NN-${crypto.randomInt(4200, 9999)}`;
    const id = `br-${crypto.randomUUID().slice(0, 12)}`;

    const [created] = await db
      .insert(borrowRequests)
      .values({
        id,
        loanRef,
        itemId: item.id,
        borrowerUid: uid,
        borrowerName: borrower?.displayName || 'Campus Peer',
        borrowerMajor: borrower?.major || 'Computer Science',
        borrowerRating: borrower?.rating || 4.9,
        borrowerLoans: Math.max(1, borrower?.loansCount || 1),
        ownerUid: item.ownerUid,
        ownerName: item.ownerName,
        ownerDepartment: item.ownerMajor,
        ownerRating: item.ownerRating,
        ownerLoans: item.ownerLoansCount,
        ownerResponse: `Replies in ${item.ownerResponseTime}`,
        itemTitle: item.title,
        itemDescription: item.subtitle,
        imageUrl: item.imageUrl,
        svgKey: item.svgKey,
        status: 'pending',
        datesLabel,
        pickupLocation: item.hubName,
        pickupSlot,
        durationLabel,
        dueLabel: 'Awaiting response',
        progressPercent: 50,
        depositFree: true,
        encryptedPurposeNote: encryptText(purposeNote),
        encryptedHandoffPin: encryptText(pin),
        securityNote: `Encrypted Student ID verification attached. ${item.ownerName.split(' ')[0]} will review your pickup slot.`,
      })
      .returning();

    // Update item status if not already on active loan
    await db
      .update(items)
      .set({ status: 'pending-request' })
      .where(and(eq(items.id, item.id), eq(items.status, 'available')));

    // Notify borrower + owner (if real owner)
    await db.insert(notifications).values({
      id: `notif-${crypto.randomUUID().slice(0, 10)}`,
      userUid: uid,
      title: `Request Sent to ${item.ownerName}`,
      body: `Reservation ${loanRef} for ${item.title} (${datesLabel}) encrypted and transmitted.`,
      timeAgo: 'Just now',
      unread: true,
      targetScreen: 'activity',
      targetTab: 'borrowing',
    });

    if (!item.ownerUid.startsWith('seed-') && item.ownerUid !== uid) {
      await db.insert(notifications).values({
        id: `notif-${crypto.randomUUID().slice(0, 10)}`,
        userUid: item.ownerUid,
        title: `New Borrow Request from ${borrower?.displayName || 'a Peer'}`,
        body: `${borrower?.displayName || 'A peer'} requested "${item.title}" (${datesLabel}).`,
        timeAgo: 'Just now',
        unread: true,
        targetScreen: 'activity',
        targetTab: 'lending',
      });
    }

    res.status(201).json({ borrow: serializeBorrow(created) });
  } catch (error) {
    console.error('POST /api/borrows error:', error);
    res.status(500).json({ error: 'Unable to submit borrow request.' });
  }
});

// Update borrow request state with strict ownership & role validation
router.patch('/borrows/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const uid = req.user!.uid;
    const borrowId = cleanStr(req.params.id, 100);
    const action = cleanStr(req.body.action, 40);

    const rows = await db.select().from(borrowRequests).where(eq(borrowRequests.id, borrowId)).limit(1);
    if (rows.length === 0) return res.status(404).json({ error: 'Borrow request not found.' });
    const reqRow = rows[0];

    const isBorrower = reqRow.borrowerUid === uid;
    const isOwner = reqRow.ownerUid === uid;
    const isSeedDemoApproval = isBorrower && reqRow.ownerUid.startsWith('seed-') && action === 'fast_track_approve';

    if (!isBorrower && !isOwner) {
      return res.status(403).json({ error: 'Forbidden: You are not a participant in this loan.' });
    }

    let updatePatch: Partial<typeof borrowRequests.$inferInsert> = { updatedAt: new Date() };

    if (action === 'update_dates') {
      if (!isBorrower) return res.status(403).json({ error: 'Only the borrower can propose new dates.' });
      const newDates = cleanStr(req.body.datesLabel, 100);
      if (!newDates) return res.status(400).json({ error: 'New dates label required.' });
      updatePatch.datesLabel = newDates;
    } else if (action === 'mark_received') {
      if (!isBorrower) return res.status(403).json({ error: 'Only the borrower can confirm pickup.' });
      updatePatch.status = 'received';
      updatePatch.progressPercent = 90;
      updatePatch.dueLabel = 'In your possession';
    } else if (action === 'cancel') {
      if (!isBorrower) return res.status(403).json({ error: 'Only the borrower can retract this request.' });
      updatePatch.status = 'cancelled';
      await db.update(items).set({ status: 'available' }).where(eq(items.id, reqRow.itemId));
    } else if (action === 'accept' || isSeedDemoApproval) {
      if (!isOwner && !isSeedDemoApproval) {
        return res.status(403).json({ error: 'Only the listing owner can accept this request.' });
      }
      const pin = decryptText(reqRow.encryptedHandoffPin, '4829');
      updatePatch.status = 'accepted';
      updatePatch.progressPercent = 80;
      updatePatch.dueLabel = 'Pickup ready';
      updatePatch.securityNote = `Approved · Encrypted Handover PIN #${pin} active`;
      await db.update(items).set({ status: 'active-loan' }).where(eq(items.id, reqRow.itemId));
    } else if (action === 'decline') {
      if (!isOwner) return res.status(403).json({ error: 'Only the listing owner can decline this request.' });
      updatePatch.status = 'declined';
      await db.update(items).set({ status: 'available' }).where(eq(items.id, reqRow.itemId));
    } else if (action === 'mark_returned') {
      if (!isOwner) return res.status(403).json({ error: 'Only the listing owner can confirm return.' });
      updatePatch.status = 'returned';
      updatePatch.progressPercent = 100;
      updatePatch.dueLabel = 'Returned & Verified';
      await db.update(items).set({ status: 'available' }).where(eq(items.id, reqRow.itemId));
      await db
        .update(users)
        .set({ loansCount: sql`${users.loansCount} + 1` })
        .where(eq(users.uid, uid));
    } else {
      return res.status(400).json({ error: 'Unsupported borrow action.' });
    }

    const [updated] = await db
      .update(borrowRequests)
      .set(updatePatch)
      .where(eq(borrowRequests.id, borrowId))
      .returning();

    res.json({ borrow: serializeBorrow(updated) });
  } catch (error) {
    console.error('PATCH /api/borrows/:id error:', error);
    res.status(500).json({ error: 'Unable to update borrow request.' });
  }
});

// Lending dashboard: user's own listings + incoming borrow requests for their items
router.get('/lending', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const uid = req.user!.uid;
    const myItems = await db
      .select()
      .from(items)
      .where(eq(items.ownerUid, uid))
      .orderBy(desc(items.createdAt));

    const incoming = await db
      .select()
      .from(borrowRequests)
      .where(eq(borrowRequests.ownerUid, uid))
      .orderBy(desc(borrowRequests.createdAt));

    const listings = myItems.map((item) => {
      const activeOrPending = incoming.find(
        (b) => b.itemId === item.id && ['pending', 'accepted', 'received'].includes(b.status)
      );
      const returnedReq = incoming.find((b) => b.itemId === item.id && b.status === 'returned');

      let status: 'available' | 'pending-request' | 'active-loan' | 'returned' = 'available';
      if (activeOrPending?.status === 'pending') status = 'pending-request';
      else if (activeOrPending && ['accepted', 'received'].includes(activeOrPending.status)) status = 'active-loan';
      else if (item.status === 'returned' || returnedReq) status = 'returned';

      return {
        id: item.id,
        itemId: item.id,
        title: item.title,
        categoryBadge: item.categoryBadge,
        description: item.description,
        listedAgo: formatRelativeTime(item.createdAt),
        status,
        imageUrl: item.imageUrl ?? undefined,
        svgKey: item.svgKey ?? undefined,
        sharingMode: item.sharingMode,
        priceLabel: item.priceLabel,
        views: item.views,
        bookmarks: item.savedCount,
        boosted: item.boosted,
        inboundRequest:
          activeOrPending?.status === 'pending'
            ? {
                borrowRequestId: activeOrPending.id,
                borrowerName: activeOrPending.borrowerName,
                borrowerMajor: activeOrPending.borrowerMajor,
                borrowerRating: activeOrPending.borrowerRating,
                borrowerBorrows: activeOrPending.borrowerLoans,
                dateRange: activeOrPending.datesLabel,
                message: decryptText(activeOrPending.encryptedPurposeNote, 'Requested via NeedNear'),
                verified: true,
              }
            : undefined,
        activeBorrower:
          activeOrPending && ['accepted', 'received'].includes(activeOrPending.status)
            ? {
                borrowRequestId: activeOrPending.id,
                name: activeOrPending.borrowerName,
                major: activeOrPending.borrowerMajor,
                rating: activeOrPending.borrowerRating,
                note: decryptText(activeOrPending.encryptedPurposeNote, 'Campus coursework'),
                handoffDate: `Encrypted PIN #${decryptText(activeOrPending.encryptedHandoffPin, '4829')}`,
                dueDate: activeOrPending.datesLabel,
                returnWindow: activeOrPending.pickupSlot,
                hubLocation: activeOrPending.pickupLocation,
              }
            : undefined,
      };
    });

    res.json({ listings });
  } catch (error) {
    console.error('GET /api/lending error:', error);
    res.status(500).json({ error: 'Unable to load your lending listings.' });
  }
});

// Drafts (Auth + Owner Only, encryptedCustomRules)
router.get('/drafts', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const uid = req.user!.uid;
    const rows = await db
      .select()
      .from(drafts)
      .where(eq(drafts.userUid, uid))
      .orderBy(desc(drafts.createdAt));

    res.json({
      drafts: rows.map((d) => ({
        id: d.id,
        title: d.title,
        category: d.category,
        department: d.department,
        condition: d.condition,
        notes: d.notes,
        sharingMode: d.sharingMode,
        price: d.price,
        priceUnit: d.priceUnit,
        deposit: d.deposit,
        availStart: d.availStart,
        availEnd: d.availEnd,
        pickupLocation: d.pickupLocation,
        customRules: decryptText(d.encryptedCustomRules, ''),
        savedAt: d.savedAt,
      })),
    });
  } catch (error) {
    console.error('GET /api/drafts error:', error);
    res.status(500).json({ error: 'Unable to load saved drafts.' });
  }
});

router.post('/drafts', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const uid = req.user!.uid;
    const id = `draft-${crypto.randomUUID().slice(0, 10)}`;
    const [created] = await db
      .insert(drafts)
      .values({
        id,
        userUid: uid,
        title: cleanStr(req.body.title, 140, 'Untitled Study Gear Draft'),
        category: cleanStr(req.body.category, 60, 'Books & Notes'),
        department: cleanStr(req.body.department, 50, 'CAMPUS'),
        condition: cleanStr(req.body.condition, 40, 'Like New'),
        notes: cleanStr(req.body.notes, 2000),
        sharingMode: cleanStr(req.body.sharingMode, 16, 'lend'),
        price: cleanStr(req.body.price, 20, '0'),
        priceUnit: cleanStr(req.body.priceUnit, 30, 'per day'),
        deposit: cleanStr(req.body.deposit, 40, 'No Deposit'),
        availStart: cleanStr(req.body.availStart, 30, '2026-12-06'),
        availEnd: cleanStr(req.body.availEnd, 30, '2026-12-20'),
        pickupLocation: cleanStr(req.body.pickupLocation, 140, 'Student Union Info Desk'),
        encryptedCustomRules: encryptText(cleanStr(req.body.customRules, 500)),
        savedAt: 'Saved just now',
      })
      .returning();

    res.status(201).json({
      draft: {
        id: created.id,
        title: created.title,
        category: created.category,
        department: created.department,
        condition: created.condition,
        notes: created.notes,
        sharingMode: created.sharingMode,
        price: created.price,
        priceUnit: created.priceUnit,
        deposit: created.deposit,
        availStart: created.availStart,
        availEnd: created.availEnd,
        pickupLocation: created.pickupLocation,
        customRules: decryptText(created.encryptedCustomRules, ''),
        savedAt: created.savedAt,
      },
    });
  } catch (error) {
    console.error('POST /api/drafts error:', error);
    res.status(500).json({ error: 'Unable to save draft.' });
  }
});

router.delete('/drafts/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const uid = req.user!.uid;
    const draftId = cleanStr(req.params.id, 100);
    const deleted = await db
      .delete(drafts)
      .where(and(eq(drafts.id, draftId), eq(drafts.userUid, uid)))
      .returning();

    if (deleted.length === 0) return res.status(404).json({ error: 'Draft not found.' });
    res.json({ deletedId: draftId });
  } catch (error) {
    console.error('DELETE /api/drafts/:id error:', error);
    res.status(500).json({ error: 'Unable to delete draft.' });
  }
});

// Encrypted Peer Messages
router.get('/messages', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const uid = req.user!.uid;
    const rows = await db
      .select()
      .from(messages)
      .where(or(eq(messages.senderUid, uid), eq(messages.recipientUid, uid)))
      .orderBy(messages.createdAt);

    const grouped: Record<string, Array<{ id: string; sender: 'me' | 'peer'; text: string; timestamp: string }>> = {};

    for (const row of rows) {
      const peerLabel = row.peerName;
      if (!grouped[peerLabel]) grouped[peerLabel] = [];
      grouped[peerLabel].push({
        id: row.id,
        sender: row.senderUid === uid ? 'me' : 'peer',
        text: decryptText(row.encryptedBody, '[Encrypted message unavailable]'),
        timestamp: row.createdAt.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      });
    }

    res.json({ threads: grouped });
  } catch (error) {
    console.error('GET /api/messages error:', error);
    res.status(500).json({ error: 'Unable to load encrypted messages.' });
  }
});

router.post('/messages', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const uid = req.user!.uid;
    const [senderProfile] = await db.select().from(users).where(eq(users.uid, uid)).limit(1);

    const peerName = cleanStr(req.body.peerName, 100);
    const recipientUid = cleanStr(req.body.recipientUid, 128, `peer-${peerName.toLowerCase().replace(/\s+/g, '-')}`);
    const itemTitle = cleanStr(req.body.itemTitle, 160, 'Campus Item');
    const body = cleanStr(req.body.text, 1500);

    if (!peerName || !body) {
      return res.status(400).json({ error: 'Peer name and message text are required.' });
    }

    const [created] = await db
      .insert(messages)
      .values({
        id: `msg-${crypto.randomUUID().slice(0, 12)}`,
        senderUid: uid,
        recipientUid,
        peerKey: `${uid}::${peerName}`,
        senderName: senderProfile?.displayName || 'Campus Peer',
        peerName,
        itemTitle,
        encryptedBody: encryptText(body),
      })
      .returning();

    res.status(201).json({
      message: {
        id: created.id,
        sender: 'me' as const,
        text: body,
        timestamp: created.createdAt.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      },
    });
  } catch (error) {
    console.error('POST /api/messages error:', error);
    res.status(500).json({ error: 'Unable to send encrypted message.' });
  }
});

// Mark notifications read
router.post('/notifications/read-all', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const uid = req.user!.uid;
    await db.update(notifications).set({ unread: false }).where(eq(notifications.userUid, uid));
    res.json({ ok: true });
  } catch (error) {
    console.error('POST /api/notifications/read-all error:', error);
    res.status(500).json({ error: 'Unable to mark notifications read.' });
  }
});

// Encrypted Cloud Storage Vault (images & student verification documents)
router.get('/storage', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const uid = req.user!.uid;
    const rows = await db
      .select({
        id: encryptedBlobs.id,
        filename: encryptedBlobs.filename,
        mimeType: encryptedBlobs.mimeType,
        byteSize: encryptedBlobs.byteSize,
        sha256: encryptedBlobs.sha256,
        scope: encryptedBlobs.scope,
        createdAt: encryptedBlobs.createdAt,
      })
      .from(encryptedBlobs)
      .where(eq(encryptedBlobs.ownerUid, uid))
      .orderBy(desc(encryptedBlobs.createdAt));

    res.json({
      files: rows.map((f) => ({
        ...f,
        url: `/api/storage/${f.id}`,
        createdAt: f.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error('GET /api/storage error:', error);
    res.status(500).json({ error: 'Unable to list encrypted storage files.' });
  }
});

router.post('/storage/upload', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const uid = req.user!.uid;
    const filename = cleanStr(req.body.filename, 120, 'upload.jpg').replace(/[^a-zA-Z0-9._-]/g, '_');
    const dataUrl = typeof req.body.dataUrl === 'string' ? req.body.dataUrl : '';
    const scope = req.body.scope === 'private_vault' ? 'private_vault' : 'public_listing';

    const match = /^data:([a-zA-Z0-9/+.-]+);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      return res.status(400).json({ error: 'Invalid file payload. Expected base64 data URL.' });
    }

    const mimeType = match[1];
    if (!ALLOWED_UPLOAD_MIMES.has(mimeType)) {
      return res.status(400).json({ error: 'Unsupported file type. Allowed: JPEG, PNG, WebP, or PDF.' });
    }

    const rawBuffer = Buffer.from(match[2], 'base64');
    if (rawBuffer.length === 0 || rawBuffer.length > MAX_UPLOAD_BYTES) {
      return res.status(400).json({ error: 'File must be between 1 byte and 2 MB.' });
    }

    const { encryptedPayload, sha256 } = encryptBuffer(rawBuffer);
    const id = `blob-${crypto.randomUUID().slice(0, 14)}`;

    await db.insert(encryptedBlobs).values({
      id,
      ownerUid: uid,
      filename,
      mimeType,
      byteSize: rawBuffer.length,
      sha256,
      encryptedPayload,
      scope,
    });

    res.status(201).json({
      file: {
        id,
        filename,
        mimeType,
        byteSize: rawBuffer.length,
        sha256,
        scope,
        url: `/api/storage/${id}`,
      },
    });
  } catch (error) {
    console.error('POST /api/storage/upload error:', error);
    res.status(500).json({ error: 'Unable to encrypt and store file.' });
  }
});

router.get('/storage/:id', optionalAuth, async (req: AuthRequest, res: Response) => {
  try {
    const blobId = cleanStr(req.params.id, 100);
    const rows = await db.select().from(encryptedBlobs).where(eq(encryptedBlobs.id, blobId)).limit(1);
    if (rows.length === 0) return res.status(404).json({ error: 'File not found.' });

    const blob = rows[0];
    if (blob.scope === 'private_vault') {
      if (!req.user || req.user.uid !== blob.ownerUid) {
        return res.status(403).json({ error: 'Forbidden: Private encrypted vault file.' });
      }
    }

    const decrypted = decryptBuffer(blob.encryptedPayload);
    if (!decrypted) {
      return res.status(500).json({ error: 'Failed to decrypt stored file.' });
    }

    res.setHeader('Content-Type', blob.mimeType);
    res.setHeader('Content-Length', String(decrypted.length));
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', blob.scope === 'private_vault' ? 'private, no-store' : 'public, max-age=3600');
    res.send(decrypted);
  } catch (error) {
    console.error('GET /api/storage/:id error:', error);
    res.status(500).json({ error: 'Unable to read encrypted file.' });
  }
});

router.delete('/storage/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const uid = req.user!.uid;
    const blobId = cleanStr(req.params.id, 100);
    const deleted = await db
      .delete(encryptedBlobs)
      .where(and(eq(encryptedBlobs.id, blobId), eq(encryptedBlobs.ownerUid, uid)))
      .returning();

    if (deleted.length === 0) return res.status(404).json({ error: 'Encrypted file not found.' });
    res.json({ deletedId: blobId });
  } catch (error) {
    console.error('DELETE /api/storage/:id error:', error);
    res.status(500).json({ error: 'Unable to delete encrypted file.' });
  }
});

export default router;
