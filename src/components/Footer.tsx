import React from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, Mail, Heart, Github, Twitter, Linkedin, Globe } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900/80 dark:bg-slate-950/80 backdrop-blur-2xl text-slate-300 border-t border-white/10 transition-colors relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
                <GraduationCap className="w-6 h-6" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                EduFlex
              </span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              Empowering learners and educators globally with interactive courses, real-time quizzes, verifiable certificates, and project-based learning.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a href="#" className="w-9 h-9 rounded-full glass-button flex items-center justify-center text-slate-300 hover:text-white hover:bg-indigo-600/80 transition-all">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="#" className="w-9 h-9 rounded-full glass-button flex items-center justify-center text-slate-300 hover:text-white hover:bg-indigo-600/80 transition-all">
                <Linkedin className="w-4 h-4" />
              </a>
              <a href="#" className="w-9 h-9 rounded-full glass-button flex items-center justify-center text-slate-300 hover:text-white hover:bg-indigo-600/80 transition-all">
                <Github className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Platform</h3>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li><Link to="/courses" className="hover:text-white transition-colors">Browse Courses</Link></li>
              <li><Link to="/courses?category=Web%20Development" className="hover:text-white transition-colors">Web Development</Link></li>
              <li><Link to="/courses?category=Data%20Science%20%26%20AI" className="hover:text-white transition-colors">Data Science & AI</Link></li>
              <li><Link to="/courses?category=UI%2FUX%20Design" className="hover:text-white transition-colors">UI/UX Design</Link></li>
            </ul>
          </div>

          {/* Teaching & Accounts */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Roles</h3>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li><Link to="/register?role=teacher" className="hover:text-white transition-colors">Become an Instructor</Link></li>
              <li><Link to="/login" className="hover:text-white transition-colors">Student Login</Link></li>
              <li><Link to="/register" className="hover:text-white transition-colors">Create Account</Link></li>
              <li><Link to="/dashboard" className="hover:text-white transition-colors">Student Dashboard</Link></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Newsletter</h3>
            <p className="text-xs text-slate-400 mb-3">
              Get weekly course updates and expert learning resources directly in your inbox.
            </p>
            <form onSubmit={(e) => { e.preventDefault(); alert('Subscribed to EduFlex newsletter!'); }} className="space-y-2">
              <input
                type="email"
                placeholder="Enter your email"
                required
                className="w-full px-3 py-2 text-xs glass-input text-white placeholder-slate-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="submit"
                className="w-full py-2 text-xs font-semibold text-white bg-indigo-600/90 hover:bg-indigo-600 backdrop-blur-md rounded-xl transition-all shadow-md shadow-indigo-500/20"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© 2026 EduFlex Inc. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-slate-300">Privacy Policy</a>
            <a href="#" className="hover:text-slate-300">Terms of Service</a>
            <a href="#" className="hover:text-slate-300">Cookie Settings</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
