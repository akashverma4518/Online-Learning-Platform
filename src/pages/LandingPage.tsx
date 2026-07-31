import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  Sparkles,
  Search,
  BookOpen,
  Users,
  Award,
  Video,
  Star,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  BrainCircuit,
  Code,
  Palette,
  Smartphone,
  Cloud,
  ChevronDown,
  MessageSquare,
  HelpCircle,
} from 'lucide-react';
import { Course, Category } from '../types';
import { api } from '../services/api';
import { CourseCard } from '../components/CourseCard';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [popularCourses, setPopularCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFaq, setActiveFaq] = useState<number | null>(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [coursesData, catsData] = await Promise.all([
          api.getCourses(),
          api.getCategories(),
        ]);
        setPopularCourses(coursesData.slice(0, 6));
        setCategories(catsData);
      } catch (err) {
        console.error('Error loading landing page data:', err);
      }
    };
    fetchData();
  }, []);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/courses?search=${encodeURIComponent(searchTerm.trim())}`);
    }
  };

  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case 'Code':
        return <Code className="w-6 h-6 text-indigo-500" />;
      case 'BrainCircuit':
        return <BrainCircuit className="w-6 h-6 text-purple-500" />;
      case 'Palette':
        return <Palette className="w-6 h-6 text-pink-500" />;
      case 'Smartphone':
        return <Smartphone className="w-6 h-6 text-emerald-500" />;
      case 'Cloud':
        return <Cloud className="w-6 h-6 text-blue-500" />;
      default:
        return <BookOpen className="w-6 h-6 text-indigo-500" />;
    }
  };

  const faqs = [
    {
      q: 'How do course certificates work on EduFlex?',
      a: 'Certificates are automatically generated with a unique verification code as soon as you complete 100% of all lessons and pass the course quizzes. You can download them as high-resolution PDFs anytime.',
    },
    {
      q: 'Can I apply to become an instructor on EduFlex?',
      a: 'Yes! Simply sign up as a Teacher. Once approved by our platform admin team, you can build custom video courses, design quizzes, assign homework, and earn revenue.',
    },
    {
      q: 'Are the courses self-paced or live?',
      a: 'All courses are completely self-paced with lifetime access to video lessons, downloadable notes, code repositories, and interactive Q&A doubt resolution.',
    },
    {
      q: 'What payment methods are supported?',
      a: 'We support all major credit cards, debit cards, PayPal, and instant digital payments with immediate receipt generation.',
    },
  ];

  return (
    <div className="space-y-20 pb-16">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel text-indigo-700 dark:text-indigo-300 text-xs font-bold uppercase tracking-wider border border-white/50 dark:border-white/10 shadow-lg shadow-indigo-500/10 animate-pulse">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>Next-Generation E-Learning Platform</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-none">
              Master In-Demand Skills With{' '}
              <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 bg-clip-text text-transparent">
                World-Class Mentors
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mx-auto">
              Explore interactive video courses, test your knowledge with auto-graded quizzes, submit real projects, and earn verified industry credentials.
            </p>

            {/* Search Box */}
            <form onSubmit={handleHeroSearch} className="pt-4 max-w-2xl mx-auto">
              <div className="flex flex-col sm:flex-row items-center gap-2 p-2 glass-panel rounded-2xl shadow-2xl">
                <div className="flex items-center flex-1 w-full px-3">
                  <Search className="w-5 h-5 text-slate-400 mr-2" />
                  <input
                    type="text"
                    placeholder="Search by course title, topic, or instructor..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full py-2 text-sm bg-transparent text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
                    id="hero-search-input"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full sm:w-auto px-6 py-3 text-xs font-bold text-white bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 hover:from-indigo-700 hover:to-indigo-700 rounded-xl shadow-lg shadow-indigo-500/30 transition-all hover:scale-105"
                  id="hero-search-btn"
                >
                  Find Courses
                </button>
              </div>
            </form>

            {/* Quick Tag Suggestion */}
            <div className="flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400 flex-wrap pt-2">
              <span className="font-semibold">Popular:</span>
              <button onClick={() => navigate('/courses?category=Web%20Development')} className="hover:text-indigo-600 dark:hover:text-indigo-400 underline">Web Dev</button>
              <span>•</span>
              <button onClick={() => navigate('/courses?category=Data%20Science%20%26%20AI')} className="hover:text-indigo-600 dark:hover:text-indigo-400 underline">AI & ML</button>
              <span>•</span>
              <button onClick={() => navigate('/courses?category=UI%2FUX%20Design')} className="hover:text-indigo-600 dark:hover:text-indigo-400 underline">Figma Design</button>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="mt-16 grid grid-cols-2 lg:grid-cols-4 gap-4 p-6 glass-panel rounded-3xl shadow-xl">
            <div className="text-center p-2">
              <p className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">10,000+</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Active Students</p>
            </div>
            <div className="text-center p-2">
              <p className="text-3xl font-extrabold text-purple-600 dark:text-purple-400">150+</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Expert Mentors</p>
            </div>
            <div className="text-center p-2">
              <p className="text-3xl font-extrabold text-pink-600 dark:text-pink-400">500+</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Interactive Courses</p>
            </div>
            <div className="text-center p-2">
              <p className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">99.2%</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Satisfaction Rate</p>
            </div>
          </div>
        </div>
      </section>

      {/* POPULAR CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-8">
          <div>
            <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">
              Explore Topics
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-1">
              Top Learning Categories
            </h2>
          </div>
          <Link
            to="/courses"
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 mt-2 md:mt-0"
          >
            <span>View All Categories</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {categories.map((cat) => (
            <div
              key={cat.id}
              onClick={() => navigate(`/courses?category=${encodeURIComponent(cat.name)}`)}
              className="group p-5 glass-card rounded-2xl hover:border-indigo-500/60 dark:hover:border-indigo-500/60 cursor-pointer shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              <div className="w-12 h-12 rounded-xl glass-button flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                {getCategoryIcon(cat.iconName)}
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white text-sm mb-1">{cat.name}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-2">{cat.description}</p>
              <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                {cat.courseCount}+ Courses
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURED COURSES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-8">
          <div>
            <span className="text-xs font-bold text-purple-600 dark:text-purple-400 uppercase tracking-widest">
              Top Rated
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-1">
              Featured Popular Courses
            </h2>
          </div>
          <Link
            to="/courses"
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 mt-2 md:mt-0"
          >
            <span>Explore All Courses</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {popularCourses.map((c) => (
            <CourseCard key={c.id} course={c} />
          ))}
        </div>
      </section>

      {/* WHY CHOOSE EDUFLEX */}
      <section className="relative overflow-hidden py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">Everything You Need</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-1">
              Built for Modern Learners & Educators
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 rounded-2xl glass-card space-y-3">
              <div className="w-12 h-12 rounded-xl glass-button text-indigo-500 flex items-center justify-center">
                <Video className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">HD Video Streaming</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Watch seamless HD videos with speed controls, progress auto-saving, and downloadable PDF notes.
              </p>
            </div>

            <div className="p-6 rounded-2xl glass-card space-y-3">
              <div className="w-12 h-12 rounded-xl glass-button text-purple-500 flex items-center justify-center">
                <BrainCircuit className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">Auto-Graded Quizzes</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Validate your grasp with timed multiple-choice quizzes, instant scores, and detailed explanations.
              </p>
            </div>

            <div className="p-6 rounded-2xl glass-card space-y-3">
              <div className="w-12 h-12 rounded-xl glass-button text-amber-500 flex items-center justify-center">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">Verified Credentials</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Receive official PDF certificates featuring unique verification IDs to showcase on LinkedIn and resumes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* PRICING PLANS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">
            Flexible Pricing
          </span>
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white mt-1">
            Choose Your Learning Plan
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {/* Free */}
          <div className="p-8 rounded-3xl glass-card flex flex-col justify-between">
            <div>
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">Free Explorer</h3>
              <p className="text-xs text-slate-500 mt-1">Perfect for trying out free course previews.</p>
              <div className="my-6">
                <span className="text-4xl font-extrabold text-slate-900 dark:text-white">$0</span>
                <span className="text-xs text-slate-400"> / forever</span>
              </div>
              <ul className="space-y-3 text-xs text-slate-600 dark:text-slate-300">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Free preview lessons</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Community Q&A forum access</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Standard support</li>
              </ul>
            </div>
            <button onClick={() => navigate('/register')} className="w-full mt-8 py-3 text-xs font-bold rounded-xl glass-button text-slate-900 dark:text-white hover:bg-white/80 dark:hover:bg-slate-800/80 transition-all">
              Get Started Free
            </button>
          </div>

          {/* Pro (Popular) */}
          <div className="relative p-8 rounded-3xl glass-panel bg-gradient-to-b from-indigo-900/90 via-slate-900/90 to-indigo-950/90 text-white shadow-2xl border-2 border-indigo-500/80 flex flex-col justify-between transform md:-translate-y-2">
            <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-gradient-to-r from-indigo-500 to-purple-500 text-[10px] font-bold uppercase rounded-full tracking-wider shadow-lg">
              Most Popular
            </span>
            <div>
              <h3 className="font-bold text-lg">Pro Student</h3>
              <p className="text-xs text-slate-300 mt-1">Full access to single purchased courses.</p>
              <div className="my-6">
                <span className="text-4xl font-extrabold">$19.99</span>
                <span className="text-xs text-slate-400"> / course avg</span>
              </div>
              <ul className="space-y-3 text-xs text-slate-200">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Full HD course videos</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Quizzes & assignments</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Verified PDF certificate</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Direct teacher Q&A support</li>
              </ul>
            </div>
            <button onClick={() => navigate('/courses')} className="w-full mt-8 py-3 text-xs font-bold rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/30 transition-all hover:scale-105">
              Enroll in Courses
            </button>
          </div>

          {/* Teacher Pass */}
          <div className="p-8 rounded-3xl glass-card flex flex-col justify-between">
            <div>
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">Instructor Partner</h3>
              <p className="text-xs text-slate-500 mt-1">Build and monetize your custom courses.</p>
              <div className="my-6">
                <span className="text-4xl font-extrabold text-slate-900 dark:text-white">80%</span>
                <span className="text-xs text-slate-400"> revenue share</span>
              </div>
              <ul className="space-y-3 text-xs text-slate-600 dark:text-slate-300">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Course builder wizard</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Student grading portal</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Analytics & revenue dashboard</li>
              </ul>
            </div>
            <button onClick={() => navigate('/register?role=teacher')} className="w-full mt-8 py-3 text-xs font-bold rounded-xl glass-button text-slate-900 dark:text-white hover:bg-white/80 dark:hover:bg-slate-800/80 transition-all">
              Apply as Instructor
            </button>
          </div>
        </div>
      </section>

      {/* FAQS */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">
            Got Questions?
          </span>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="glass-card rounded-2xl overflow-hidden transition-all"
            >
              <button
                onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                className="w-full p-4 text-left font-semibold text-sm text-slate-900 dark:text-white flex items-center justify-between"
              >
                <span>{faq.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 transition-transform ${
                    activeFaq === idx ? 'rotate-180 text-indigo-600' : ''
                  }`}
                />
              </button>
              {activeFaq === idx && (
                <div className="px-4 pb-4 text-xs text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-200/50 dark:border-slate-800/50 pt-3">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
