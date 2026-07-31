import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

export interface DBData {
  users: any[];
  courses: any[];
  enrollments: any[];
  quizResults: any[];
  submissions: any[];
  certificates: any[];
  payments: any[];
  reviews: any[];
  notifications: any[];
  categories: any[];
  announcements: any[];
  doubts: any[];
}

function ensureDirectoryExistence(filePath: string) {
  const dirname = path.dirname(filePath);
  if (fs.existsSync(dirname)) {
    return true;
  }
  ensureDirectoryExistence(dirname);
  fs.mkdirSync(dirname);
}

export function getInitialSeedData(): DBData {
  const salt = bcrypt.genSaltSync(10);
  const defaultPasswordHash = bcrypt.hashSync('password123', salt);

  return {
    users: [
      {
        id: 'usr_admin_1',
        name: 'System Admin',
        email: 'admin@edu.com',
        passwordHash: defaultPasswordHash,
        role: 'admin',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250',
        bio: 'Platform Lead Administrator and Content Moderator.',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'usr_teacher_1',
        name: 'Prof. Sarah Jenkins',
        email: 'teacher@edu.com',
        passwordHash: defaultPasswordHash,
        role: 'teacher',
        isApproved: true,
        title: 'Lead Full-Stack Instructor & Ex-Google Staff Engineer',
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=250',
        bio: 'Teaching web engineering and software architecture to over 100,000 students worldwide.',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'usr_teacher_2',
        name: 'Dr. Michael Vance',
        email: 'pending_teacher@edu.com',
        passwordHash: defaultPasswordHash,
        role: 'teacher',
        isApproved: false,
        title: 'Chief Data Scientist & AI Researcher',
        avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=250',
        bio: 'Specializing in machine learning models, neural networks, and Python data pipelines.',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'usr_student_1',
        name: 'Alex Rivera',
        email: 'student@edu.com',
        passwordHash: defaultPasswordHash,
        role: 'student',
        avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=250',
        bio: 'Computer Science undergraduate passionate about full-stack web and mobile apps.',
        createdAt: new Date().toISOString(),
      },
    ],
    categories: [
      {
        id: 'cat_web',
        name: 'Web Development',
        iconName: 'Code',
        courseCount: 12,
        description: 'HTML, CSS, JavaScript, React, Node.js, Next.js, and Full-Stack Engineering.',
      },
      {
        id: 'cat_ds',
        name: 'Data Science & AI',
        iconName: 'BrainCircuit',
        courseCount: 8,
        description: 'Python, Machine Learning, Deep Learning, Pandas, and GenAI Applications.',
      },
      {
        id: 'cat_design',
        name: 'UI/UX Design',
        iconName: 'Palette',
        courseCount: 6,
        description: 'Figma, Prototyping, Design Systems, User Research, and Interface Psychology.',
      },
      {
        id: 'cat_mobile',
        name: 'Mobile App Development',
        iconName: 'Smartphone',
        courseCount: 5,
        description: 'React Native, Flutter, Swift for iOS, and Kotlin for Android.',
      },
      {
        id: 'cat_cloud',
        name: 'Cloud & DevOps',
        iconName: 'Cloud',
        courseCount: 7,
        description: 'AWS, Docker, Kubernetes, CI/CD pipelines, and Terraform.',
      },
    ],
    courses: [
      {
        id: 'course_web_101',
        title: 'Complete Full-Stack Web Development Bootcamp 2026',
        description: 'Master React 19, Node.js, Express, Tailwind CSS, and REST API design by building 5 real-world production projects.',
        thumbnail: 'https://images.unsplash.com/photo-1587620962725-abab7fe55159?auto=format&fit=crop&q=80&w=800',
        category: 'Web Development',
        level: 'All Levels',
        language: 'English',
        price: 89.99,
        discountPrice: 19.99,
        teacherId: 'usr_teacher_1',
        teacherName: 'Prof. Sarah Jenkins',
        teacherAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=250',
        teacherTitle: 'Ex-Google Staff Engineer',
        durationHours: 28,
        rating: 4.9,
        reviewsCount: 1420,
        enrolledStudentsCount: 3850,
        isFeatured: true,
        status: 'published',
        createdAt: new Date().toISOString(),
        modules: [
          {
            id: 'mod_1',
            title: 'Module 1: Modern Web Fundamentals & Frontend Mastery',
            lessons: [
              {
                id: 'les_1_1',
                title: 'Lesson 1: How the Modern Web Works (HTTP/2, DNS & DOM)',
                duration: '14:20',
                videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
                notesPdfUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
                summaryText: 'In this lesson, we explore client-server architecture, DNS resolution, DOM rendering tree, and browser paint cycles.',
                isFreePreview: true,
              },
              {
                id: 'les_1_2',
                title: 'Lesson 2: Tailwind CSS Layouts & Responsive Design',
                duration: '18:45',
                videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
                notesPdfUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
                summaryText: 'Master flexbox, grid system, responsive breakpoints, container queries, and utility-first styling.',
                quiz: {
                  id: 'quiz_1',
                  title: 'CSS Grid & Flexbox Knowledge Check',
                  timeLimitMinutes: 10,
                  passingScore: 70,
                  questions: [
                    {
                      id: 'q1',
                      question: 'Which CSS property defines a flex container layout?',
                      options: ['display: block', 'display: flex', 'float: left', 'position: flex'],
                      correctAnswer: 1,
                      explanation: 'display: flex turns an element into a flex container and enables flex layout capabilities for its children.',
                    },
                    {
                      id: 'q2',
                      question: 'In Tailwind CSS, which class sets a gap of 16px (1rem) between grid items?',
                      options: ['gap-1', 'gap-4', 'gap-16', 'p-4'],
                      correctAnswer: 1,
                      explanation: 'Tailwind spacing scale works in 0.25rem increments. Class gap-4 equals 1rem (16px).',
                    },
                  ],
                },
              },
            ],
          },
          {
            id: 'mod_2',
            title: 'Module 2: Server-Side Engineering & Express REST APIs',
            lessons: [
              {
                id: 'les_2_1',
                title: 'Lesson 3: Building Production REST APIs with Express & Middleware',
                duration: '22:10',
                videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
                notesPdfUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
                summaryText: 'Deep dive into Express routing, request body parsing, error handling middleware, CORS, and response structures.',
                assignment: {
                  id: 'assign_1',
                  title: 'Assignment 1: Build a RESTful E-Commerce Product Route',
                  description: 'Create an Express endpoint GET /api/products and POST /api/products with input validation and HTTP status codes.',
                  dueDate: '2026-08-15',
                  totalPoints: 100,
                },
              },
            ],
          },
        ],
      },
      {
        id: 'course_ds_201',
        title: 'Data Science, Machine Learning & Python Masterclass',
        description: 'Comprehensive guide to Pandas, NumPy, Scikit-Learn, Neural Networks, and AI Model deployment.',
        thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=800',
        category: 'Data Science & AI',
        level: 'Intermediate',
        language: 'English',
        price: 94.99,
        discountPrice: 24.99,
        teacherId: 'usr_teacher_1',
        teacherName: 'Prof. Sarah Jenkins',
        teacherAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=250',
        teacherTitle: 'Ex-Google Staff Engineer',
        durationHours: 35,
        rating: 4.8,
        reviewsCount: 890,
        enrolledStudentsCount: 2150,
        isFeatured: true,
        status: 'published',
        createdAt: new Date().toISOString(),
        modules: [
          {
            id: 'mod_ds_1',
            title: 'Module 1: Data Analysis with Pandas & Visualization',
            lessons: [
              {
                id: 'les_ds_1',
                title: 'Lesson 1: Cleaning & Structuring Unstructured Datasets',
                duration: '16:00',
                videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
                notesPdfUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
                summaryText: 'Learn missing data imputation, outlier detection, and exploratory data analysis using Seaborn and Matplotlib.',
                isFreePreview: true,
              },
            ],
          },
        ],
      },
      {
        id: 'course_ui_301',
        title: 'UI/UX Masterclass: From Wireframes to High-Fidelity Prototypes',
        description: 'Design intuitive interfaces, user journey maps, and responsive design systems using Figma and modern UX guidelines.',
        thumbnail: 'https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?auto=format&fit=crop&q=80&w=800',
        category: 'UI/UX Design',
        level: 'Beginner',
        language: 'English',
        price: 69.99,
        discountPrice: 14.99,
        teacherId: 'usr_teacher_1',
        teacherName: 'Prof. Sarah Jenkins',
        teacherAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=250',
        teacherTitle: 'Ex-Google Staff Engineer',
        durationHours: 19,
        rating: 4.9,
        reviewsCount: 620,
        enrolledStudentsCount: 1820,
        isFeatured: false,
        status: 'published',
        createdAt: new Date().toISOString(),
        modules: [
          {
            id: 'mod_ui_1',
            title: 'Module 1: Design Systems & Visual Hierarchy',
            lessons: [
              {
                id: 'les_ui_1',
                title: 'Lesson 1: Typography Scales & Spatial Grids',
                duration: '12:30',
                videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
                notesPdfUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
                summaryText: 'Learn typography pairing, 8pt spatial grid layouts, and visual contrast rules.',
                isFreePreview: true,
              },
            ],
          },
        ],
      },
    ],
    enrollments: [
      {
        id: 'enr_1',
        studentId: 'usr_student_1',
        courseId: 'course_web_101',
        enrolledAt: new Date(Date.now() - 86400000 * 5).toISOString(),
        completedLessonIds: ['les_1_1'],
        progressPercent: 25,
      },
    ],
    quizResults: [],
    submissions: [
      {
        id: 'sub_1',
        assignmentId: 'assign_1',
        studentId: 'usr_student_1',
        studentName: 'Alex Rivera',
        courseId: 'course_web_101',
        submittedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        content: 'Implemented GET /api/products route with express query params filtering for category and price range.',
        fileUrl: '',
        grade: 95,
        feedback: 'Excellent work Alex! Clean code and proper HTTP response status codes.',
        status: 'graded',
      },
    ],
    certificates: [],
    payments: [
      {
        id: 'pay_1',
        paymentId: 'PAY-WEB101-8492',
        studentId: 'usr_student_1',
        studentName: 'Alex Rivera',
        studentEmail: 'student@edu.com',
        courseId: 'course_web_101',
        courseTitle: 'Complete Full-Stack Web Development Bootcamp 2026',
        amount: 19.99,
        paymentMethod: 'Credit Card (Stripe)',
        status: 'completed',
        createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
      },
    ],
    reviews: [
      {
        id: 'rev_1',
        courseId: 'course_web_101',
        userId: 'usr_student_1',
        userName: 'Alex Rivera',
        userAvatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=250',
        rating: 5,
        comment: 'This course is phenomenal! Sarah breaks down complex backend concepts so easily.',
        createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
      },
    ],
    notifications: [
      {
        id: 'notif_1',
        userId: 'usr_student_1',
        title: 'Assignment Graded!',
        message: 'Prof. Sarah Jenkins graded your REST API assignment with score 95/100.',
        type: 'assignment',
        isRead: false,
        createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
      },
      {
        id: 'notif_2',
        userId: 'usr_student_1',
        title: 'Welcome to EduFlex!',
        message: 'Explore courses, start learning, and earn certified credentials.',
        type: 'system',
        isRead: true,
        createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
      },
    ],
    announcements: [
      {
        id: 'ann_1',
        courseId: 'course_web_101',
        teacherId: 'usr_teacher_1',
        teacherName: 'Prof. Sarah Jenkins',
        title: 'Live Q&A Session Scheduled for Friday!',
        content: 'Join us live on Friday at 5 PM UTC for a deep dive into Node.js event loops and performance tuning.',
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      },
    ],
    doubts: [
      {
        id: 'dbt_1',
        courseId: 'course_web_101',
        studentId: 'usr_student_1',
        studentName: 'Alex Rivera',
        lessonId: 'les_2_1',
        question: 'When returning 404 from Express, should I pass an error object to next() or send res.status(404).json() directly?',
        answer: 'For operational client errors like 404, sending res.status(404).json({ error: "Not Found" }) directly is clear and standard!',
        teacherName: 'Prof. Sarah Jenkins',
        status: 'answered',
        createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
      },
    ],
  };
}

export class JSONDatabase {
  private cache: DBData;

  constructor() {
    ensureDirectoryExistence(DB_FILE);
    if (fs.existsSync(DB_FILE)) {
      try {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        this.cache = JSON.parse(raw);
      } catch (err) {
        console.error('Error reading db.json, re-initializing seed:', err);
        this.cache = getInitialSeedData();
        this.save();
      }
    } else {
      this.cache = getInitialSeedData();
      this.save();
    }
  }

  public save() {
    try {
      ensureDirectoryExistence(DB_FILE);
      fs.writeFileSync(DB_FILE, JSON.stringify(this.cache, null, 2), 'utf-8');
    } catch (err) {
      console.error('Failed to save to db.json:', err);
    }
  }

  public get<K extends keyof DBData>(key: K): DBData[K] {
    return this.cache[key] || [];
  }

  public set<K extends keyof DBData>(key: K, data: DBData[K]) {
    this.cache[key] = data;
    this.save();
  }
}

export const db = new JSONDatabase();
