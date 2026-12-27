export type ThemeColor = 'green' | 'emerald' | 'teal' | 'blue' | 'indigo';

export type NavTab = 'home' | 'notes' | 'papers' | 'quiz' | 'rank' | 'discuss';

export type SubView =
  | null
  | 'admin'
  | 'profile'
  | 'premium'
  | 'notifications'
  | 'syllabus'
  | 'messages'
  | 'auth';

export interface AppBranding {
  appName: string;
  appNameEn?: string;
  tagline?: string;
  logoUrl?: string;
  iconUrl?: string;
  bannerUrl?: string;
  themeColor: ThemeColor;
  razorpayEnabled: boolean;
  razorpayKeyId?: string;
  privateMessagingEnabled: boolean;
  upiInstructions?: string;
}

export interface PricingPlan {
  id: string;
  titleHi: string;
  titleEn?: string;
  tier: 'free' | 'monthly' | 'yearly';
  priceInr: number;
  durationDays: number;
  descriptionHi?: string;
  features?: string[];
  isActive: boolean;
}

export interface Subject {
  id: string;
  titleHi: string;
  titleEn?: string;
  descriptionHi?: string;
  iconKey: string;
  colorKey: string;
  order: number;
}

export interface Material {
  id: string;
  titleHi: string;
  subjectId: string;
  chapter: string;
  type: 'note' | 'pdf';
  examTag?: string;
  previewText?: string;
  isPremium: boolean;
  priceInr: number;
  pages?: number;
  downloads?: number;
  createdBy: string;
  createdAt?: unknown;
}

export interface MaterialContent {
  materialId: string;
  pdfUrl?: string;
  contentText?: string;
}

export interface QuestionPaper {
  id: string;
  titleHi: string;
  examName: string;
  year: number;
  subjectId: string;
  pages?: number;
  previewSummary?: string;
  pdfUrl?: string;
  isPremium: boolean;
  priceInr: number;
  createdBy: string;
  createdAt?: unknown;
}

export interface Quiz {
  id: string;
  titleHi: string;
  category: 'quiz' | 'mock' | 'series' | 'daily';
  subjectId: string;
  examTag?: string;
  descriptionHi?: string;
  durationMinutes: number;
  totalMarks: number;
  negativeMarking: number;
  questionCount: number;
  isPremium: boolean;
  priceInr: number;
  createdBy: string;
  createdAt?: unknown;
}

export interface QuizQuestion {
  id: string;
  textHi: string;
  options: string[];
  correctIndex: number;
  explanationHi?: string;
  order: number;
}

export interface QuizAttempt {
  id: string;
  userId: string;
  userName: string;
  quizId: string;
  quizTitle: string;
  category: 'quiz' | 'mock' | 'series' | 'daily';
  score: number;
  totalMarks: number;
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  skippedCount: number;
  accuracy: number;
  timeTakenSec: number;
  createdAt?: unknown;
}

export interface LeaderboardEntry {
  id: string;
  userId: string;
  displayName: string;
  photoURL?: string;
  targetExam?: string;
  totalScore: number;
  quizzesTaken: number;
  avgAccuracy: number;
}

export interface ExamNotification {
  id: string;
  titleHi: string;
  bodyHi: string;
  type: 'exam' | 'announcement' | 'result' | 'admit';
  dateText?: string;
  linkUrl?: string;
  isPinned: boolean;
  createdBy: string;
  createdAt?: unknown;
}

export interface SyllabusItem {
  id: string;
  examName: string;
  titleHi: string;
  subjectId: string;
  topics: string[];
  createdBy: string;
}

export interface DiscussionPost {
  id: string;
  authorId: string;
  authorName: string;
  authorPhoto?: string;
  subjectId: string;
  titleHi: string;
  bodyHi: string;
  likesCount: number;
  replyCount: number;
  reportCount: number;
  status: 'active' | 'reported' | 'hidden';
  createdAt?: unknown;
}

export interface DiscussionReply {
  id: string;
  authorId: string;
  authorName: string;
  authorPhoto?: string;
  bodyHi: string;
  createdAt?: unknown;
}

export interface ModerationReport {
  id: string;
  reporterId: string;
  targetType: 'post' | 'reply' | 'message';
  targetId: string;
  reason: string;
  status: 'open' | 'resolved';
  createdAt?: unknown;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  photoURL?: string;
  targetExam?: string;
}

export interface UserPrivateInfo {
  uid: string;
  email?: string;
  phone?: string;
  city?: string;
}

export interface SubscriptionRecord {
  userId: string;
  planId: string;
  planNameHi: string;
  status: 'free' | 'active' | 'expired';
  expiresAt?: unknown;
  paymentRef?: string;
}

export interface PurchaseRecord {
  id: string;
  userId: string;
  userName: string;
  itemType: 'pdf' | 'note' | 'mock' | 'series' | 'plan' | 'paper';
  itemId: string;
  itemTitle: string;
  amountInr: number;
  status: 'pending' | 'verified' | 'rejected';
  gateway: 'razorpay' | 'manual_upi' | 'admin_grant';
  razorpayOrderId?: string;
  paymentRef?: string;
  createdAt?: unknown;
}

export interface PrivateMessage {
  id: string;
  senderId: string;
  senderName: string;
  recipientId: string;
  participants: string[];
  bodyHi: string;
  createdAt?: unknown;
}
