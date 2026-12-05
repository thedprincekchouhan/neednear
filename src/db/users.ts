import { eq } from 'drizzle-orm';
import { db } from './index.ts';
import { notifications, users } from './schema.ts';
import { decryptJson, encryptJson } from '../lib/crypto.ts';

export interface StudentVaultPayload {
  studentIdCode: string;
  universityEmail: string;
  emergencyHubNote: string;
  verifiedAt: string;
}

function makeInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'NN';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export async function getOrCreateUser(uid: string, email: string, rawName?: string) {
  const fallbackName = email ? email.split('@')[0] : 'Campus Peer';
  const displayName = (rawName && rawName.trim()) || fallbackName;
  const initials = makeInitials(displayName);

  const defaultVault: StudentVaultPayload = {
    studentIdCode: `STU-${uid.slice(0, 6).toUpperCase()}`,
    universityEmail: email,
    emergencyHubNote: 'Student Union Info Desk (POLI-N01)',
    verifiedAt: new Date().toISOString().slice(0, 10),
  };

  try {
    const existing = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    if (existing.length > 0) {
      const updated = await db
        .update(users)
        .set({
          email,
          updatedAt: new Date(),
        })
        .where(eq(users.uid, uid))
        .returning();
      return updated[0];
    }

    const inserted = await db
      .insert(users)
      .values({
        uid,
        email,
        displayName,
        initials,
        encryptedStudentVault: encryptJson(defaultVault),
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          updatedAt: new Date(),
        },
      })
      .returning();

    // Create a welcome notification for newly synced user
    await db
      .insert(notifications)
      .values({
        id: `welcome-${uid.slice(0, 10)}`,
        userUid: uid,
        title: 'Encrypted Student Vault Active',
        body: 'Your campus profile, handoff PINs, and peer chat messages are secured with AES-256-GCM encryption.',
        timeAgo: 'Just now',
        unread: true,
        targetScreen: 'profile',
        targetTab: 'borrowing',
      })
      .onConflictDoNothing();

    return inserted[0];
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Failed to synchronize user profile.', { cause: error });
  }
}

export function readUserVault(encryptedVault: string | null | undefined, email: string, uid: string): StudentVaultPayload {
  return decryptJson<StudentVaultPayload>(encryptedVault, {
    studentIdCode: `STU-${uid.slice(0, 6).toUpperCase()}`,
    universityEmail: email,
    emergencyHubNote: 'Student Union Info Desk (POLI-N01)',
    verifiedAt: new Date().toISOString().slice(0, 10),
  });
}

export async function updateUserVault(
  uid: string,
  updates: {
    displayName?: string;
    major?: string;
    year?: string;
    homeHubId?: string;
    studentIdCode?: string;
    emergencyHubNote?: string;
  }
) {
  try {
    const existingRows = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    if (existingRows.length === 0) {
      throw new Error('User record not found');
    }
    const current = existingRows[0];
    const currentVault = readUserVault(current.encryptedStudentVault, current.email, uid);

    const nextVault: StudentVaultPayload = {
      studentIdCode: updates.studentIdCode?.trim().slice(0, 40) || currentVault.studentIdCode,
      universityEmail: current.email,
      emergencyHubNote: updates.emergencyHubNote?.trim().slice(0, 160) || currentVault.emergencyHubNote,
      verifiedAt: currentVault.verifiedAt,
    };

    const nextName = updates.displayName?.trim().slice(0, 80) || current.displayName;
    const nextInitials = makeInitials(nextName);

    const updated = await db
      .update(users)
      .set({
        displayName: nextName,
        initials: nextInitials,
        major: updates.major?.trim().slice(0, 100) || current.major,
        year: updates.year?.trim().slice(0, 30) || current.year,
        homeHubId: updates.homeHubId?.trim().slice(0, 50) || current.homeHubId,
        encryptedStudentVault: encryptJson(nextVault),
        updatedAt: new Date(),
      })
      .where(eq(users.uid, uid))
      .returning();

    return {
      user: updated[0],
      vault: nextVault,
    };
  } catch (error) {
    console.error('Failed to update encrypted user vault:', error);
    throw new Error('Failed to update profile and encrypted vault.', { cause: error });
  }
}
