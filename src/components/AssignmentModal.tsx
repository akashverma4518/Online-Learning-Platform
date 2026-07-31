import React, { useState } from 'react';
import { Assignment, Submission } from '../types';
import { FileText, Upload, CheckCircle, Clock, Send, Paperclip } from 'lucide-react';
import { api } from '../services/api';

interface AssignmentModalProps {
  assignment: Assignment;
  courseId: string;
  existingSubmission?: Submission;
  onClose: () => void;
  onSubmitted: () => void;
}

export const AssignmentModal: React.FC<AssignmentModalProps> = ({
  assignment,
  courseId,
  existingSubmission,
  onClose,
  onSubmitted,
}) => {
  const [content, setContent] = useState(existingSubmission?.content || '');
  const [fileUrl, setFileUrl] = useState(existingSubmission?.fileUrl || '');
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const res = await api.uploadFile(file);
      setFileUrl(res.fileUrl);
    } catch (err: any) {
      setError(err.message || 'File upload failed.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) {
      setError('Please provide submission details or description.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      await api.submitAssignment({
        assignmentId: assignment.id,
        courseId,
        content: content.trim(),
        fileUrl,
      });
      onSubmitted();
    } catch (err: any) {
      setError(err.message || 'Failed to submit assignment.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="glass-panel rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl">
        <div className="flex items-center justify-between pb-4 border-b border-white/10 dark:border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl glass-button text-indigo-500 flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">{assignment.title}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Due: {assignment.dueDate} • {assignment.totalPoints} Points
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            ✕
          </button>
        </div>

        {/* Description */}
        <div className="my-5 p-4 rounded-2xl glass-card text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
          <p className="font-semibold text-slate-900 dark:text-white mb-1">Instructions:</p>
          {assignment.description}
        </div>

        {/* Existing Submission Status if Graded */}
        {existingSubmission && existingSubmission.status === 'graded' && (
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 mb-5 text-xs">
            <div className="flex items-center justify-between font-bold text-emerald-800 dark:text-emerald-300">
              <span className="flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-emerald-500" /> Graded
              </span>
              <span className="text-sm">{existingSubmission.grade} / {assignment.totalPoints}</span>
            </div>
            {existingSubmission.feedback && (
              <p className="mt-2 text-emerald-900 dark:text-emerald-200 italic">
                Teacher feedback: "{existingSubmission.feedback}"
              </p>
            )}
          </div>
        )}

        {/* Submission Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <div className="p-3 text-xs rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 font-medium">{error}</div>}

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Your Answer / Code / Notes
            </label>
            <textarea
              rows={5}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Paste your code snippet, solution description, or GitHub repository URL..."
              disabled={existingSubmission?.status === 'graded'}
              className="w-full p-3 text-xs glass-input rounded-xl text-slate-900 dark:text-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Attachment (PDF / Document / Code File)
            </label>
            <div className="flex items-center gap-3">
              <label className="cursor-pointer px-4 py-2 rounded-xl glass-button text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-white/80 dark:hover:bg-slate-800/80 flex items-center gap-2">
                <Paperclip className="w-4 h-4 text-indigo-500" />
                <span>{isUploading ? 'Uploading...' : 'Choose File'}</span>
                <input type="file" onChange={handleFileUpload} className="hidden" disabled={isUploading || existingSubmission?.status === 'graded'} />
              </label>

              {fileUrl && (
                <a
                  href={fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-indigo-500 hover:underline truncate max-w-xs"
                >
                  View Attachment
                </a>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-white/10 dark:border-white/5 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || existingSubmission?.status === 'graded'}
              className="px-6 py-2.5 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/20 flex items-center gap-2"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Submitting...' : 'Submit Assignment'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
