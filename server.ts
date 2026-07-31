import express from 'express';
import path from 'path';
import fs from 'fs';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import { createServer as createViteServer } from 'vite';
import { db } from './server/db.ts';

const JWT_SECRET = process.env.JWT_SECRET || 'eduflex_super_secret_jwt_key_2026';
const PORT = 3000;

async function startServer() {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));

  // Static uploads directory
  const uploadsDir = path.join(process.cwd(), 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  app.use('/uploads', express.static(uploadsDir));

  // Multer file upload storage
  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
      const ext = path.extname(file.originalname);
      cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
    },
  });
  const upload = multer({ storage });

  // JWT Helper Middleware
  const authenticateToken = (req: any, res: any, next: any) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    try {
      const verified = jwt.verify(token, JWT_SECRET);
      req.user = verified;
      next();
    } catch (err) {
      return res.status(403).json({ error: 'Invalid or expired token.' });
    }
  };

  // Admin check middleware
  const requireAdmin = (req: any, res: any, next: any) => {
    if (req.user?.role !== 'admin') {
      return res.status(403).json({ error: 'Admin privileges required.' });
    }
    next();
  };

  // Teacher check middleware
  const requireTeacher = (req: any, res: any, next: any) => {
    if (req.user?.role !== 'teacher' && req.user?.role !== 'admin') {
      return res.status(403).json({ error: 'Teacher or Admin privileges required.' });
    }
    next();
  };

  // ==========================================
  // AUTHENTICATION ENDPOINTS
  // ==========================================

  // Register
  app.post('/api/auth/register', async (req, res) => {
    try {
      const { name, email, password, role, bio, title } = req.body;

      if (!name || !email || !password) {
        return res.status(400).json({ error: 'Name, email, and password are required.' });
      }

      const users = db.get('users');
      const existingUser = users.find((u) => u.email.toLowerCase() === email.toLowerCase());

      if (existingUser) {
        return res.status(400).json({ error: 'An account with this email already exists.' });
      }

      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(password, salt);

      const newUserRole = role === 'teacher' ? 'teacher' : role === 'admin' ? 'admin' : 'student';

      const newUser = {
        id: `usr_${Date.now()}`,
        name,
        email,
        passwordHash,
        role: newUserRole,
        isApproved: newUserRole === 'teacher' ? false : true, // Teachers need admin approval
        bio: bio || '',
        title: title || (newUserRole === 'teacher' ? 'Course Instructor' : 'Learner'),
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`,
        createdAt: new Date().toISOString(),
      };

      users.push(newUser);
      db.set('users', users);

      // Create welcome notification
      const notifications = db.get('notifications');
      notifications.unshift({
        id: `notif_${Date.now()}`,
        userId: newUser.id,
        title: 'Welcome to EduFlex!',
        message: newUserRole === 'teacher' 
          ? 'Your teacher application is under admin review. You can draft courses in the meantime!'
          : 'Start exploring top-rated courses and build real skills today.',
        type: 'system',
        isRead: false,
        createdAt: new Date().toISOString(),
      });
      db.set('notifications', notifications);

      const token = jwt.sign(
        { id: newUser.id, email: newUser.email, role: newUser.role, name: newUser.name },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      const { passwordHash: _, ...userWithoutPassword } = newUser;
      return res.status(201).json({ user: userWithoutPassword, token });
    } catch (err: any) {
      console.error('Registration error:', err);
      return res.status(500).json({ error: 'Server error during registration.' });
    }
  });

  // Login
  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required.' });
      }

      const users = db.get('users');
      const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());

      if (!user) {
        return res.status(400).json({ error: 'Invalid email or password.' });
      }

      const isMatch = await bcrypt.compare(password, user.passwordHash);
      if (!isMatch) {
        return res.status(400).json({ error: 'Invalid email or password.' });
      }

      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role, name: user.name },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      const { passwordHash: _, ...userWithoutPassword } = user;
      return res.json({ user: userWithoutPassword, token });
    } catch (err: any) {
      console.error('Login error:', err);
      return res.status(500).json({ error: 'Server error during login.' });
    }
  });

  // Get Current User
  app.get('/api/auth/me', authenticateToken, (req: any, res) => {
    const users = db.get('users');
    const user = users.find((u) => u.id === req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }
    const { passwordHash: _, ...userWithoutPassword } = user;
    return res.json({ user: userWithoutPassword });
  });

  // Update Profile
  app.put('/api/auth/profile', authenticateToken, (req: any, res) => {
    const users = db.get('users');
    const index = users.findIndex((u) => u.id === req.user.id);
    if (index === -1) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const { name, bio, title, avatar } = req.body;
    if (name) users[index].name = name;
    if (bio !== undefined) users[index].bio = bio;
    if (title !== undefined) users[index].title = title;
    if (avatar) users[index].avatar = avatar;

    db.set('users', users);
    const { passwordHash: _, ...updatedUser } = users[index];
    return res.json({ user: updatedUser });
  });

  // Change Password
  app.put('/api/auth/change-password', authenticateToken, async (req: any, res) => {
    try {
      const { oldPassword, newPassword } = req.body;
      if (!oldPassword || !newPassword) {
        return res.status(400).json({ error: 'Current password and new password are required.' });
      }

      const users = db.get('users');
      const user = users.find((u) => u.id === req.user.id);
      if (!user) {
        return res.status(404).json({ error: 'User not found.' });
      }

      const isMatch = await bcrypt.compare(oldPassword, user.passwordHash);
      if (!isMatch) {
        return res.status(400).json({ error: 'Incorrect current password.' });
      }

      const salt = await bcrypt.genSalt(10);
      user.passwordHash = await bcrypt.hash(newPassword, salt);
      db.set('users', users);

      return res.json({ message: 'Password updated successfully.' });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to update password.' });
    }
  });

  // Forgot Password Demo
  app.post('/api/auth/forgot-password', (req, res) => {
    const { email } = req.body;
    const users = db.get('users');
    const user = users.find((u) => u.email.toLowerCase() === (email || '').toLowerCase());
    
    // In a real server, an email with a reset token is dispatched
    return res.json({ 
      message: user ? `Password reset instructions sent to ${email}.` : 'If that email exists, reset instructions have been sent.' 
    });
  });

  // ==========================================
  // COURSES ENDPOINTS
  // ==========================================

  // Get All Courses with Search and Filter
  app.get('/api/courses', (req, res) => {
    let courses = db.get('courses');
    const { search, category, level, price, rating, teacherId } = req.query;

    if (search) {
      const term = (search as string).toLowerCase();
      courses = courses.filter(
        (c) =>
          c.title.toLowerCase().includes(term) ||
          c.description.toLowerCase().includes(term) ||
          c.category.toLowerCase().includes(term) ||
          c.teacherName.toLowerCase().includes(term)
      );
    }

    if (category) {
      courses = courses.filter((c) => c.category.toLowerCase() === (category as string).toLowerCase());
    }

    if (level) {
      courses = courses.filter((c) => c.level.toLowerCase() === (level as string).toLowerCase());
    }

    if (price === 'free') {
      courses = courses.filter((c) => c.price === 0 || c.discountPrice === 0);
    } else if (price === 'paid') {
      courses = courses.filter((c) => (c.discountPrice || c.price) > 0);
    }

    if (rating) {
      const minRating = parseFloat(rating as string);
      courses = courses.filter((c) => c.rating >= minRating);
    }

    if (teacherId) {
      courses = courses.filter((c) => c.teacherId === teacherId);
    }

    return res.json(courses);
  });

  // Get Single Course
  app.get('/api/courses/:id', (req, res) => {
    const courses = db.get('courses');
    const course = courses.find((c) => c.id === req.params.id);
    if (!course) {
      return res.status(404).json({ error: 'Course not found.' });
    }
    return res.json(course);
  });

  // Create Course (Teacher/Admin)
  app.post('/api/courses', authenticateToken, requireTeacher, (req: any, res) => {
    const {
      title,
      description,
      thumbnail,
      category,
      level,
      language,
      price,
      discountPrice,
      durationHours,
      modules,
    } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({ error: 'Title, description, and category are required.' });
    }

    const courses = db.get('courses');
    const users = db.get('users');
    const teacher = users.find((u) => u.id === req.user.id);

    const newCourse = {
      id: `course_${Date.now()}`,
      title,
      description,
      thumbnail: thumbnail || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=800',
      category,
      level: level || 'All Levels',
      language: language || 'English',
      price: Number(price) || 0,
      discountPrice: discountPrice !== undefined ? Number(discountPrice) : undefined,
      teacherId: req.user.id,
      teacherName: teacher?.name || req.user.name,
      teacherAvatar: teacher?.avatar || '',
      teacherTitle: teacher?.title || 'Course Instructor',
      durationHours: Number(durationHours) || 10,
      rating: 5.0,
      reviewsCount: 0,
      enrolledStudentsCount: 0,
      isFeatured: false,
      status: 'published',
      createdAt: new Date().toISOString(),
      modules: modules || [],
    };

    courses.unshift(newCourse);
    db.set('courses', courses);

    // Update category course count
    const categories = db.get('categories');
    const catIndex = categories.findIndex((c) => c.name.toLowerCase() === category.toLowerCase());
    if (catIndex !== -1) {
      categories[catIndex].courseCount = (categories[catIndex].courseCount || 0) + 1;
      db.set('categories', categories);
    }

    return res.status(201).json(newCourse);
  });

  // Edit Course
  app.put('/api/courses/:id', authenticateToken, requireTeacher, (req: any, res) => {
    const courses = db.get('courses');
    const index = courses.findIndex((c) => c.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({ error: 'Course not found.' });
    }

    if (courses[index].teacherId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to edit this course.' });
    }

    const updatedCourse = { ...courses[index], ...req.body };
    courses[index] = updatedCourse;
    db.set('courses', courses);

    return res.json(updatedCourse);
  });

  // Delete Course
  app.delete('/api/courses/:id', authenticateToken, requireTeacher, (req: any, res) => {
    let courses = db.get('courses');
    const course = courses.find((c) => c.id === req.params.id);

    if (!course) {
      return res.status(404).json({ error: 'Course not found.' });
    }

    if (course.teacherId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to delete this course.' });
    }

    courses = courses.filter((c) => c.id !== req.params.id);
    db.set('courses', courses);

    return res.json({ message: 'Course deleted successfully.' });
  });

  // ==========================================
  // ENROLLMENTS & PROGRESS
  // ==========================================

  // Get My Enrollments
  app.get('/api/enrollments/my', authenticateToken, (req: any, res) => {
    const enrollments = db.get('enrollments');
    const courses = db.get('courses');

    const myEnrollments = enrollments.filter((e) => e.studentId === req.user.id);
    const enriched = myEnrollments.map((e) => {
      const course = courses.find((c) => c.id === e.courseId);
      return { ...e, course };
    });

    return res.json(enriched);
  });

  // Enroll in Course
  app.post('/api/enrollments', authenticateToken, (req: any, res) => {
    const { courseId } = req.body;
    if (!courseId) {
      return res.status(400).json({ error: 'Course ID is required.' });
    }

    const enrollments = db.get('enrollments');
    const existing = enrollments.find((e) => e.studentId === req.user.id && e.courseId === courseId);

    if (existing) {
      return res.json(existing);
    }

    const newEnrollment = {
      id: `enr_${Date.now()}`,
      studentId: req.user.id,
      courseId,
      enrolledAt: new Date().toISOString(),
      completedLessonIds: [],
      progressPercent: 0,
    };

    enrollments.push(newEnrollment);
    db.set('enrollments', enrollments);

    // Increment enrolled count in course
    const courses = db.get('courses');
    const courseIndex = courses.findIndex((c) => c.id === courseId);
    if (courseIndex !== -1) {
      courses[courseIndex].enrolledStudentsCount = (courses[courseIndex].enrolledStudentsCount || 0) + 1;
      db.set('courses', courses);
    }

    // Create Notification
    const notifications = db.get('notifications');
    notifications.unshift({
      id: `notif_${Date.now()}`,
      userId: req.user.id,
      title: 'Course Enrollment Successful!',
      message: `You have successfully enrolled in "${courses[courseIndex]?.title || 'your new course'}". Happy learning!`,
      type: 'enrollment',
      isRead: false,
      createdAt: new Date().toISOString(),
    });
    db.set('notifications', notifications);

    return res.status(201).json(newEnrollment);
  });

  // Update Lesson Completion / Progress
  app.post('/api/enrollments/progress', authenticateToken, (req: any, res) => {
    const { courseId, lessonId } = req.body;
    if (!courseId || !lessonId) {
      return res.status(400).json({ error: 'Course ID and Lesson ID are required.' });
    }

    const enrollments = db.get('enrollments');
    const enrollment = enrollments.find((e) => e.studentId === req.user.id && e.courseId === courseId);

    if (!enrollment) {
      return res.status(404).json({ error: 'Enrollment record not found.' });
    }

    if (!enrollment.completedLessonIds.includes(lessonId)) {
      enrollment.completedLessonIds.push(lessonId);
    }

    // Calculate total lessons in course
    const courses = db.get('courses');
    const course = courses.find((c) => c.id === courseId);

    let totalLessonsCount = 0;
    if (course && course.modules) {
      course.modules.forEach((mod: any) => {
        totalLessonsCount += mod.lessons ? mod.lessons.length : 0;
      });
    }

    const percent = totalLessonsCount > 0 
      ? Math.round((enrollment.completedLessonIds.length / totalLessonsCount) * 100) 
      : 100;

    enrollment.progressPercent = Math.min(percent, 100);
    if (enrollment.progressPercent === 100 && !enrollment.completedAt) {
      enrollment.completedAt = new Date().toISOString();
    }

    db.set('enrollments', enrollments);

    return res.json(enrollment);
  });

  // ==========================================
  // QUIZZES & ASSIGNMENTS
  // ==========================================

  // Submit Quiz
  app.post('/api/quizzes/submit', authenticateToken, (req: any, res) => {
    const { quizId, courseId, answers, questions } = req.body;
    if (!quizId || !courseId || !answers || !questions) {
      return res.status(400).json({ error: 'Quiz submission parameters missing.' });
    }

    let correctCount = 0;
    questions.forEach((q: any, idx: number) => {
      if (answers[idx] === q.correctAnswer) {
        correctCount++;
      }
    });

    const percentage = Math.round((correctCount / questions.length) * 100);
    const passed = percentage >= 70;

    const quizResults = db.get('quizResults');
    const result = {
      id: `qres_${Date.now()}`,
      quizId,
      courseId,
      studentId: req.user.id,
      score: correctCount,
      totalQuestions: questions.length,
      percentage,
      passed,
      userAnswers: answers,
      completedAt: new Date().toISOString(),
    };

    quizResults.push(result);
    db.set('quizResults', quizResults);

    // Notification
    const notifications = db.get('notifications');
    notifications.unshift({
      id: `notif_${Date.now()}`,
      userId: req.user.id,
      title: `Quiz Result: ${passed ? 'Passed!' : 'Needs Review'}`,
      message: `You scored ${percentage}% (${correctCount}/${questions.length}) on your quiz.`,
      type: 'quiz',
      isRead: false,
      createdAt: new Date().toISOString(),
    });
    db.set('notifications', notifications);

    return res.json(result);
  });

  // Submit Assignment
  app.post('/api/assignments/submit', authenticateToken, (req: any, res) => {
    const { assignmentId, courseId, content, fileUrl } = req.body;
    if (!assignmentId || !courseId || !content) {
      return res.status(400).json({ error: 'Assignment ID, course ID, and submission content are required.' });
    }

    const submissions = db.get('submissions');
    const newSubmission = {
      id: `sub_${Date.now()}`,
      assignmentId,
      studentId: req.user.id,
      studentName: req.user.name,
      courseId,
      submittedAt: new Date().toISOString(),
      content,
      fileUrl: fileUrl || '',
      status: 'submitted',
    };

    submissions.push(newSubmission);
    db.set('submissions', submissions);

    return res.status(201).json(newSubmission);
  });

  // Get My Submissions
  app.get('/api/assignments/my-submissions', authenticateToken, (req: any, res) => {
    const submissions = db.get('submissions');
    const mySubmissions = submissions.filter((s) => s.studentId === req.user.id);
    return res.json(mySubmissions);
  });

  // Teacher Grade Submission
  app.put('/api/assignments/grade/:submissionId', authenticateToken, requireTeacher, (req: any, res) => {
    const { grade, feedback } = req.body;
    const submissions = db.get('submissions');
    const index = submissions.findIndex((s) => s.id === req.params.submissionId);

    if (index === -1) {
      return res.status(404).json({ error: 'Submission not found.' });
    }

    submissions[index].grade = Number(grade);
    submissions[index].feedback = feedback || '';
    submissions[index].status = 'graded';

    db.set('submissions', submissions);

    // Notify Student
    const notifications = db.get('notifications');
    notifications.unshift({
      id: `notif_${Date.now()}`,
      userId: submissions[index].studentId,
      title: 'Assignment Graded!',
      message: `Your teacher graded your assignment with a score of ${grade}/100.`,
      type: 'assignment',
      isRead: false,
      createdAt: new Date().toISOString(),
    });
    db.set('notifications', notifications);

    return res.json(submissions[index]);
  });

  // ==========================================
  // CERTIFICATES & PAYMENTS
  // ==========================================

  // Generate / View Certificate
  app.post('/api/certificates/generate', authenticateToken, (req: any, res) => {
    const { courseId } = req.body;
    if (!courseId) {
      return res.status(400).json({ error: 'Course ID is required.' });
    }

    const certificates = db.get('certificates');
    const existing = certificates.find((c) => c.studentId === req.user.id && c.courseId === courseId);

    if (existing) {
      return res.json(existing);
    }

    const courses = db.get('courses');
    const course = courses.find((c) => c.id === courseId);

    if (!course) {
      return res.status(404).json({ error: 'Course not found.' });
    }

    const certNumber = `CERT-EDUFLEX-${Math.floor(100000 + Math.random() * 900000)}`;
    const newCert = {
      id: `cert_${Date.now()}`,
      certificateNumber: certNumber,
      studentId: req.user.id,
      studentName: req.user.name,
      courseId,
      courseTitle: course.title,
      teacherName: course.teacherName,
      issuedAt: new Date().toISOString(),
    };

    certificates.push(newCert);
    db.set('certificates', certificates);

    // Create Notification
    const notifications = db.get('notifications');
    notifications.unshift({
      id: `notif_${Date.now()}`,
      userId: req.user.id,
      title: 'Certificate Awarded!',
      message: `Congratulations! Your certificate for "${course.title}" is ready for download.`,
      type: 'certificate',
      isRead: false,
      createdAt: new Date().toISOString(),
    });
    db.set('notifications', notifications);

    return res.status(201).json(newCert);
  });

  // Get My Certificates
  app.get('/api/certificates', authenticateToken, (req: any, res) => {
    const certificates = db.get('certificates');
    const myCerts = certificates.filter((c) => c.studentId === req.user.id);
    return res.json(myCerts);
  });

  // Checkout Payment Endpoint
  app.post('/api/payments/checkout', authenticateToken, (req: any, res) => {
    const { courseId, paymentMethod, amount } = req.body;
    if (!courseId) {
      return res.status(400).json({ error: 'Course ID is required.' });
    }

    const courses = db.get('courses');
    const course = courses.find((c) => c.id === courseId);

    if (!course) {
      return res.status(404).json({ error: 'Course not found.' });
    }

    const paymentId = `PAY-${Math.floor(100000 + Math.random() * 900000)}`;
    const payments = db.get('payments');

    const newPayment = {
      id: `pay_${Date.now()}`,
      paymentId,
      studentId: req.user.id,
      studentName: req.user.name,
      studentEmail: req.user.email,
      courseId,
      courseTitle: course.title,
      amount: amount !== undefined ? amount : (course.discountPrice || course.price),
      paymentMethod: paymentMethod || 'Credit Card',
      status: 'completed',
      createdAt: new Date().toISOString(),
    };

    payments.unshift(newPayment);
    db.set('payments', payments);

    // Auto enroll student
    const enrollments = db.get('enrollments');
    const existingEnrollment = enrollments.find((e) => e.studentId === req.user.id && e.courseId === courseId);

    if (!existingEnrollment) {
      enrollments.push({
        id: `enr_${Date.now()}`,
        studentId: req.user.id,
        courseId,
        enrolledAt: new Date().toISOString(),
        completedLessonIds: [],
        progressPercent: 0,
      });
      db.set('enrollments', enrollments);

      course.enrolledStudentsCount = (course.enrolledStudentsCount || 0) + 1;
      db.set('courses', courses);
    }

    return res.status(201).json({ payment: newPayment, message: 'Payment successful! Enrolled.' });
  });

  // Get Payments (Admin or User)
  app.get('/api/payments/my', authenticateToken, (req: any, res) => {
    const payments = db.get('payments');
    if (req.user.role === 'admin') {
      return res.json(payments);
    }
    const myPayments = payments.filter((p) => p.studentId === req.user.id);
    return res.json(myPayments);
  });

  // ==========================================
  // REVIEWS & CATEGORIES
  // ==========================================

  app.get('/api/reviews/:courseId', (req, res) => {
    const reviews = db.get('reviews');
    const courseReviews = reviews.filter((r) => r.courseId === req.params.courseId);
    return res.json(courseReviews);
  });

  app.post('/api/reviews', authenticateToken, (req: any, res) => {
    const { courseId, rating, comment } = req.body;
    if (!courseId || !rating || !comment) {
      return res.status(400).json({ error: 'Course ID, rating, and comment are required.' });
    }

    const reviews = db.get('reviews');
    const newReview = {
      id: `rev_${Date.now()}`,
      courseId,
      userId: req.user.id,
      userName: req.user.name,
      userAvatar: req.user.avatar || '',
      rating: Number(rating),
      comment,
      createdAt: new Date().toISOString(),
    };

    reviews.unshift(newReview);
    db.set('reviews', reviews);

    // Recalculate average course rating
    const courses = db.get('courses');
    const course = courses.find((c) => c.id === courseId);
    if (course) {
      const courseReviews = reviews.filter((r) => r.courseId === courseId);
      const totalRating = courseReviews.reduce((sum, r) => sum + r.rating, 0);
      course.rating = Number((totalRating / courseReviews.length).toFixed(1));
      course.reviewsCount = courseReviews.length;
      db.set('courses', courses);
    }

    return res.status(201).json(newReview);
  });

  app.get('/api/categories', (req, res) => {
    const categories = db.get('categories');
    return res.json(categories);
  });

  app.post('/api/categories', authenticateToken, requireAdmin, (req, res) => {
    const { name, iconName, description } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'Category name is required.' });
    }

    const categories = db.get('categories');
    const newCat = {
      id: `cat_${Date.now()}`,
      name,
      iconName: iconName || 'Folder',
      courseCount: 0,
      description: description || '',
    };

    categories.push(newCat);
    db.set('categories', categories);

    return res.status(201).json(newCat);
  });

  // ==========================================
  // NOTIFICATIONS & DOUBTS
  // ==========================================

  app.get('/api/notifications', authenticateToken, (req: any, res) => {
    const notifications = db.get('notifications');
    const myNotifs = notifications.filter((n) => n.userId === req.user.id);
    return res.json(myNotifs);
  });

  app.put('/api/notifications/read-all', authenticateToken, (req: any, res) => {
    const notifications = db.get('notifications');
    notifications.forEach((n) => {
      if (n.userId === req.user.id) {
        n.isRead = true;
      }
    });
    db.set('notifications', notifications);
    return res.json({ message: 'Notifications marked as read.' });
  });

  app.get('/api/doubts/:courseId', (req, res) => {
    const doubts = db.get('doubts');
    const courseDoubts = doubts.filter((d) => d.courseId === req.params.courseId);
    return res.json(courseDoubts);
  });

  app.post('/api/doubts', authenticateToken, (req: any, res) => {
    const { courseId, lessonId, question } = req.body;
    if (!courseId || !question) {
      return res.status(400).json({ error: 'Course ID and question are required.' });
    }

    const doubts = db.get('doubts');
    const newDoubt = {
      id: `dbt_${Date.now()}`,
      courseId,
      studentId: req.user.id,
      studentName: req.user.name,
      lessonId: lessonId || '',
      question,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    doubts.unshift(newDoubt);
    db.set('doubts', doubts);

    return res.status(201).json(newDoubt);
  });

  app.put('/api/doubts/:id/answer', authenticateToken, requireTeacher, (req: any, res) => {
    const { answer } = req.body;
    const doubts = db.get('doubts');
    const index = doubts.findIndex((d) => d.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({ error: 'Doubt not found.' });
    }

    doubts[index].answer = answer;
    doubts[index].teacherName = req.user.name;
    doubts[index].status = 'answered';

    db.set('doubts', doubts);

    return res.json(doubts[index]);
  });

  // ==========================================
  // ADMIN & TEACHER DASHBOARD STATS
  // ==========================================

  app.get('/api/admin/stats', authenticateToken, requireAdmin, (req, res) => {
    const users = db.get('users');
    const courses = db.get('courses');
    const payments = db.get('payments');

    const totalStudents = users.filter((u) => u.role === 'student').length;
    const totalTeachers = users.filter((u) => u.role === 'teacher').length;
    const pendingTeachers = users.filter((u) => u.role === 'teacher' && !u.isApproved).length;
    const totalRevenue = payments.reduce((sum, p) => sum + (p.amount || 0), 0);

    return res.json({
      totalUsers: users.length,
      totalStudents,
      totalTeachers,
      pendingTeachers,
      totalCourses: courses.length,
      totalRevenue: Number(totalRevenue.toFixed(2)),
    });
  });

  app.get('/api/admin/users', authenticateToken, requireAdmin, (req, res) => {
    const users = db.get('users');
    const sanitized = users.map(({ passwordHash, ...u }) => u);
    return res.json(sanitized);
  });

  app.put('/api/admin/approve-teacher/:id', authenticateToken, requireAdmin, (req, res) => {
    const users = db.get('users');
    const user = users.find((u) => u.id === req.params.id);

    if (!user) {
      return res.status(404).json({ error: 'Teacher account not found.' });
    }

    user.isApproved = true;
    db.set('users', users);

    // Notify Teacher
    const notifications = db.get('notifications');
    notifications.unshift({
      id: `notif_${Date.now()}`,
      userId: user.id,
      title: 'Teacher Account Approved!',
      message: 'Congratulations! Your teacher account has been approved by the admin. You can now publish courses.',
      type: 'system',
      isRead: false,
      createdAt: new Date().toISOString(),
    });
    db.set('notifications', notifications);

    return res.json({ message: 'Teacher approved successfully.', user });
  });

  app.delete('/api/admin/users/:id', authenticateToken, requireAdmin, (req, res) => {
    let users = db.get('users');
    users = users.filter((u) => u.id !== req.params.id);
    db.set('users', users);
    return res.json({ message: 'User deleted.' });
  });

  // File Upload Route
  app.post('/api/upload', authenticateToken, upload.single('file'), (req: any, res) => {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded.' });
    }
    const fileUrl = `/uploads/${req.file.filename}`;
    return res.json({ fileUrl, originalName: req.file.originalname, size: req.file.size });
  });

  // Vite Dev Server / Static Production Serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 EduFlex Full-Stack Server running on http://localhost:${PORT}`);
  });
}

startServer();
