import { User, Course, Category, Review, Enrollment, Certificate, Payment, Notification, StudentDoubt } from '../types';

const API_BASE = '/api';

const getHeaders = (isJson = true) => {
  const token = localStorage.getItem('eduflex_token');
  const headers: Record<string, string> = {};
  if (isJson) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

async function handleResponse<T>(res: Response): Promise<T> {
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'An error occurred with the request.');
  }
  return data as T;
}

export const api = {
  // Auth
  login: async (credentials: any) => {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(credentials),
    });
    return handleResponse<{ user: User; token: string }>(res);
  },

  register: async (userData: any) => {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(userData),
    });
    return handleResponse<{ user: User; token: string }>(res);
  },

  getMe: async () => {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: getHeaders(),
    });
    return handleResponse<{ user: User }>(res);
  },

  updateProfile: async (data: any) => {
    const res = await fetch(`${API_BASE}/auth/profile`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse<{ user: User }>(res);
  },

  changePassword: async (passwords: any) => {
    const res = await fetch(`${API_BASE}/auth/change-password`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(passwords),
    });
    return handleResponse<{ message: string }>(res);
  },

  forgotPassword: async (email: string) => {
    const res = await fetch(`${API_BASE}/auth/forgot-password`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ email }),
    });
    return handleResponse<{ message: string }>(res);
  },

  // Courses
  getCourses: async (params?: Record<string, string>) => {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/courses?${query}`);
    return handleResponse<Course[]>(res);
  },

  getCourseById: async (id: string) => {
    const res = await fetch(`${API_BASE}/courses/${id}`);
    return handleResponse<Course>(res);
  },

  createCourse: async (courseData: any) => {
    const res = await fetch(`${API_BASE}/courses`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(courseData),
    });
    return handleResponse<Course>(res);
  },

  updateCourse: async (id: string, courseData: any) => {
    const res = await fetch(`${API_BASE}/courses/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(courseData),
    });
    return handleResponse<Course>(res);
  },

  deleteCourse: async (id: string) => {
    const res = await fetch(`${API_BASE}/courses/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    return handleResponse<{ message: string }>(res);
  },

  // Enrollments & Progress
  getMyEnrollments: async () => {
    const res = await fetch(`${API_BASE}/enrollments/my`, {
      headers: getHeaders(),
    });
    return handleResponse<(Enrollment & { course?: Course })[]>(res);
  },

  enroll: async (courseId: string) => {
    const res = await fetch(`${API_BASE}/enrollments`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ courseId }),
    });
    return handleResponse<Enrollment>(res);
  },

  updateProgress: async (courseId: string, lessonId: string) => {
    const res = await fetch(`${API_BASE}/enrollments/progress`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ courseId, lessonId }),
    });
    return handleResponse<Enrollment>(res);
  },

  // Quizzes & Assignments
  submitQuiz: async (data: { quizId: string; courseId: string; answers: number[]; questions: any[] }) => {
    const res = await fetch(`${API_BASE}/quizzes/submit`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse<any>(res);
  },

  submitAssignment: async (data: { assignmentId: string; courseId: string; content: string; fileUrl?: string }) => {
    const res = await fetch(`${API_BASE}/assignments/submit`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse<any>(res);
  },

  getMySubmissions: async () => {
    const res = await fetch(`${API_BASE}/assignments/my-submissions`, {
      headers: getHeaders(),
    });
    return handleResponse<any[]>(res);
  },

  gradeSubmission: async (submissionId: string, gradeData: { grade: number; feedback: string }) => {
    const res = await fetch(`${API_BASE}/assignments/grade/${submissionId}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(gradeData),
    });
    return handleResponse<any>(res);
  },

  // Certificates & Payments
  generateCertificate: async (courseId: string) => {
    const res = await fetch(`${API_BASE}/certificates/generate`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ courseId }),
    });
    return handleResponse<Certificate>(res);
  },

  getMyCertificates: async () => {
    const res = await fetch(`${API_BASE}/certificates`, {
      headers: getHeaders(),
    });
    return handleResponse<Certificate[]>(res);
  },

  processPayment: async (data: { courseId: string; paymentMethod: string; amount?: number }) => {
    const res = await fetch(`${API_BASE}/payments/checkout`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse<{ payment: Payment; message: string }>(res);
  },

  getMyPayments: async () => {
    const res = await fetch(`${API_BASE}/payments/my`, {
      headers: getHeaders(),
    });
    return handleResponse<Payment[]>(res);
  },

  // Reviews & Categories
  getReviews: async (courseId: string) => {
    const res = await fetch(`${API_BASE}/reviews/${courseId}`);
    return handleResponse<Review[]>(res);
  },

  addReview: async (reviewData: { courseId: string; rating: number; comment: string }) => {
    const res = await fetch(`${API_BASE}/reviews`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(reviewData),
    });
    return handleResponse<Review>(res);
  },

  getCategories: async () => {
    const res = await fetch(`${API_BASE}/categories`);
    return handleResponse<Category[]>(res);
  },

  createCategory: async (data: { name: string; iconName?: string; description?: string }) => {
    const res = await fetch(`${API_BASE}/categories`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse<Category>(res);
  },

  // Notifications & Doubts
  getNotifications: async () => {
    const res = await fetch(`${API_BASE}/notifications`, {
      headers: getHeaders(),
    });
    return handleResponse<Notification[]>(res);
  },

  markNotificationsRead: async () => {
    const res = await fetch(`${API_BASE}/notifications/read-all`, {
      method: 'PUT',
      headers: getHeaders(),
    });
    return handleResponse<{ message: string }>(res);
  },

  getDoubts: async (courseId: string) => {
    const res = await fetch(`${API_BASE}/doubts/${courseId}`);
    return handleResponse<StudentDoubt[]>(res);
  },

  askDoubt: async (data: { courseId: string; lessonId?: string; question: string }) => {
    const res = await fetch(`${API_BASE}/doubts`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse<StudentDoubt>(res);
  },

  answerDoubt: async (id: string, answer: string) => {
    const res = await fetch(`${API_BASE}/doubts/${id}/answer`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ answer }),
    });
    return handleResponse<StudentDoubt>(res);
  },

  // Admin & Upload
  getAdminStats: async () => {
    const res = await fetch(`${API_BASE}/admin/stats`, {
      headers: getHeaders(),
    });
    return handleResponse<any>(res);
  },

  getAdminUsers: async () => {
    const res = await fetch(`${API_BASE}/admin/users`, {
      headers: getHeaders(),
    });
    return handleResponse<User[]>(res);
  },

  approveTeacher: async (id: string) => {
    const res = await fetch(`${API_BASE}/admin/approve-teacher/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
    });
    return handleResponse<any>(res);
  },

  deleteUser: async (id: string) => {
    const res = await fetch(`${API_BASE}/admin/users/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    return handleResponse<any>(res);
  },

  uploadFile: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const token = localStorage.getItem('eduflex_token');

    const res = await fetch(`${API_BASE}/upload`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    return handleResponse<{ fileUrl: string; originalName: string; size: number }>(res);
  },
};
