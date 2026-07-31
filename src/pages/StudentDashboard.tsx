import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Award,
  CheckCircle,
  Clock,
  Video,
  FileText,
  HelpCircle,
  Download,
  Upload,
  User,
  Lock,
  MessageSquare,
  Sparkles,
  ChevronRight,
  Star,
  Layers,
  Send,
} from 'lucide-react';
import { Course, Enrollment, Lesson, Quiz, Certificate, Submission, StudentDoubt } from '../types';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { VideoPlayer } from '../components/VideoPlayer';
import { QuizModal } from '../components/QuizModal';
import { AssignmentModal } from '../components/AssignmentModal';
import { CertificateView } from '../components/CertificateView';

export const StudentDashboard: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();

  const [enrollments, setEnrollments] = useState<(Enrollment & { course?: Course })[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [doubts, setDoubts] = useState<StudentDoubt[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<'classroom' | 'my-courses' | 'certificates' | 'profile'>('my-courses');

  // Modals state
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [activeAssignment, setActiveAssignment] = useState<any | null>(null);
  const [viewCertificate, setViewCertificate] = useState<Certificate | null>(null);

  // Ask Doubt state
  const [doubtQuestion, setDoubtQuestion] = useState('');
  const [isAskingDoubt, setIsAskingDoubt] = useState(false);

  // Profile Form state
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profileBio, setProfileBio] = useState(user?.bio || '');
  const [profileTitle, setProfileTitle] = useState(user?.title || '');
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [profileMsg, setProfileMsg] = useState('');

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      const [enrData, certsData, subData] = await Promise.all([
        api.getMyEnrollments(),
        api.getMyCertificates(),
        api.getMySubmissions(),
      ]);

      setEnrollments(enrData);
      setCertificates(certsData);
      setSubmissions(subData);

      const requestedCourseId = searchParams.get('courseId');
      if (requestedCourseId) {
        const targetEnr = enrData.find((e) => e.courseId === requestedCourseId);
        if (targetEnr && targetEnr.course) {
          setSelectedCourse(targetEnr.course);
          const firstLesson = targetEnr.course.modules?.[0]?.lessons?.[0];
          if (firstLesson) setCurrentLesson(firstLesson);
          setActiveTab('classroom');
          loadDoubts(targetEnr.course.id);
        }
      } else if (enrData.length > 0 && enrData[0].course) {
        setSelectedCourse(enrData[0].course);
        const firstLesson = enrData[0].course.modules?.[0]?.lessons?.[0];
        if (firstLesson) setCurrentLesson(firstLesson);
      }
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const loadDoubts = async (courseId: string) => {
    try {
      const data = await api.getDoubts(courseId);
      setDoubts(data);
    } catch (err) {
      console.error('Failed to load doubts:', err);
    }
  };

  const handleSelectCourse = (course: Course) => {
    setSelectedCourse(course);
    const firstLesson = course.modules?.[0]?.lessons?.[0];
    if (firstLesson) setCurrentLesson(firstLesson);
    setActiveTab('classroom');
    loadDoubts(course.id);
  };

  const handleLessonComplete = async (lessonId: string) => {
    if (!selectedCourse) return;
    try {
      const updated = await api.updateProgress(selectedCourse.id, lessonId);
      setEnrollments((prev) =>
        prev.map((e) => (e.courseId === selectedCourse.id ? { ...e, ...updated } : e))
      );
    } catch (err) {
      console.error('Progress update failed:', err);
    }
  };

  const handleAskDoubt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse || !doubtQuestion.trim()) return;

    setIsAskingDoubt(true);
    try {
      const created = await api.askDoubt({
        courseId: selectedCourse.id,
        lessonId: currentLesson?.id,
        question: doubtQuestion.trim(),
      });
      setDoubts([created, ...doubts]);
      setDoubtQuestion('');
    } catch (err) {
      console.error('Failed to post doubt:', err);
    } finally {
      setIsAskingDoubt(false);
    }
  };

  const handleGenerateCertificate = async (courseId: string) => {
    try {
      const cert = await api.generateCertificate(courseId);
      setCertificates((prev) => [...prev, cert]);
      setViewCertificate(cert);
    } catch (err) {
      console.error('Certificate generation failed:', err);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.updateProfile({
        name: profileName,
        bio: profileBio,
        title: profileTitle,
      });
      updateUser(res.user);
      setProfileMsg('Profile updated successfully!');
    } catch (err) {
      console.error('Profile update error:', err);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!oldPassword || !newPassword) return;
    try {
      await api.changePassword({ oldPassword, newPassword });
      setProfileMsg('Password changed successfully!');
      setOldPassword('');
      setNewPassword('');
    } catch (err) {
      console.error('Password change error:', err);
    }
  };

  const currentEnrollment = enrollments.find((e) => e.courseId === selectedCourse?.id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6 glass-panel rounded-3xl shadow-2xl">
        <div className="flex items-center gap-4">
          <img
            src={user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name}`}
            alt={user?.name}
            className="w-16 h-16 rounded-2xl object-cover border-2 border-indigo-400/80 shadow-md"
          />
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Welcome back, {user?.name}!</h1>
            <p className="text-xs text-indigo-600 dark:text-indigo-300 mt-1">{user?.bio || 'Keep building skills every day.'}</p>
          </div>
        </div>

        {/* Dashboard Navigation Tabs */}
        <div className="flex items-center gap-2 glass-card p-1.5 rounded-2xl">
          <button
            onClick={() => setActiveTab('my-courses')}
            className={`px-3.5 py-2 text-xs font-bold rounded-xl transition-all ${
              activeTab === 'my-courses'
                ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-500/20'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            My Courses ({enrollments.length})
          </button>
          <button
            onClick={() => setActiveTab('classroom')}
            disabled={!selectedCourse}
            className={`px-3.5 py-2 text-xs font-bold rounded-xl transition-all disabled:opacity-40 ${
              activeTab === 'classroom'
                ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-500/20'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Interactive Classroom
          </button>
          <button
            onClick={() => setActiveTab('certificates')}
            className={`px-3.5 py-2 text-xs font-bold rounded-xl transition-all ${
              activeTab === 'certificates'
                ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-500/20'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Certificates ({certificates.length})
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`px-3.5 py-2 text-xs font-bold rounded-xl transition-all ${
              activeTab === 'profile'
                ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-500/20'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Profile
          </button>
        </div>
      </div>

      {/* TAB 1: MY COURSES */}
      {activeTab === 'my-courses' && (
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Purchased & Enrolled Courses</h2>

          {enrollments.length === 0 ? (
            <div className="text-center py-16 glass-panel rounded-3xl">
              <BookOpen className="w-12 h-12 text-slate-400 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">You haven't enrolled in any courses yet</h3>
              <p className="text-xs text-slate-500 mt-1 mb-4">Browse our catalog to start learning today.</p>
              <button
                onClick={() => navigate('/courses')}
                className="px-6 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-md"
              >
                Browse Catalog
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {enrollments.map((enr) => {
                const c = enr.course;
                if (!c) return null;
                return (
                  <div
                    key={enr.id}
                    className="glass-card p-5 rounded-3xl shadow-lg flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative aspect-video rounded-2xl overflow-hidden mb-4">
                        <img src={c.thumbnail} alt={c.title} className="w-full h-full object-cover" />
                        <span className="absolute top-2 left-2 px-2.5 py-1 text-[10px] font-bold rounded-full bg-slate-900/80 backdrop-blur-md text-white">
                          {c.category}
                        </span>
                      </div>

                      <h3 className="font-bold text-slate-900 dark:text-white text-base line-clamp-2 mb-2">
                        {c.title}
                      </h3>

                      {/* Progress bar */}
                      <div className="space-y-1.5 my-3">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-500">Course Progress</span>
                          <span className="font-bold text-indigo-600 dark:text-indigo-400">{enr.progressPercent}%</span>
                        </div>
                        <div className="w-full h-2 bg-slate-200/50 dark:bg-slate-700/50 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 transition-all duration-500"
                            style={{ width: `${enr.progressPercent}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-white/10 dark:border-white/5 flex items-center justify-between">
                      {enr.progressPercent === 100 ? (
                        <button
                          onClick={() => handleGenerateCertificate(c.id)}
                          className="px-3.5 py-1.5 text-xs font-bold rounded-xl bg-amber-500 text-slate-950 flex items-center gap-1 shadow-sm"
                        >
                          <Award className="w-3.5 h-3.5" /> Get Certificate
                        </button>
                      ) : (
                        <span className="text-xs text-slate-500">In Progress</span>
                      )}

                      <button
                        onClick={() => handleSelectCourse(c)}
                        className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm"
                      >
                        Continue Lesson
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: INTERACTIVE CLASSROOM */}
      {activeTab === 'classroom' && selectedCourse && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Main Player & Lesson Details */}
          <div className="lg:col-span-2 space-y-6">
            <div className="glass-panel p-4 sm:p-6 rounded-3xl shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    {selectedCourse.title}
                  </span>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">{currentLesson?.title || 'Lesson Player'}</h2>
                </div>

                <button
                  onClick={() => currentLesson && handleLessonComplete(currentLesson.id)}
                  className="px-3.5 py-1.5 text-xs font-bold rounded-xl bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5 hover:bg-emerald-500/30 transition-all backdrop-blur-md"
                >
                  <CheckCircle className="w-4 h-4 text-emerald-500" /> Mark Completed
                </button>
              </div>

              {/* Video Component */}
              {currentLesson?.videoUrl ? (
                <VideoPlayer
                  src={currentLesson.videoUrl}
                  title={currentLesson.title}
                  onEnded={() => currentLesson && handleLessonComplete(currentLesson.id)}
                />
              ) : (
                <div className="aspect-video glass-card rounded-2xl flex items-center justify-center text-slate-400 text-xs">
                  Select a lesson to begin video playback.
                </div>
              )}

              {/* Lesson Summary & Attachments */}
              {currentLesson && (
                <div className="pt-4 border-t border-white/10 dark:border-white/5 space-y-4">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">Lesson Summary</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {currentLesson.summaryText || 'No summary text provided for this lesson.'}
                  </p>

                  <div className="flex items-center gap-3 pt-2 flex-wrap">
                    {currentLesson.notesPdfUrl && (
                      <a
                        href={currentLesson.notesPdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3.5 py-2 text-xs font-bold rounded-xl glass-button text-slate-800 dark:text-slate-200 hover:bg-white/80 dark:hover:bg-slate-800/80 flex items-center gap-1.5"
                      >
                        <FileText className="w-4 h-4 text-indigo-500" />
                        <span>Download Notes PDF</span>
                      </a>
                    )}

                    {currentLesson.quiz && (
                      <button
                        onClick={() => setActiveQuiz(currentLesson.quiz!)}
                        className="px-3.5 py-2 text-xs font-bold rounded-xl bg-purple-600 text-white hover:bg-purple-700 flex items-center gap-1.5 shadow-md shadow-purple-600/20"
                      >
                        <HelpCircle className="w-4 h-4" />
                        <span>Take Lesson Quiz</span>
                      </button>
                    )}

                    {currentLesson.assignment && (
                      <button
                        onClick={() => setActiveAssignment(currentLesson.assignment)}
                        className="px-3.5 py-2 text-xs font-bold rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 flex items-center gap-1.5 shadow-md shadow-indigo-600/20"
                      >
                        <Upload className="w-4 h-4" />
                        <span>Submit Assignment</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Q&A Student Doubts Section */}
            <div className="glass-panel p-6 rounded-3xl shadow-xl space-y-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Ask Teacher a Question</h3>

              <form onSubmit={handleAskDoubt} className="space-y-3">
                <textarea
                  rows={2}
                  required
                  value={doubtQuestion}
                  onChange={(e) => setDoubtQuestion(e.target.value)}
                  placeholder="Have a doubt on this lesson? Type your question here..."
                  className="w-full p-3 text-xs glass-input rounded-xl text-slate-900 dark:text-white focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={isAskingDoubt}
                  className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isAskingDoubt ? 'Posting...' : 'Ask Instructor'}</span>
                </button>
              </form>

              {/* Doubts History */}
              <div className="space-y-3 pt-3 border-t border-white/10 dark:border-white/5">
                {doubts.map((d) => (
                  <div key={d.id} className="p-3.5 rounded-xl glass-card text-xs space-y-2">
                    <p className="font-semibold text-slate-800 dark:text-slate-200">Q: {d.question}</p>
                    {d.answer ? (
                      <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-900 dark:text-emerald-300">
                        <span className="font-bold">A ({d.teacherName}):</span> {d.answer}
                      </div>
                    ) : (
                      <span className="inline-block text-[10px] font-bold text-amber-600 bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded">
                        Pending Instructor Reply
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Curriculum Sidebar */}
          <div className="glass-panel p-6 rounded-3xl shadow-xl space-y-4">
            <h3 className="font-bold text-base text-slate-900 dark:text-white">Course Modules</h3>

            <div className="space-y-3">
              {selectedCourse.modules?.map((mod, modIdx) => (
                <div key={mod.id || modIdx} className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">{mod.title}</h4>
                  <div className="space-y-1">
                    {mod.lessons?.map((les) => {
                      const isCompleted = currentEnrollment?.completedLessonIds.includes(les.id);
                      const isSelected = currentLesson?.id === les.id;
                      return (
                        <button
                          key={les.id}
                          onClick={() => setCurrentLesson(les)}
                          className={`w-full text-left p-3 rounded-xl text-xs font-medium flex items-center justify-between transition-all ${
                            isSelected
                              ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold shadow-md shadow-indigo-500/20'
                              : 'glass-card text-slate-700 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-slate-800/80'
                          }`}
                        >
                          <div className="flex items-center gap-2 truncate pr-2">
                            {isCompleted ? (
                              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                            ) : (
                              <Video className="w-4 h-4 text-slate-400 shrink-0" />
                            )}
                            <span className="truncate">{les.title}</span>
                          </div>
                          <span className="font-mono text-[10px] opacity-80">{les.duration}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CERTIFICATES */}
      {activeTab === 'certificates' && (
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Earned Verified Certificates</h2>

          {certificates.length === 0 ? (
            <div className="text-center py-16 glass-panel rounded-3xl">
              <Award className="w-12 h-12 text-slate-400 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">No certificates generated yet</h3>
              <p className="text-xs text-slate-500 mt-1">Complete 100% of any enrolled course lessons to claim your verified credential.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {certificates.map((cert) => (
                <div
                  key={cert.id}
                  className="p-6 rounded-3xl glass-card border-2 border-amber-400/50 shadow-xl space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <Award className="w-8 h-8 text-amber-500" />
                    <span className="text-[10px] font-mono text-slate-400">{cert.certificateNumber}</span>
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-base">{cert.courseTitle}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">Instructor: {cert.teacherName}</p>
                    <p className="text-[10px] text-slate-400 mt-1">
                      Issued: {new Date(cert.issuedAt).toLocaleDateString()}
                    </p>
                  </div>

                  <button
                    onClick={() => setViewCertificate(cert)}
                    className="w-full py-2.5 text-xs font-bold rounded-xl bg-amber-500 text-slate-950 hover:bg-amber-400 shadow-sm flex items-center justify-center gap-2"
                  >
                    <Award className="w-4 h-4" /> View & Download PDF
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: PROFILE */}
      {activeTab === 'profile' && (
        <div className="max-w-2xl mx-auto space-y-8">
          <div className="glass-panel p-8 rounded-3xl shadow-xl space-y-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Edit Profile Details</h2>

            {profileMsg && <div className="p-3 text-xs bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-bold rounded-xl backdrop-blur-md">{profileMsg}</div>}

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
                <input
                  type="text"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full p-2.5 text-xs glass-input rounded-xl text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Professional Title</label>
                <input
                  type="text"
                  value={profileTitle}
                  onChange={(e) => setProfileTitle(e.target.value)}
                  className="w-full p-2.5 text-xs glass-input rounded-xl text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Bio</label>
                <textarea
                  rows={3}
                  value={profileBio}
                  onChange={(e) => setProfileBio(e.target.value)}
                  className="w-full p-2.5 text-xs glass-input rounded-xl text-slate-900 dark:text-white"
                />
              </div>

              <button type="submit" className="px-6 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-md">
                Save Profile
              </button>
            </form>
          </div>

          <div className="glass-panel p-8 rounded-3xl shadow-xl space-y-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Change Password</h2>

            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Current Password</label>
                <input
                  type="password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className="w-full p-2.5 text-xs glass-input rounded-xl text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full p-2.5 text-xs glass-input rounded-xl text-slate-900 dark:text-white"
                />
              </div>

              <button type="submit" className="px-6 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-md">
                Update Password
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODALS */}
      {activeQuiz && (
        <QuizModal
          quiz={activeQuiz}
          onClose={() => setActiveQuiz(null)}
          onSubmitResult={(score, total, answers) => {
            if (selectedCourse) {
              api.submitQuiz({
                quizId: activeQuiz.id,
                courseId: selectedCourse.id,
                answers,
                questions: activeQuiz.questions,
              });
            }
          }}
        />
      )}

      {activeAssignment && selectedCourse && (
        <AssignmentModal
          assignment={activeAssignment}
          courseId={selectedCourse.id}
          existingSubmission={submissions.find((s) => s.assignmentId === activeAssignment.id)}
          onClose={() => setActiveAssignment(null)}
          onSubmitted={() => {
            setActiveAssignment(null);
            api.getMySubmissions().then(setSubmissions);
          }}
        />
      )}

      {viewCertificate && (
        <CertificateView certificate={viewCertificate} onClose={() => setViewCertificate(null)} />
      )}
    </div>
  );
};
