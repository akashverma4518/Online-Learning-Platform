import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { User, Category, Payment } from '../types';
import {
  ShieldCheck,
  Users,
  GraduationCap,
  BookOpen,
  DollarSign,
  CheckCircle,
  XCircle,
  Plus,
  Trash2,
  FolderPlus,
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<'overview' | 'teachers' | 'users' | 'categories' | 'payments'>('overview');

  // New Category State
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [isAddingCat, setIsAddingCat] = useState(false);

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    setIsLoading(true);
    try {
      const [statsData, usersData, catData, payData] = await Promise.all([
        api.getAdminStats(),
        api.getAdminUsers(),
        api.getCategories(),
        api.getMyPayments(),
      ]);

      setStats(statsData);
      setUsers(usersData);
      setCategories(catData);
      setPayments(payData);
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApproveTeacher = async (teacherId: string) => {
    try {
      await api.approveTeacher(teacherId);
      setUsers(users.map((u) => (u.id === teacherId ? { ...u, isApproved: true } : u)));
    } catch (err) {
      console.error('Failed to approve teacher:', err);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!window.confirm('Delete this user account?')) return;
    try {
      await api.deleteUser(userId);
      setUsers(users.filter((u) => u.id !== userId));
    } catch (err) {
      console.error('Failed to delete user:', err);
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    setIsAddingCat(true);
    try {
      const created = await api.createCategory({
        name: newCatName.trim(),
        description: newCatDesc.trim(),
      });
      setCategories([...categories, created]);
      setNewCatName('');
      setNewCatDesc('');
    } catch (err) {
      console.error('Failed to create category:', err);
    } finally {
      setIsAddingCat(false);
    }
  };

  const pendingTeachers = users.filter((u) => u.role === 'teacher' && !u.isApproved);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex items-center gap-3 p-6 glass-panel rounded-3xl shadow-2xl">
        <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
          <ShieldCheck className="w-7 h-7" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">System Administration Dashboard</h1>
          <p className="text-xs text-indigo-600 dark:text-indigo-300">Manage platform users, instructor approvals, categories, and payment receipts</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-white/10 dark:border-white/5 pb-2 overflow-x-auto no-scrollbar">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            activeTab === 'overview' ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-500/20' : 'glass-button text-slate-600 dark:text-slate-300'
          }`}
        >
          System Overview
        </button>
        <button
          onClick={() => setActiveTab('teachers')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all relative ${
            activeTab === 'teachers' ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-500/20' : 'glass-button text-slate-600 dark:text-slate-300'
          }`}
        >
          Teacher Approvals
          {pendingTeachers.length > 0 && (
            <span className="ml-1.5 px-1.5 py-0.5 text-[10px] bg-amber-500 text-slate-950 rounded-full font-extrabold">
              {pendingTeachers.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            activeTab === 'users' ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-500/20' : 'glass-button text-slate-600 dark:text-slate-300'
          }`}
        >
          Users ({users.length})
        </button>
        <button
          onClick={() => setActiveTab('categories')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            activeTab === 'categories' ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-500/20' : 'glass-button text-slate-600 dark:text-slate-300'
          }`}
        >
          Categories ({categories.length})
        </button>
        <button
          onClick={() => setActiveTab('payments')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            activeTab === 'payments' ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-500/20' : 'glass-button text-slate-600 dark:text-slate-300'
          }`}
        >
          Payment History ({payments.length})
        </button>
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-6 rounded-3xl glass-card shadow-lg">
            <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Total Revenue</p>
            <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">${stats.totalRevenue}</p>
          </div>
          <div className="p-6 rounded-3xl glass-card shadow-lg">
            <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Total Platform Users</p>
            <p className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">{stats.totalUsers}</p>
          </div>
          <div className="p-6 rounded-3xl glass-card shadow-lg">
            <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Total Instructors</p>
            <p className="text-2xl font-extrabold text-purple-600 dark:text-purple-400 mt-1">{stats.totalTeachers}</p>
          </div>
          <div className="p-6 rounded-3xl glass-card shadow-lg">
            <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Total Published Courses</p>
            <p className="text-2xl font-extrabold text-pink-600 dark:text-pink-400 mt-1">{stats.totalCourses}</p>
          </div>
        </div>
      )}

      {/* TAB 2: TEACHER APPROVALS */}
      {activeTab === 'teachers' && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Instructor Account Approvals</h2>

          {pendingTeachers.length === 0 ? (
            <div className="p-8 text-center glass-panel rounded-3xl text-xs text-slate-500">
              No pending teacher applications at this time.
            </div>
          ) : (
            <div className="space-y-3">
              {pendingTeachers.map((t) => (
                <div
                  key={t.id}
                  className="p-5 rounded-3xl glass-card shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <img src={t.avatar} alt={t.name} className="w-10 h-10 rounded-full object-cover border border-indigo-400/50" />
                    <div>
                      <p className="font-bold text-sm text-slate-900 dark:text-white">{t.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{t.email} • {t.title}</p>
                      <p className="text-xs text-slate-400 mt-1 italic">{t.bio}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleApproveTeacher(t.id)}
                    className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-md shrink-0 flex items-center gap-1.5"
                  >
                    <CheckCircle className="w-4 h-4" /> Approve Instructor
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: USERS LIST */}
      {activeTab === 'users' && (
        <div className="glass-panel rounded-3xl overflow-hidden shadow-xl">
          <div className="divide-y divide-white/10 dark:divide-white/5">
            {users.map((u) => (
              <div key={u.id} className="p-4 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <img src={u.avatar} alt={u.name} className="w-8 h-8 rounded-full object-cover border border-white/20" />
                  <div>
                    <span className="font-bold text-slate-900 dark:text-white">{u.name}</span>
                    <span className="text-slate-400 ml-2">({u.email})</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-1 font-bold uppercase rounded-full text-[10px] glass-card text-slate-700 dark:text-slate-300">
                    {u.role}
                  </span>
                  <button onClick={() => handleDeleteUser(u.id)} className="text-rose-600 hover:bg-rose-500/10 p-1.5 rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: CATEGORY MANAGER */}
      {activeTab === 'categories' && (
        <div className="space-y-6">
          <form onSubmit={handleAddCategory} className="p-6 glass-panel rounded-3xl shadow-xl space-y-3">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">Add New Course Category</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="Category Name (e.g. Cyber Security)"
                className="p-2.5 text-xs glass-input rounded-xl text-slate-900 dark:text-white"
              />
              <input
                type="text"
                value={newCatDesc}
                onChange={(e) => setNewCatDesc(e.target.value)}
                placeholder="Description"
                className="p-2.5 text-xs glass-input rounded-xl text-slate-900 dark:text-white"
              />
            </div>
            <button type="submit" disabled={isAddingCat} className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-md">
              Add Category
            </button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((c) => (
              <div key={c.id} className="p-4 glass-card rounded-2xl text-xs space-y-1">
                <p className="font-bold text-slate-900 dark:text-white">{c.name}</p>
                <p className="text-slate-500 dark:text-slate-400">{c.description}</p>
                <p className="text-indigo-500 font-bold text-[10px]">{c.courseCount} Courses</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: PAYMENTS LOG */}
      {activeTab === 'payments' && (
        <div className="glass-panel rounded-3xl overflow-hidden shadow-xl">
          <div className="divide-y divide-white/10 dark:divide-white/5">
            {payments.map((p) => (
              <div key={p.id} className="p-4 flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">{p.courseTitle}</p>
                  <p className="text-slate-400">Student: {p.studentName} ({p.studentEmail})</p>
                </div>
                <div className="text-right">
                  <p className="font-extrabold text-emerald-500">${p.amount}</p>
                  <p className="text-[10px] text-slate-400">{p.paymentId} • {p.paymentMethod}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
