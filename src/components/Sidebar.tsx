import React, { useState } from 'react';
import { 
  GraduationCap, 
  X, 
  Settings, 
  SpellCheck, 
  Calculator, 
  BookOpen, 
  Languages, 
  Wand2, 
  ChevronRight, 
  Clock, 
  FileCheck, 
  Search, 
  FolderOpen 
} from 'lucide-react';
import { SubjectType, SavedAssessment } from '../types';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (state: string) => void;
  onPrepareSubject: (subject: SubjectType) => void;
  savedAssessments: SavedAssessment[];
  onLoadAssessment: (assessment: SavedAssessment) => void;
}

export default function Sidebar({
  isOpen,
  onClose,
  onNavigate,
  onPrepareSubject,
  savedAssessments,
  onLoadAssessment
}: SidebarProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredAssessments = savedAssessments.filter(assessment => {
    const text = `${assessment.assignee} ${assessment.subject} ${assessment.difficulty}`.toLowerCase();
    return text.includes(searchTerm.toLowerCase());
  });

  return (
    <>
      {/* Overlay Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Sidebar Drawer Container */}
      <div 
        id="sidebarMenu"
        className={`fixed inset-y-0 left-0 z-50 w-80 bg-slate-950 border-r border-slate-800 shadow-2xl transition-transform duration-300 ease-in-out flex flex-col ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
          <div className="flex items-center gap-2">
            <GraduationCap className="text-indigo-400 w-5 h-5" />
            <span className="font-sans font-bold text-slate-200">Interactive Suite</span>
          </div>
          <button 
            onClick={onClose} 
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Local Sync Sandbox Active */}
          <div className="p-3.5 rounded-xl border bg-amber-950/20 border-amber-500/30 text-amber-300 text-xs space-y-2">
            <div className="flex items-center gap-2 font-bold">
              <Clock className="w-4 h-4 text-amber-400 animate-pulse" />
              <span>Study Session Cached</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Diagnostic runs are preserved securely in your local storage cache.
            </p>
          </div>

          {/* Section 1: Study Labs */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-3">Interactive Learning Labs</h3>
            <div className="grid grid-cols-1 gap-2">
              {/* Vocab Studio */}
              <button 
                onClick={() => { onNavigate('vocab-study'); onClose(); }} 
                className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-900 border border-slate-850 hover:border-blue-500/40 hover:bg-indigo-950/10 text-left transition group cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
                    <SpellCheck className="w-4 h-4" />
                  </span>
                  <div>
                    <span className="text-sm font-bold text-slate-200 block">Vocab Studio</span>
                    <span className="text-[9px] text-slate-500">English & Korean dictionary lookup</span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-indigo-400 transition" />
              </button>

              {/* Math Scanner */}
              <button 
                onClick={() => { onNavigate('math-solver'); onClose(); }} 
                className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-900 border border-slate-850 hover:border-emerald-500/40 hover:bg-emerald-950/10 text-left transition group cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                    <Calculator className="w-4 h-4" />
                  </span>
                  <div>
                    <span className="text-sm font-bold text-slate-200 block">Math Scanner & Solver</span>
                    <span className="text-[9px] text-slate-500">Solve equations step-by-step</span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-emerald-400 transition" />
              </button>
            </div>
          </div>

          {/* Section 2: Standard Assessment Builders */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-3">Diagnostic Tracks</h3>
            <div className="grid grid-cols-1 gap-2">
              <button 
                onClick={() => { onPrepareSubject('english'); onClose(); }} 
                className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-900 border border-slate-850 hover:border-indigo-500/40 text-left transition group cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
                    <BookOpen className="w-4 h-4" />
                  </span>
                  <div className="text-sm font-semibold text-slate-200">English Language</div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-indigo-400 transition" />
              </button>

              <button 
                onClick={() => { onPrepareSubject('korean'); onClose(); }} 
                className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-900 border border-slate-850 hover:border-purple-500/40 text-left transition group cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center">
                    <Languages className="w-4 h-4" />
                  </span>
                  <div className="text-sm font-semibold text-slate-200">Korean Assessment</div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-purple-400 transition" />
              </button>

              <button 
                onClick={() => { onPrepareSubject('math'); onClose(); }} 
                className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-900 border border-slate-850 hover:border-emerald-500/40 text-left transition group cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                    <Calculator className="w-4 h-4" />
                  </span>
                  <div className="text-sm font-semibold text-slate-200">Math Synthesis</div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-emerald-400 transition" />
              </button>

              <button 
                onClick={() => { onPrepareSubject('custom'); onClose(); }} 
                className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-900 border border-slate-850 hover:border-pink-500/40 text-left transition group cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-pink-500/10 text-pink-400 flex items-center justify-center">
                    <Wand2 className="w-4 h-4" />
                  </span>
                  <div className="text-sm font-semibold text-slate-200">Custom Synthesizer</div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-pink-400 transition" />
              </button>
            </div>
          </div>

          {/* Section 3: Saved Index */}
          <div className="pt-4 border-t border-slate-800">
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-3 flex items-center justify-between">
              <span>Saved Sessions</span>
              <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] text-slate-400 font-bold">
                {savedAssessments.length}
              </span>
            </h3>
            
            <div className="relative mb-3">
              <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-500" />
              <input 
                type="text" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-8 pr-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-indigo-500 transition" 
                placeholder="Search saved runs..." 
              />
            </div>

            <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
              {filteredAssessments.length === 0 ? (
                <div className="text-center py-6 text-slate-600 text-xs">No saved quizzes present.</div>
              ) : (
                filteredAssessments.map((item, index) => {
                  let subjectColor = 'bg-slate-800 text-slate-400 border-slate-700/50';
                  if (item.subject === 'english') subjectColor = 'bg-blue-500/10 text-blue-400 border-blue-500/20';
                  if (item.subject === 'korean') subjectColor = 'bg-purple-500/10 text-purple-400 border-purple-500/20';
                  if (item.subject === 'math') subjectColor = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
                  if (item.subject === 'custom') subjectColor = 'bg-pink-500/10 text-pink-400 border-pink-500/20';

                  return (
                    <div 
                      key={index}
                      onClick={() => { onLoadAssessment(item); onClose(); }}
                      className="w-full p-2.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-indigo-500/30 text-left transition duration-150 text-xs flex flex-col gap-1.5 cursor-pointer hover:bg-slate-850"
                    >
                      <div className="flex items-center justify-between flex-row">
                        <div className="flex items-center justify-between w-full">
                          <span className="font-bold text-slate-200 truncate max-w-[150px]">{item.assignee}</span>
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase border ${subjectColor}`}>
                            {item.subject}
                          </span>
                        </div>
                      </div>
                      <div className="text-[9px] text-slate-500 flex justify-between items-center">
                        <span className="capitalize">{item.difficulty} level</span>
                        <span className="text-indigo-400 font-semibold flex items-center gap-1">
                          Open <FolderOpen className="w-3 h-3" />
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

        </div>
      </div>
    </>
  );
}
