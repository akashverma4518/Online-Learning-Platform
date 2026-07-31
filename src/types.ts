export type UserRole = 'student' | 'teacher' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  bio?: string;
  title?: string;
  isApproved?: boolean; // For teachers
  createdAt: string;
}

export interface Question {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number; // 0-based index
  explanation?: string;
}

export interface Quiz {
  id: string;
  title: string;
  timeLimitMinutes: number;
  passingScore: number; // percentage, e.g., 70
  questions: Question[];
}

export interface Assignment {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  totalPoints: number;
  attachmentUrl?: string;
}

export interface Submission {
  id: string;
  assignmentId: string;
  studentId: string;
  studentName: string;
  courseId: string;
  submittedAt: string;
  content: string;
  fileUrl?: string;
  grade?: number;
  feedback?: string;
  status: 'submitted' | 'graded';
}

export interface Lesson {
  id: string;
  title: string;
  duration: string; // e.g., "12:45"
  videoUrl: string;
  notesPdfUrl?: string;
  summaryText?: string;
  quiz?: Quiz;
  assignment?: Assignment;
  isFreePreview?: boolean;
}

export interface Module {
  id: string;
  title: string;
  lessons: Lesson[];
}

export interface Review {
  id: string;
  courseId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  category: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels';
  language: string;
  price: number;
  discountPrice?: number;
  teacherId: string;
  teacherName: string;
  teacherAvatar?: string;
  teacherTitle?: string;
  durationHours: number;
  rating: number;
  reviewsCount: number;
  enrolledStudentsCount: number;
  modules: Module[];
  isFeatured?: boolean;
  status: 'published' | 'draft';
  createdAt: string;
}

export interface Enrollment {
  id: string;
  studentId: string;
  courseId: string;
  enrolledAt: string;
  completedLessonIds: string[];
  progressPercent: number;
  completedAt?: string;
}

export interface QuizResult {
  id: string;
  quizId: string;
  courseId: string;
  studentId: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  passed: boolean;
  userAnswers: number[];
  completedAt: string;
}

export interface Certificate {
  id: string;
  certificateNumber: string;
  studentId: string;
  studentName: string;
  courseId: string;
  courseTitle: string;
  teacherName: string;
  issuedAt: string;
}

export interface Payment {
  id: string;
  paymentId: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  courseId: string;
  courseTitle: string;
  amount: number;
  paymentMethod: string;
  status: 'completed' | 'failed' | 'refunded';
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'enrollment' | 'assignment' | 'quiz' | 'announcement' | 'certificate' | 'system';
  isRead: boolean;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  iconName: string;
  courseCount: number;
  description: string;
}

export interface Announcement {
  id: string;
  courseId: string;
  teacherId: string;
  teacherName: string;
  title: string;
  content: string;
  createdAt: string;
}

export interface StudentDoubt {
  id: string;
  courseId: string;
  studentId: string;
  studentName: string;
  lessonId?: string;
  question: string;
  answer?: string;
  teacherName?: string;
  status: 'pending' | 'answered';
  createdAt: string;
}
