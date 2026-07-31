import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Filter, SlidersHorizontal, Star, BookOpen, Layers } from 'lucide-react';
import { Course, Category } from '../types';
import { api } from '../services/api';
import { CourseCard } from '../components/CourseCard';
import { useAuth } from '../context/AuthContext';

export const CourseCatalogPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();

  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [myEnrollmentIds, setMyEnrollmentIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filter States
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [selectedLevel, setSelectedLevel] = useState('');
  const [priceFilter, setPriceFilter] = useState('');
  const [minRating, setMinRating] = useState<number>(0);
  const [sortBy, setSortBy] = useState<'popular' | 'rating' | 'priceAsc' | 'priceDesc' | 'newest'>('popular');

  useEffect(() => {
    const loadCourses = async () => {
      setIsLoading(true);
      try {
        const [courseList, catList] = await Promise.all([
          api.getCourses({
            search: searchTerm,
            category: selectedCategory,
            level: selectedLevel,
            price: priceFilter,
            rating: minRating > 0 ? minRating.toString() : '',
          }),
          api.getCategories(),
        ]);

        setCourses(courseList);
        setCategories(catList);

        if (user) {
          const myEnr = await api.getMyEnrollments();
          setMyEnrollmentIds(myEnr.map((e) => e.courseId));
        }
      } catch (err) {
        console.error('Failed to load course catalog:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadCourses();
  }, [searchTerm, selectedCategory, selectedLevel, priceFilter, minRating, user]);

  // Client-side Sorting
  const sortedCourses = [...courses].sort((a, b) => {
    if (sortBy === 'rating') return b.rating - a.rating;
    if (sortBy === 'priceAsc') return (a.discountPrice || a.price) - (b.discountPrice || b.price);
    if (sortBy === 'priceDesc') return (b.discountPrice || b.price) - (a.discountPrice || a.price);
    if (sortBy === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    return b.enrolledStudentsCount - a.enrolledStudentsCount; // default popular
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Explore Courses</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Browse top tech, design, business, and data science masterclasses
        </p>
      </div>

      {/* Filter Controls Bar */}
      <div className="glass-panel p-4 sm:p-6 rounded-2xl shadow-xl space-y-4">
        {/* Search Bar */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by course name, instructor, or skill..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-xs glass-input rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              id="catalog-search-input"
            />
          </div>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-slate-400 hidden sm:inline-block" />
            <select
              value={sortBy}
              onChange={(e: any) => setSortBy(e.target.value)}
              className="px-3 py-2.5 text-xs glass-input rounded-xl text-slate-900 dark:text-white focus:outline-none cursor-pointer"
            >
              <option value="popular" className="bg-slate-900 text-white">Most Popular</option>
              <option value="rating" className="bg-slate-900 text-white">Highest Rated</option>
              <option value="newest" className="bg-slate-900 text-white">Newest First</option>
              <option value="priceAsc" className="bg-slate-900 text-white">Price: Low to High</option>
              <option value="priceDesc" className="bg-slate-900 text-white">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Filter Badges & Categories */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 pt-1 border-t border-white/10 dark:border-white/5 no-scrollbar">
          <button
            onClick={() => setSelectedCategory('')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-full shrink-0 transition-all ${
              selectedCategory === ''
                ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-500/20'
                : 'glass-button text-slate-700 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-slate-800/80'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.name)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-full shrink-0 transition-all ${
                selectedCategory === cat.name
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-500/20'
                  : 'glass-button text-slate-700 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-slate-800/80'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Secondary Filter Dropdowns */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-2">
          {/* Level */}
          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Level</label>
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="w-full px-3 py-1.5 text-xs glass-input rounded-lg text-slate-900 dark:text-white"
            >
              <option value="" className="bg-slate-900 text-white">All Levels</option>
              <option value="Beginner" className="bg-slate-900 text-white">Beginner</option>
              <option value="Intermediate" className="bg-slate-900 text-white">Intermediate</option>
              <option value="Advanced" className="bg-slate-900 text-white">Advanced</option>
            </select>
          </div>

          {/* Price */}
          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Price</label>
            <select
              value={priceFilter}
              onChange={(e) => setPriceFilter(e.target.value)}
              className="w-full px-3 py-1.5 text-xs glass-input rounded-lg text-slate-900 dark:text-white"
            >
              <option value="" className="bg-slate-900 text-white">All Prices</option>
              <option value="free" className="bg-slate-900 text-white">Free Courses</option>
              <option value="paid" className="bg-slate-900 text-white">Paid Courses</option>
            </select>
          </div>

          {/* Rating */}
          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Min Rating</label>
            <select
              value={minRating}
              onChange={(e) => setMinRating(Number(e.target.value))}
              className="w-full px-3 py-1.5 text-xs glass-input rounded-lg text-slate-900 dark:text-white"
            >
              <option value={0} className="bg-slate-900 text-white">Any Rating</option>
              <option value={4.5} className="bg-slate-900 text-white">4.5★ & Above</option>
              <option value={4.0} className="bg-slate-900 text-white">4.0★ & Above</option>
            </select>
          </div>

          {/* Clear Filters */}
          <div className="flex items-end">
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('');
                setSelectedLevel('');
                setPriceFilter('');
                setMinRating(0);
                setSortBy('popular');
              }}
              className="w-full py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline"
            >
              Reset Filters
            </button>
          </div>
        </div>
      </div>

      {/* Courses Results Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-80 glass-card rounded-2xl"></div>
          ))}
        </div>
      ) : sortedCourses.length === 0 ? (
        <div className="text-center py-16 glass-panel rounded-3xl">
          <BookOpen className="w-12 h-12 text-slate-400 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">No courses match your search criteria</h3>
          <p className="text-xs text-slate-500 mt-1">Try clearing filters or searching for another keyword.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedCourses.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              isEnrolled={myEnrollmentIds.includes(course.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
};
