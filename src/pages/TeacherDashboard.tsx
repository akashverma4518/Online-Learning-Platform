import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Course, Submission, StudentDoubt } from '../types';
import {
  PlusCircle,
  BookOpen,
  Users,
  DollarSign,
  Star,
  Edit,
  Trash2,
  CheckCircle,
  MessageSquare,
  FileText,
  Video,
  Send,
  Upload,
  Layers,
  Sparkles,
} from 'lucide-react';

export const TeacherDashboard: React.FC = () => {
  const { user } = useAuth();

  const [courses, setCourses] = useState<Course[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [doubts, setDoubts] = useState<StudentDoubt[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<'my-courses' | 'create-course' | 'grading' | 'doubts'>('my-courses');

  // Grading state
  const [selectedSub, setSelectedSub] = useState<Submission | null>(null);
  const [gradeInput, setGradeInput] = useState<number>(100);
  const [feedbackInput, setFeedbackInput] = useState('');
  const [isGrading, setIsGrading] = useState(false);

  // Doubts answer state
  const [selectedDoubt, setSelectedDoubt] = useState<StudentDoubt | null>(null);
  const [answerInput, setAnswerInput] = useState('');

  // Course Creation Wizard Form State
  const [cTitle, setCTitle] = useState('');
  const [cDesc, setCDesc] = useState('');
  const [cCategory, setCCategory] = useState('Web Development');
  const [cLevel, setCLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels'>('All Levels');
  const [cPrice, setCPrice] = useState<number>(49.99);
  const [cDiscountPrice, setCDiscountPrice] = useState<number>(14.99);
  const [cDuration, setCDuration] = useState<number>(12);
  const [cThumbnail, setCThumbnail] = useState('https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=800');
  const [isCreatingCourse, setIsCreatingCourse] = useState(false);

  // Simple Module/Lesson Builder State inside Creation Wizard
  const [modTitle, setModTitle] = useState('Module 1: Getting Started');
  const [lesTitle, setLesTitle] = useState('Lesson 1: Introduction');
  const [lesVideoUrl, setLesVideoUrl] = useState('https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4');
  const [lesDuration, setLesDuration] = useState('10:00');

  useEffect(() => {
    loadTeacherData();
  }, []);

  const loadTeacherData = async () => {
    setIsLoading(true);
    try {
      if (user) {
        const [courseList, catList] = await Promise.all([
          api.getCourses({ teacherId: user.id }),
          api.getCategories(),
        ]);
        setCourses(courseList);
        setCategories(catList);

        // Fetch submissions and doubts for teacher's courses
        const allSubs = await api.getMySubmissions(); // or teacher scoped
        setSubmissions(allSubs);
      }
    } catch (err) {
      console.error('Failed to load teacher data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateCourseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreatingCourse(true);

    try {
      const newCourseData = {
        title: cTitle,
        description: cDesc,
        category: cCategory,
        level: cLevel,
        price: Number(cPrice),
        discountPrice: Number(cDiscountPrice),
        durationHours: Number(cDuration),
        thumbnail: cThumbnail,
        modules: [
          {
            id: `mod_${Date.now()}`,
            title: modTitle,
            lessons: [
              {
                id: `les_${Date.now()}`,
                title: lesTitle,
                duration: lesDuration,
                videoUrl: lesVideoUrl,
                summaryText: 'In this lesson, we cover core fundamentals and setup guidance.',
                isFreePreview: true,
              },
            ],
          },
        ],
      };

      const created = await api.createCourse(newCourseData);
      setCourses([created, ...courses]);
      setActiveTab('my-courses');

      // Reset
      setCTitle('');
      setCDesc('');
    } catch (err) {
      console.error('Course creation failed:', err);
    } finally {
      setIsCreatingCourse(false);
    }
  };

  const handleDeleteCourse = async (courseId: string) => {
    if (!window.confirm('Are you sure you want to delete this course?')) return;
    try {
      await api.deleteCourse(courseId);
      setCourses(courses.filter((c) => c.id !== courseId));
    } catch (err) {
      console.error('Failed to delete course:', err);
    }
  };

  const handleGradeSubmission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSub) return;

    setIsGrading(true);
    try {
      const updated = await api.gradeSubmission(selectedSub.id, {
        grade: Number(gradeInput),
        feedback: feedbackInput,
      });

      setSubmissions(submissions.map((s) => (s.id === selectedSub.id ? updated : s)));
      setSelectedSub(null);
      setFeedbackInput('');
    } catch (err) {
      console.error('Grading error:', err);
    } finally {
      setIsGrading(false);
    }
  };

  const handleAnswerDoubt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDoubt || !answerInput.trim()) return;

    try {
      const updated = await api.answerDoubt(selectedDoubt.id, answerInput.trim());
      setDoubts(doubts.map((d) => (d.id === selectedDoubt.id ? updated : d)));
      setSelectedDoubt(null);
      setAnswerInput('');
    } catch (err) {
      console.error('Answer doubt error:', err);
    }
  };

  // Stats calculation
  const totalStudents = courses.reduce((sum, c) => sum + (c.enrolledStudentsCount || 0), 0);
  const totalRevenue = courses.reduce((sum, c) => sum + (c.enrolledStudentsCount || 0) * (c.discountPrice || c.price || 0), 0);
  const avgRating = courses.length > 0 ? (courses.reduce((sum, c) => sum + c.rating, 0) / courses.length).toFixed(1) : '5.0';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Teacher Banner & Approval Warning */}
      {!user?.isApproved && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-600 shrink-0" />
            <span>
              <strong>Pending Admin Approval:</strong> You can draft courses and design curriculum. Admin approval is required before courses are publicly listed.
            </span>
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-6 rounded-3xl glass-card shadow-lg flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Total Revenue</p>
            <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">${totalRevenue.toFixed(2)}</p>
          </div>
          <div className="w-12 h-12 rounded-2xl glass-button text-emerald-500 flex items-center justify-center">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        <div className="p-6 rounded-3xl glass-card shadow-lg flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Total Enrolled Students</p>
            <p className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">{totalStudents.toLocaleString()}</p>
          </div>
          <div className="w-12 h-12 rounded-2xl glass-button text-indigo-500 flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="p-6 rounded-3xl glass-card shadow-lg flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Active Courses</p>
            <p className="text-2xl font-extrabold text-purple-600 dark:text-purple-400 mt-1">{courses.length}</p>
          </div>
          <div className="w-12 h-12 rounded-2xl glass-button text-purple-500 flex items-center justify-center">
            <BookOpen className="w-6 h-6" />
          </div>
        </div>

        <div className="p-6 rounded-3xl glass-card shadow-lg flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Avg Instructor Rating</p>
            <p className="text-2xl font-extrabold text-amber-500 mt-1">{avgRating}★</p>
          </div>
          <div className="w-12 h-12 rounded-2xl glass-button text-amber-500 flex items-center justify-center">
            <Star className="w-6 h-6 fill-current" />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-white/10 dark:border-white/5 pb-2 overflow-x-auto no-scrollbar">
        <button
          onClick={() => setActiveTab('my-courses')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            activeTab === 'my-courses' ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-500/20' : 'glass-button text-slate-600 dark:text-slate-300'
          }`}
        >
          My Created Courses ({courses.length})
        </button>
        <button
          onClick={() => setActiveTab('create-course')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            activeTab === 'create-course' ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-500/20' : 'glass-button text-slate-600 dark:text-slate-300'
          }`}
        >
          Create New Course
        </button>
        <button
          onClick={() => setActiveTab('grading')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            activeTab === 'grading' ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-500/20' : 'glass-button text-slate-600 dark:text-slate-300'
          }`}
        >
          Student Assignments ({submissions.length})
        </button>
      </div>

      {/* TAB 1: MY COURSES */}
      {activeTab === 'my-courses' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <div
              key={course.id}
              className="glass-card p-5 rounded-3xl shadow-lg flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-video rounded-2xl overflow-hidden mb-3">
                  <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover" />
                </div>

                <h3 className="font-bold text-slate-900 dark:text-white text-base line-clamp-2 mb-2">
                  {course.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-3">
                  {course.description}
                </p>

                <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-white/10 dark:border-white/5">
                  <span>Students: {course.enrolledStudentsCount}</span>
                  <span className="font-bold text-slate-900 dark:text-white">${course.discountPrice || course.price}</span>
                </div>
              </div>

              <div className="pt-4 mt-3 flex items-center justify-between gap-2">
                <button
                  onClick={() => handleDeleteCourse(course.id)}
                  className="p-2 text-rose-600 hover:bg-rose-500/10 rounded-xl transition-colors"
                  title="Delete Course"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <Link
                  to={`/courses/${course.id}`}
                  className="px-4 py-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  View Public Page
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: CREATE COURSE WIZARD */}
      {activeTab === 'create-course' && (
        <div className="max-w-3xl mx-auto glass-panel p-8 rounded-3xl shadow-xl space-y-6">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Build & Publish New Course</h2>

          <form onSubmit={handleCreateCourseSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Course Title</label>
              <input
                type="text"
                required
                value={cTitle}
                onChange={(e) => setCTitle(e.target.value)}
                placeholder="e.g. Master Next.js 15 & Server Actions Architecture"
                className="w-full p-2.5 text-xs glass-input rounded-xl text-slate-900 dark:text-white"
                id="create-course-title"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Description</label>
              <textarea
                rows={3}
                required
                value={cDesc}
                onChange={(e) => setCDesc(e.target.value)}
                placeholder="Detailed course overview..."
                className="w-full p-2.5 text-xs glass-input rounded-xl text-slate-900 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Category</label>
                <select
                  value={cCategory}
                  onChange={(e) => setCCategory(e.target.value)}
                  className="w-full p-2.5 text-xs glass-input rounded-xl text-slate-900 dark:text-white cursor-pointer"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.name} className="bg-slate-900 text-white">
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Level</label>
                <select
                  value={cLevel}
                  onChange={(e: any) => setCLevel(e.target.value)}
                  className="w-full p-2.5 text-xs glass-input rounded-xl text-slate-900 dark:text-white cursor-pointer"
                >
                  <option value="All Levels" className="bg-slate-900 text-white">All Levels</option>
                  <option value="Beginner" className="bg-slate-900 text-white">Beginner</option>
                  <option value="Intermediate" className="bg-slate-900 text-white">Intermediate</option>
                  <option value="Advanced" className="bg-slate-900 text-white">Advanced</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Original Price ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={cPrice}
                  onChange={(e) => setCPrice(Number(e.target.value))}
                  className="w-full p-2.5 text-xs glass-input rounded-xl text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Discount Price ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={cDiscountPrice}
                  onChange={(e) => setCDiscountPrice(Number(e.target.value))}
                  className="w-full p-2.5 text-xs glass-input rounded-xl text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Duration (Hours)</label>
                <input
                  type="number"
                  value={cDuration}
                  onChange={(e) => setCDuration(Number(e.target.value))}
                  className="w-full p-2.5 text-xs glass-input rounded-xl text-slate-900 dark:text-white"
                />
              </div>
            </div>

            {/* Thumbnail URL */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Thumbnail Image URL</label>
              <input
                type="text"
                value={cThumbnail}
                onChange={(e) => setCThumbnail(e.target.value)}
                className="w-full p-2.5 text-xs glass-input rounded-xl text-slate-900 dark:text-white"
              />
            </div>

            {/* First Lesson Config */}
            <div className="p-4 rounded-2xl glass-card space-y-3">
              <h4 className="font-bold text-xs text-indigo-600 dark:text-indigo-300">First Curriculum Lesson</h4>
              <input
                type="text"
                value={lesTitle}
                onChange={(e) => setLesTitle(e.target.value)}
                placeholder="Lesson title"
                className="w-full p-2 text-xs glass-input rounded-lg text-slate-900 dark:text-white"
              />
              <input
                type="text"
                value={lesVideoUrl}
                onChange={(e) => setLesVideoUrl(e.target.value)}
                placeholder="Video MP4 URL"
                className="w-full p-2 text-xs glass-input rounded-lg text-slate-900 dark:text-white"
              />
            </div>

            <button
              type="submit"
              disabled={isCreatingCourse}
              className="w-full py-3 text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 rounded-xl shadow-lg shadow-indigo-500/20"
            >
              {isCreatingCourse ? 'Publishing Course...' : 'Publish Course'}
            </button>
          </form>
        </div>
      )}

      {/* TAB 3: ASSIGNMENT GRADING PORTAL */}
      {activeTab === 'grading' && (
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Student Assignment Submissions</h2>

          <div className="glass-panel rounded-3xl overflow-hidden shadow-xl">
            <div className="divide-y divide-white/10 dark:divide-white/5">
              {submissions.map((sub) => (
                <div key={sub.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900 dark:text-white">{sub.studentName}</span>
                      <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full ${
                        sub.status === 'graded' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      }`}>
                        {sub.status.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">"{sub.content}"</p>
                    {sub.fileUrl && (
                      <a href={sub.fileUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-indigo-500 hover:underline">
                        View Attached File
                      </a>
                    )}
                  </div>

                  <button
                    onClick={() => setSelectedSub(sub)}
                    className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shrink-0 shadow-md"
                  >
                    {sub.status === 'graded' ? `Edit Grade (${sub.grade}/100)` : 'Grade Submission'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Grading Modal */}
      {selectedSub && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-panel rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/10 dark:border-white/5">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">Grade Student Submission</h3>
              <button onClick={() => setSelectedSub(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleGradeSubmission} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Score (0 - 100)</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={gradeInput}
                  onChange={(e) => setGradeInput(Number(e.target.value))}
                  className="w-full p-2.5 text-xs glass-input rounded-xl text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Feedback</label>
                <textarea
                  rows={3}
                  value={feedbackInput}
                  onChange={(e) => setFeedbackInput(e.target.value)}
                  placeholder="Provide feedback on code structure or accuracy..."
                  className="w-full p-2.5 text-xs glass-input rounded-xl text-slate-900 dark:text-white"
                />
              </div>

              <button
                type="submit"
                disabled={isGrading}
                className="w-full py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-md"
              >
                {isGrading ? 'Saving Grade...' : 'Save Grade & Feedback'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
