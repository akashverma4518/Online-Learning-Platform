import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Star,
  Clock,
  Users,
  Award,
  Globe,
  PlayCircle,
  FileText,
  CheckCircle2,
  Lock,
  MessageSquare,
  ShieldCheck,
  CreditCard,
  ChevronDown,
  ChevronUp,
  Sparkles,
} from 'lucide-react';
import { Course, Review } from '../types';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { VideoPlayer } from '../components/VideoPlayer';

export const CourseDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [course, setCourse] = useState<Course | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [activeModuleIdx, setActiveModuleIdx] = useState<number>(0);
  const [previewVideoUrl, setPreviewVideoUrl] = useState<string | null>(null);

  // Review Form state
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  // Payment Modal state
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('Credit Card');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentReceipt, setPaymentReceipt] = useState<any>(null);

  useEffect(() => {
    const loadCourseData = async () => {
      if (!id) return;
      setIsLoading(true);
      try {
        const [courseData, reviewsData] = await Promise.all([
          api.getCourseById(id),
          api.getReviews(id),
        ]);
        setCourse(courseData);
        setReviews(reviewsData);

        if (user) {
          const myEnr = await api.getMyEnrollments();
          setIsEnrolled(myEnr.some((e) => e.courseId === id));
        }
      } catch (err) {
        console.error('Failed to load course details:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadCourseData();
  }, [id, user]);

  const handleEnrollClick = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (isEnrolled) {
      navigate(`/dashboard?courseId=${id}`);
      return;
    }

    if (course && (course.price === 0 || course.discountPrice === 0)) {
      // Free enrollment
      api.enroll(course.id).then(() => {
        setIsEnrolled(true);
        navigate(`/dashboard?courseId=${id}`);
      });
    } else {
      setIsPaymentModalOpen(true);
    }
  };

  const handleProcessPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!course) return;

    setIsProcessingPayment(true);
    try {
      const res = await api.processPayment({
        courseId: course.id,
        paymentMethod,
        amount: course.discountPrice || course.price,
      });

      setPaymentReceipt(res.payment);
      setIsEnrolled(true);
    } catch (err) {
      console.error('Payment processing failed:', err);
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !newComment.trim()) return;

    setIsSubmittingReview(true);
    try {
      const added = await api.addReview({
        courseId: id,
        rating: newRating,
        comment: newComment.trim(),
      });
      setReviews([added, ...reviews]);
      setNewComment('');
      // refresh course
      const updatedCourse = await api.getCourseById(id);
      setCourse(updatedCourse);
    } catch (err) {
      console.error('Failed to post review:', err);
    } finally {
      setIsSubmittingReview(false);
    }
  };

  if (isLoading || !course) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center animate-pulse space-y-4">
        <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-3xl"></div>
      </div>
    );
  }

  const effectivePrice = course.discountPrice !== undefined ? course.discountPrice : course.price;

  return (
    <div className="space-y-12 pb-16">
      {/* Course Header Banner */}
      <section className="bg-slate-900 text-white py-12 lg:py-16 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-3 py-1 rounded-full bg-indigo-600/30 text-indigo-400 font-bold text-xs uppercase tracking-wider border border-indigo-500/30">
                {course.category}
              </span>
              <span className="px-3 py-1 rounded-full bg-slate-800 text-slate-300 font-semibold text-xs">
                {course.level}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-snug">{course.title}</h1>

            <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">{course.description}</p>

            <div className="flex flex-wrap items-center gap-6 text-xs text-slate-400 pt-2">
              <div className="flex items-center gap-1.5 text-amber-400 font-bold">
                <Star className="w-4 h-4 fill-current" />
                <span>{course.rating.toFixed(1)}</span>
                <span className="text-slate-400 font-normal">({course.reviewsCount} reviews)</span>
              </div>

              <div className="flex items-center gap-1.5">
                <Users className="w-4 h-4 text-slate-400" />
                <span>{course.enrolledStudentsCount.toLocaleString()} Students</span>
              </div>

              <div className="flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-slate-400" />
                <span>{course.language}</span>
              </div>
            </div>

            {/* Teacher Row */}
            <div className="flex items-center gap-3 pt-4 border-t border-slate-800">
              <img
                src={course.teacherAvatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${course.teacherName}`}
                alt={course.teacherName}
                className="w-10 h-10 rounded-full object-cover"
              />
              <div>
                <p className="text-xs text-slate-400 font-medium">Created by</p>
                <p className="text-sm font-bold text-white">{course.teacherName}</p>
              </div>
            </div>
          </div>

          {/* Sidebar Purchase Card */}
          <div className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-2xl space-y-6">
            <div className="relative aspect-video rounded-2xl overflow-hidden bg-black group">
              <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover opacity-90" />
              <button
                onClick={() => {
                  const firstFree = course.modules?.[0]?.lessons?.[0];
                  if (firstFree) setPreviewVideoUrl(firstFree.videoUrl);
                }}
                className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 hover:bg-black/50 transition-colors text-white"
              >
                <PlayCircle className="w-12 h-12 text-indigo-400 hover:scale-110 transition-transform" />
                <span className="text-xs font-bold mt-1">Preview This Course</span>
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold">${effectivePrice}</span>
                {course.discountPrice && (
                  <span className="text-sm text-slate-400 line-through">${course.price}</span>
                )}
              </div>
              <p className="text-xs text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Full lifetime access + Certificate
              </p>
            </div>

            <button
              onClick={handleEnrollClick}
              className="w-full py-3.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-lg shadow-indigo-600/20 transition-all hover:scale-[1.02]"
              id="course-enroll-btn"
            >
              {isEnrolled ? 'Go to Classroom Dashboard' : 'Enroll Now'}
            </button>

            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
              <p className="font-semibold text-slate-900 dark:text-white mb-2">Course Includes:</p>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-indigo-500" />
                <span>{course.durationHours} hours on-demand video</span>
              </div>
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-500" />
                <span>Downloadable notes & code repositories</span>
              </div>
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-indigo-500" />
                <span>Verified Certificate of Completion</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Free Video Preview Modal */}
      {previewVideoUrl && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="max-w-3xl w-full bg-slate-900 rounded-3xl p-4 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between text-white px-2">
              <h3 className="text-sm font-bold">Course Free Lesson Preview</h3>
              <button onClick={() => setPreviewVideoUrl(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>
            <VideoPlayer src={previewVideoUrl} title="Preview Lesson" />
          </div>
        </div>
      )}

      {/* Course Content Curriculum & Reviews */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-10">
          {/* Curriculum */}
          <section className="bg-white dark:bg-slate-800 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-700/80 shadow-sm space-y-6">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Course Curriculum</h2>

            <div className="space-y-4">
              {course.modules?.map((mod, modIdx) => (
                <div
                  key={mod.id || modIdx}
                  className="border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden"
                >
                  <button
                    onClick={() => setActiveModuleIdx(activeModuleIdx === modIdx ? -1 : modIdx)}
                    className="w-full p-4 bg-slate-50 dark:bg-slate-900/50 flex items-center justify-between font-bold text-sm text-slate-900 dark:text-white"
                  >
                    <span>{mod.title}</span>
                    {activeModuleIdx === modIdx ? (
                      <ChevronUp className="w-4 h-4 text-indigo-500" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400" />
                    )}
                  </button>

                  {activeModuleIdx === modIdx && (
                    <div className="divide-y divide-slate-100 dark:divide-slate-700/50">
                      {mod.lessons?.map((les, lesIdx) => (
                        <div key={les.id || lesIdx} className="p-4 flex items-center justify-between text-xs">
                          <div className="flex items-center gap-3">
                            <PlayCircle className="w-4 h-4 text-indigo-500" />
                            <span className="font-semibold text-slate-800 dark:text-slate-200">{les.title}</span>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="text-slate-400 font-mono">{les.duration}</span>
                            {les.isFreePreview ? (
                              <button
                                onClick={() => setPreviewVideoUrl(les.videoUrl)}
                                className="px-2.5 py-1 rounded bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-bold hover:underline"
                              >
                                Preview
                              </button>
                            ) : (
                              <Lock className="w-3.5 h-3.5 text-slate-400" />
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Student Reviews & Form */}
          <section className="bg-white dark:bg-slate-800 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-700/80 shadow-sm space-y-6">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Student Reviews</h2>

            {/* Add Review */}
            {user && isEnrolled && (
              <form onSubmit={handleAddReview} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 space-y-3">
                <h4 className="font-bold text-xs text-slate-900 dark:text-white">Leave a Review</h4>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500">Rating:</span>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      type="button"
                      key={s}
                      onClick={() => setNewRating(s)}
                      className={`p-1 ${s <= newRating ? 'text-amber-500' : 'text-slate-300'}`}
                    >
                      <Star className="w-4 h-4 fill-current" />
                    </button>
                  ))}
                </div>

                <textarea
                  rows={3}
                  required
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Share your experience taking this course..."
                  className="w-full p-3 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none"
                />

                <button
                  type="submit"
                  disabled={isSubmittingReview}
                  className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm"
                >
                  {isSubmittingReview ? 'Posting...' : 'Post Review'}
                </button>
              </form>
            )}

            {/* Reviews List */}
            <div className="space-y-4">
              {reviews.length === 0 ? (
                <p className="text-xs text-slate-400 italic">No student reviews yet. Be the first to leave one!</p>
              ) : (
                reviews.map((rev) => (
                  <div key={rev.id} className="p-4 rounded-2xl border border-slate-100 dark:border-slate-700/60 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <img
                          src={rev.userAvatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${rev.userName}`}
                          alt={rev.userName}
                          className="w-7 h-7 rounded-full object-cover"
                        />
                        <span className="font-bold text-xs text-slate-900 dark:text-white">{rev.userName}</span>
                      </div>
                      <div className="flex items-center text-amber-500 text-xs font-bold">
                        <Star className="w-3.5 h-3.5 fill-current mr-1" />
                        <span>{rev.rating}.0</span>
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{rev.comment}</p>
                    <p className="text-[10px] text-slate-400">{new Date(rev.createdAt).toLocaleDateString()}</p>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Payment Checkout Modal */}
      {isPaymentModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl space-y-6">
            {!paymentReceipt ? (
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-indigo-600" />
                    <h3 className="font-bold text-base text-slate-900 dark:text-white">Complete Checkout</h3>
                  </div>
                  <button onClick={() => setIsPaymentModalOpen(false)} className="text-slate-400">✕</button>
                </div>

                <div className="my-4 p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 space-y-1">
                  <p className="text-xs text-slate-500">Selected Course:</p>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">{course.title}</p>
                  <p className="text-lg font-extrabold text-indigo-600 dark:text-indigo-400 mt-2">${effectivePrice}</p>
                </div>

                <form onSubmit={handleProcessPayment} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Payment Method
                    </label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-full p-2.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                    >
                      <option value="Credit Card">Credit / Debit Card (Stripe)</option>
                      <option value="PayPal">PayPal Instant</option>
                      <option value="Google Pay">Google Pay</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Card Number (Demo)
                    </label>
                    <input
                      type="text"
                      readOnly
                      value="•••• •••• •••• 4242"
                      className="w-full p-2.5 text-xs bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isProcessingPayment}
                    className="w-full py-3 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-md"
                  >
                    {isProcessingPayment ? 'Processing Payment...' : `Pay $${effectivePrice} & Enroll`}
                  </button>
                </form>
              </div>
            ) : (
              /* Payment Success Receipt */
              <div className="text-center py-4 space-y-4">
                <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">Payment Successful!</h3>
                <p className="text-xs text-slate-500">Transaction ID: {paymentReceipt.paymentId}</p>

                <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl text-left text-xs space-y-1">
                  <p><strong>Student:</strong> {paymentReceipt.studentName}</p>
                  <p><strong>Amount:</strong> ${paymentReceipt.amount}</p>
                  <p><strong>Method:</strong> {paymentReceipt.paymentMethod}</p>
                </div>

                <button
                  onClick={() => {
                    setIsPaymentModalOpen(false);
                    navigate(`/dashboard?courseId=${course.id}`);
                  }}
                  className="w-full py-3 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-md"
                >
                  Enter Classroom Dashboard
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
