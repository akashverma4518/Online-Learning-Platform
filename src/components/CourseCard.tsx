import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Star, Clock, Users, Bookmark, Sparkles, CheckCircle } from 'lucide-react';
import { Course } from '../types';

interface CourseCardProps {
  course: Course;
  isEnrolled?: boolean;
}

export const CourseCard: React.FC<CourseCardProps> = ({ course, isEnrolled }) => {
  const [isBookmarked, setIsBookmarked] = useState(false);
  const navigate = useNavigate();

  const handleBookmarkToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsBookmarked(!isBookmarked);
  };

  return (
    <div className="group glass-card rounded-2xl overflow-hidden hover:shadow-2xl transition-all duration-300 flex flex-col h-full hover:-translate-y-1">
      {/* Thumbnail */}
      <div className="relative aspect-video w-full overflow-hidden bg-slate-900/10">
        <img
          src={course.thumbnail}
          alt={course.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/20 to-transparent"></div>

        {/* Level Tag & Category */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5 flex-wrap">
          <span className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-lg bg-white/70 dark:bg-slate-900/80 backdrop-blur-md text-slate-800 dark:text-slate-200 border border-white/40 dark:border-white/10 shadow-sm">
            {course.category}
          </span>
          {course.isFeatured && (
            <span className="px-2 py-1 text-[10px] font-bold rounded-lg bg-amber-500/90 backdrop-blur-md text-slate-950 flex items-center gap-1 shadow-sm">
              <Sparkles className="w-3 h-3 fill-slate-950" /> Featured
            </span>
          )}
        </div>

        {/* Bookmark Button */}
        <button
          onClick={handleBookmarkToggle}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-all ${
            isBookmarked
              ? 'bg-rose-500/90 text-white shadow-lg'
              : 'bg-slate-900/40 text-white/80 hover:text-white hover:bg-slate-900/70 border border-white/20'
          }`}
          title="Bookmark Course"
        >
          <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
        </button>

        {/* Duration */}
        <div className="absolute bottom-3 right-3 px-2 py-1 rounded-lg bg-slate-900/70 backdrop-blur-md text-[10px] font-medium text-white border border-white/10 flex items-center gap-1">
          <Clock className="w-3 h-3 text-slate-300" />
          <span>{course.durationHours}h</span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-1">
        {/* Rating & Stats */}
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2">
          <div className="flex items-center gap-1 text-amber-500 font-semibold">
            <Star className="w-3.5 h-3.5 fill-current" />
            <span>{course.rating.toFixed(1)}</span>
            <span className="text-slate-400 dark:text-slate-500 font-normal">({course.reviewsCount})</span>
          </div>

          <div className="flex items-center gap-1 text-slate-500">
            <Users className="w-3.5 h-3.5" />
            <span>{course.enrolledStudentsCount.toLocaleString()} students</span>
          </div>
        </div>

        {/* Title */}
        <Link to={`/courses/${course.id}`} className="group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
          <h3 className="font-bold text-slate-900 dark:text-white text-base line-clamp-2 leading-snug mb-2">
            {course.title}
          </h3>
        </Link>

        {/* Description snippet */}
        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-4 leading-relaxed">
          {course.description}
        </p>

        {/* Instructor Info */}
        <div className="flex items-center gap-2 mt-auto pt-3 border-t border-slate-200/50 dark:border-slate-800/50">
          <img
            src={course.teacherAvatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${course.teacherName}`}
            alt={course.teacherName}
            className="w-6 h-6 rounded-full object-cover ring-1 ring-slate-300/50 dark:ring-slate-700/50"
          />
          <span className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate">
            {course.teacherName}
          </span>
        </div>

        {/* Pricing & CTA */}
        <div className="flex items-center justify-between mt-4">
          <div>
            {isEnrolled ? (
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <CheckCircle className="w-4 h-4" /> Enrolled
              </span>
            ) : course.price === 0 || course.discountPrice === 0 ? (
              <span className="text-base font-extrabold text-emerald-600 dark:text-emerald-400">Free</span>
            ) : (
              <div className="flex items-baseline gap-1.5">
                <span className="text-lg font-extrabold text-slate-900 dark:text-white">
                  ${course.discountPrice || course.price}
                </span>
                {course.discountPrice && (
                  <span className="text-xs text-slate-400 line-through">${course.price}</span>
                )}
              </div>
            )}
          </div>

          <Link
            to={`/courses/${course.id}`}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-xl transition-all ${
              isEnrolled
                ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 backdrop-blur-md hover:bg-emerald-500/30'
                : 'bg-indigo-600/90 hover:bg-indigo-600 text-white backdrop-blur-md shadow-md shadow-indigo-500/20 hover:scale-105'
            }`}
          >
            {isEnrolled ? 'Continue' : 'View Course'}
          </Link>
        </div>
      </div>
    </div>
  );
};
