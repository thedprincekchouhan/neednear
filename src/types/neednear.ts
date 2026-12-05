export type ScreenName = 'explore' | 'detail' | 'list' | 'activity' | 'safety' | 'profile';
export type ActivityTab = 'borrowing' | 'lending';

export interface SafeHub {
  id: string;
  name: string;
  shortName: string;
  zoneCode: string;
  building: string;
  floorDetail: string;
  hoursWeekday: string;
  hoursWeekend: string;
  distanceLabel: string;
  mapX: number;
  mapY: number;
}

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

export interface ItemOwner {
  name: string;
  initials: string;
  major: string;
  year: string;
  memberSince: string;
  rating: number;
  reviewsCount: number;
  loansCount: number;
  responseTime: string;
  onTimeRate: string;
  incidents: number;
  avatarBgClass: string;
  avatarTextClass: string;
  otherListingsCount: number;
}

export interface CampusItem {
  id: string;
  ownerUid: string;
  title: string;
  subtitle: string;
  description: string;
  categoryId: string;
  categoryBadge: string;
  department: string;
  condition: string;
  conditionFilter: string;
  sharingMode: 'lend' | 'rent' | 'give';
  priceRon: number;
  priceLabel: string;
  modeBadgeLabel: string;
  statusBadgeLabel: string;
  statusIcon: string;
  statusAccent: string;
  hubId: string;
  hubName: string;
  distanceMiles: number;
  availableWindow: string;
  imageUrl?: string;
  svgKey?: string;
  owner: ItemOwner;
  specs: ItemSpec[];
  conditionNotes: string;
  lendingRules: LendingRule[];
  savedCount: number;
  minDays: number;
  depositHold: string;
  tags: string[];
  views: number;
  boosted: boolean;
  status: string;
  createdAtOrder: number;
}

export interface BorrowRequestItem {
  id: string;
  loanRef: string;
  itemId: string;
  borrowerUid: string;
  borrowerName: string;
  ownerUid: string;
  ownerName: string;
  ownerDepartment: string;
  ownerRating: number;
  ownerLoans: number;
  ownerResponse: string;
  itemTitle: string;
  itemDescription: string;
  imageUrl?: string;
  svgKey?: string;
  status: 'pending' | 'accepted' | 'received' | 'returned' | 'declined' | 'cancelled';
  datesLabel: string;
  pickupLocation: string;
  pickupSlot: string;
  durationLabel: string;
  dueLabel: string;
  progressPercent: number;
  depositFree: boolean;
  purposeNote: string;
  handoffPin: string;
  securityNote: string;
  requestedAgo: string;
  encryptedAtRest?: boolean;
}

export interface LendingListingItem {
  id: string;
  itemId: string;
  title: string;
  categoryBadge: string;
  description: string;
  listedAgo: string;
  status: 'available' | 'pending-request' | 'active-loan' | 'returned';
  imageUrl?: string;
  svgKey?: string;
  sharingMode: 'lend' | 'rent' | 'give';
  priceLabel: string;
  views: number;
  bookmarks: number;
  boosted: boolean;
  inboundRequest?: {
    borrowRequestId: string;
    borrowerName: string;
    borrowerMajor: string;
    borrowerRating: number;
    borrowerBorrows: number;
    dateRange: string;
    message: string;
    verified: boolean;
  };
  activeBorrower?: {
    borrowRequestId: string;
    name: string;
    major: string;
    rating: number;
    note: string;
    handoffDate: string;
    dueDate: string;
    returnWindow: string;
    hubLocation: string;
  };
}

export interface DraftListing {
  id: string;
  title: string;
  category: string;
  department: string;
  condition: string;
  notes: string;
  sharingMode: 'lend' | 'rent' | 'give';
  price: string;
  priceUnit: string;
  deposit: string;
  availStart: string;
  availEnd: string;
  pickupLocation: string;
  customRules: string;
  savedAt: string;
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'peer';
  text: string;
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  timeAgo: string;
  unread: boolean;
  targetScreen: ScreenName;
  targetTab?: ActivityTab;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  initials: string;
  major: string;
  year: string;
  homeHubId: string;
  rating: number;
  loansCount: number;
  verified: boolean;
  memberSince: string;
}

export interface StudentVault {
  studentIdCode: string;
  universityEmail: string;
  emergencyHubNote: string;
  verifiedAt: string;
}

export interface EncryptedBlobMeta {
  id: string;
  filename: string;
  mimeType: string;
  byteSize: number;
  sha256: string;
  scope: 'public_listing' | 'private_vault';
  url: string;
  createdAt?: string;
}
