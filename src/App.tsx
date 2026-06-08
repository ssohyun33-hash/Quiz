import React, { useState, useEffect } from 'react';
import { 
  Menu, 
  Home as HomeIcon, 
  Key, 
  BookOpen, 
  Calculator, 
  SpellCheck, 
  Languages, 
  Wand2, 
  ChevronRight, 
  GraduationCap, 
  User, 
  Sliders, 
  AlertCircle, 
  Trash2, 
  FolderOpen, 
  Save, 
  X, 
  CheckCircle,
  Eye, 
  EyeOff, 
  Volume2, 
  Brain, 
  Lock, 
  Unlock, 
  Upload, 
  FileText,
  Info 
} from 'lucide-react';
import Sidebar from './components/Sidebar';
import Leaderboard from './components/Leaderboard';
import { SubjectType, SavedAssessment, QuizStructure, VocabResult, MathSolveResult } from './types';

export default function App() {
  // Navigation & UI Layout States
  const [activeTab, setActiveTab] = useState<string>('home'); // home, prep, loading, test, report, vocab-study, math-solver
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState<boolean>(false);
  
  // Custom API configuration (Allows override, falls back to server env KEY)
  const [apiKey, setApiKey] = useState<string>('');
  const [showApiKey, setShowApiKey] = useState<boolean>(false);

  // Active Subject Setup & Prep States
  const [activeSubject, setActiveSubject] = useState<SubjectType>('english');
  const [studentName, setStudentName] = useState<string>('Candidate Guest Student');
  const [difficulty, setDifficulty] = useState<string>('intermediate');
  const [customInstructions, setCustomInstructions] = useState<string>('');
  const [gradingPreference, setGradingPreference] = useState<string>('Lexile Measure and Grade Level Equivalent');

  // Active Quiz Lifecycle States
  const [currentQuiz, setCurrentQuiz] = useState<SavedAssessment | null>(null);
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [savedAssessments, setSavedAssessments] = useState<SavedAssessment[]>([]);

  // Vocab Study Lab States
  const [vocabWord, setVocabWord] = useState<string>('');
  const [vocabLanguage, setVocabLanguage] = useState<string>('English');
  const [isVocabLoading, setIsVocabLoading] = useState<boolean>(false);
  const [vocabResult, setVocabResult] = useState<VocabResult | null>(null);

  // Math Solver / Scanner States
  const [mathText, setMathText] = useState<string>('');
  const [mathImageBase64, setMathImageBase64] = useState<string>('');
  const [mathImageMimeType, setMathImageMimeType] = useState<string>('');
  const [mathImageName, setMathImageName] = useState<string>('');
  const [isMathSolving, setIsMathSolving] = useState<boolean>(false);
  const [mathSolveResult, setMathSolveResult] = useState<MathSolveResult | null>(null);
  const [isMathStepsBlurred, setIsMathStepsBlurred] = useState<boolean>(true);

  // Direct notifications toast
  const [toast, setToast] = useState<{ show: boolean; title: string; desc: string }>({
    show: false,
    title: '',
    desc: ''
  });

  // Global Alert Modal Dialog state
  const [notice, setNotice] = useState<{ show: boolean; title: string; message: string; type: 'info' | 'success' | 'error' }>({
    show: false,
    title: '',
    message: '',
    type: 'info'
  });

  // Load Saved Assessments on initial mount
  useEffect(() => {
    const cachedQuizList = localStorage.getItem('mindspark_saved_quizzes');
    if (cachedQuizList) {
      try {
        const parsed = JSON.parse(cachedQuizList);
        setSavedAssessments(Object.values(parsed));
      } catch (e) {
        console.error('Failed to parse cached quizzes', e);
      }
    }

    const savedKey = localStorage.getItem('mindspark_api_key');
    if (savedKey) {
      setApiKey(savedKey);
    }
  }, []);

  // Show inline notification helper
  const triggerToast = (title: string, desc: string) => {
    setToast({ show: true, title, desc });
    setTimeout(() => {
      setToast(prev => ({ ...prev, show: false }));
    }, 4000);
  };

  const showSystemNotice = (title: string, message: string, type: 'info' | 'success' | 'error' = 'info') => {
    setNotice({ show: true, title, message, type });
  };

  const saveLocalApiKey = () => {
    localStorage.setItem('mindspark_api_key', apiKey);
    setIsConfigModalOpen(false);
    triggerToast('Credentials Saved', 'Your custom API key cache parameters are now cached local-only.');
  };

  // Navigates and closes drawer immediately
  const handleNavigation = (tabName: string) => {
    setActiveTab(tabName);
    setIsSidebarOpen(false);
  };

  // Configures subject details screen parameters
  const handlePrepareSubject = (subject: SubjectType) => {
    setActiveSubject(subject);
    
    // Default appropriate selections by subject
    if (subject === 'math') {
      setDifficulty('middle-1');
    } else {
      setDifficulty('intermediate');
    }
    
    setActiveTab('prep');
    setIsSidebarOpen(false);
  };

  // Active Quiz Progress Save handler (Can be background or route-back save)
  const handleSaveQuizProgress = (keepWorking: boolean) => {
    if (!currentQuiz) {
      showSystemNotice('Storage Error', 'There is no active diagnostic session to persist.', 'error');
      return;
    }

    const updatedQuiz: SavedAssessment = {
      ...currentQuiz,
      answers: userAnswers,
      timestamp: Date.now()
    };

    // Update in list
    const identifier = currentQuiz.assignee.trim().replace(/[^a-zA-Z0-9_\- ]/g, "");
    const localData = localStorage.getItem('mindspark_saved_quizzes');
    let quizzesMap: Record<string, SavedAssessment> = {};
    if (localData) {
      try {
        quizzesMap = JSON.parse(localData);
      } catch (e) {}
    }
    quizzesMap[identifier] = updatedQuiz;
    localStorage.setItem('mindspark_saved_quizzes', JSON.stringify(quizzesMap));
    
    // Sync state
    setSavedAssessments(Object.values(quizzesMap));
    setCurrentQuiz(updatedQuiz);
    triggerToast('Progress Archived', `Assessment state for ${currentQuiz.assignee} was successfully preserved.`);
    
    if (!keepWorking) {
      setActiveTab('home');
    }
  };

  // Archive a finished assessment result from scorecard
  const handleArchiveReportResult = () => {
    handleSaveQuizProgress(false);
  };

  // Prepares file payload inside local memory state
  const handleSolverImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setMathImageName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64String = event.target?.result?.toString().split(',')[1] || '';
      setMathImageBase64(base64String);
      setMathImageMimeType(file.type);
    };
    reader.readAsDataURL(file);
  };

  // Audio Speech synthesis logic for Bilingual Vocab studio
  const handleSpeakText = (phrase: string, langChoice: string) => {
    if (!('speechSynthesis' in window)) {
      showSystemNotice('Voice Core Offline', 'Your browser does not support built-in web speech synthesis.', 'error');
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(phrase);
    utterance.lang = langChoice === 'Korean' ? 'ko-KR' : 'en-US';
    window.speechSynthesis.speak(utterance);
  };

  // Executes actual generation via Gemini server routes
  const handleGenerateAssessment = async () => {
    if (!studentName.trim()) {
      showSystemNotice('Design Blocked', 'Candidate assignee name cannot be empty.', 'error');
      return;
    }

    if (activeSubject === 'custom' && !customInstructions.trim()) {
      showSystemNotice('Missing Objective', 'Please fill in topic guidelines or criteria details for the custom generator.', 'error');
      return;
    }

    setActiveTab('loading');

    try {
      const res = await fetch('/api/quiz-generate', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          ...(apiKey ? { 'Authorization': `Bearer ${apiKey}` } : {}) 
        },
        body: JSON.stringify({
          subject: activeSubject,
          difficulty: difficulty,
          customInstructions: activeSubject === 'custom' ? customInstructions : undefined
        })
      });

      if (!res.ok) {
        throw new Error(`Server returned error code ${res.status}`);
      }

      const struct: QuizStructure = await res.json();
      
      const payload: SavedAssessment = {
        assignee: studentName,
        subject: activeSubject,
        structure: struct,
        answers: {},
        evalReport: '',
        timestamp: Date.now(),
        difficulty: difficulty
      };

      setCurrentQuiz(payload);
      setUserAnswers({});
      setActiveTab('test');

    } catch (e: any) {
      console.error(e);
      setActiveTab('prep');
      showSystemNotice(
        'Generation Fault', 
        e.message || 'Connecting to cognitive nodes timed out. Verify network setup or credentials.', 
        'error'
      );
    }
  };

  // Executes grading analysis via proxy endpoints
  const handleEvaluateSubmission = async () => {
    if (!currentQuiz) {
      showSystemNotice('Diagnostic Failed', 'No active exam template loaded in the environment.', 'error');
      return;
    }

    setActiveTab('loading');

    try {
      const res = await fetch('/api/quiz-grade', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(apiKey ? { 'Authorization': `Bearer ${apiKey}` } : {})
        },
        body: JSON.stringify({
          structure: currentQuiz.structure,
          answers: userAnswers,
          subject: currentQuiz.subject,
          difficulty: currentQuiz.difficulty,
          assignee: currentQuiz.assignee,
          gradingPreference: gradingPreference
        })
      });

      if (!res.ok) {
        throw new Error(`Grading pipeline failed with status ${res.status}`);
      }

      const reportData = await res.json();
      const scoreValue = typeof reportData.score === 'number' ? reportData.score : undefined;
      const updatedQuiz: SavedAssessment = {
        ...currentQuiz,
        answers: userAnswers,
        evalReport: reportData.reportHTML,
        score: scoreValue,
        timestamp: Date.now()
      };

      setCurrentQuiz(updatedQuiz);
      
      // Auto-save evaluated score state
      const identifier = currentQuiz.assignee.trim().replace(/[^a-zA-Z0-9_\- ]/g, "");
      const localData = localStorage.getItem('mindspark_saved_quizzes');
      let quizzesMap: Record<string, SavedAssessment> = {};
      if (localData) {
        try { quizzesMap = JSON.parse(localData); } catch (e) {}
      }
      quizzesMap[identifier] = updatedQuiz;
      localStorage.setItem('mindspark_saved_quizzes', JSON.stringify(quizzesMap));
      setSavedAssessments(Object.values(quizzesMap));

      setActiveTab('report');
      showSystemNotice('Evaluation Successful', 'Grading completed with cognitive aligned indexes.', 'success');

    } catch (e: any) {
      console.error(e);
      setActiveTab('test');
      showSystemNotice('Grading Error', e.message || 'Evaluation pipeline encountered an obstacle.', 'error');
    }
  };

  // Vocab analysis connector
  const handleAnalyzeVocabWord = async () => {
    if (!vocabWord.trim()) {
      showSystemNotice('Empty Word Field', 'Please enter a word term to query morphological analytics.', 'error');
      return;
    }

    setIsVocabLoading(true);
    setVocabResult(null);

    try {
      const res = await fetch('/api/vocab-lookup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(apiKey ? { 'Authorization': `Bearer ${apiKey}` } : {})
        },
        body: JSON.stringify({ word: vocabWord, language: vocabLanguage })
      });

      if (!res.ok) {
        throw new Error(`Dictionary API error code ${res.status}`);
      }

      const lookup: VocabResult = await res.json();
      setVocabResult(lookup);
    } catch (e: any) {
      console.error(e);
      showSystemNotice('Vocab Studio Error', e.message || 'Dictionary parameters could not be calculated.', 'error');
    } finally {
      setIsVocabLoading(false);
    }
  };

  // Multimodal Math equation solver connector
  const handleSolveMathProblem = async () => {
    if (!mathText.trim() && !mathImageBase64) {
      showSystemNotice('Solver Input Needed', 'Type a formula or upload an image equation snapshot first.', 'info');
      return;
    }

    setIsMathSolving(true);
    setMathSolveResult(null);
    setIsMathStepsBlurred(true);

    try {
      const res = await fetch('/api/math-solve', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(apiKey ? { 'Authorization': `Bearer ${apiKey}` } : {})
        },
        body: JSON.stringify({
          textProblem: mathText,
          imageBase64: mathImageBase64,
          mimeType: mathImageMimeType
        })
      });

      if (!res.ok) {
        throw new Error(`Math vision pipeline failed with status ${res.status}`);
      }

      const result: MathSolveResult = await res.json();
      setMathSolveResult(result);
    } catch (e: any) {
      console.error(e);
      showSystemNotice('Calculations Failure', e.message || 'Math Solver pipeline failed to parse equation parameters.', 'error');
    } finally {
      setIsMathSolving(false);
    }
  };

  const handleLoadAssessmentFromSidebar = (assessment: SavedAssessment) => {
    setCurrentQuiz(assessment);
    setUserAnswers(assessment.answers || {});
    setActiveSubject(assessment.subject);
    setDifficulty(assessment.difficulty);
    
    if (assessment.evalReport) {
      setActiveTab('report');
    } else {
      setActiveTab('test');
    }
  };

  const clearSolverPreview = () => {
    setMathImageBase64('');
    setMathImageMimeType('');
    setMathImageName('');
  };

  return (
    <div className="min-h-screen flex flex-col pb-16 relative">
      
      {/* Dynamic Navigation Header */}
      <nav className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-md border-b border-slate-800 px-4 py-3.5 sm:px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsSidebarOpen(true)} 
              className="text-slate-300 hover:text-white p-2 rounded-lg hover:bg-slate-800 transition duration-150 focus:outline-none cursor-pointer"
              aria-label="Open sidebar menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div onClick={() => handleNavigation('home')} className="flex items-center gap-2 cursor-pointer select-none">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <Brain className="w-4 h-4 text-white animate-pulse" />
              </div>
              <span className="heading-font font-bold text-lg hidden sm:inline-block bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
                MindSpark Studio
              </span>
            </div>
          </div>

          {/* Active indicator badge */}
          <div className="hidden md:flex items-center gap-2 bg-slate-900 border border-slate-800 px-3 py-1 rounded-full text-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            <span className="text-slate-400 font-medium">System State:</span>
            <span className="text-indigo-400 font-bold uppercase tracking-wider">
              {activeTab === 'home' ? 'Dashboard' : activeTab.replace('-', ' ')}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button 
              onClick={() => handleNavigation('home')} 
              className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition cursor-pointer"
              title="Return to home dashboard"
            >
              <HomeIcon className="w-4 h-4" />
            </button>
          </div>

        </div>
      </nav>

      {/* Renders standard Sidebar component */}
      <Sidebar 
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onNavigate={handleNavigation}
        onPrepareSubject={handlePrepareSubject}
        savedAssessments={savedAssessments}
        onLoadAssessment={handleLoadAssessmentFromSidebar}
      />

      {/* Main Container Viewport router */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">

        {/* ==================================== */}
        {/* HOMEPAGE ROUTE CONTAINER             */}
        {/* ==================================== */}
        {activeTab === 'home' && (
          <section className="space-y-12 py-4 max-w-5xl Wilhelm mx-auto animate-fade-in">
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950/20 p-8 sm:p-12 rounded-3xl border border-slate-800/80 shadow-2xl relative overflow-hidden">
              <div className="absolute -right-16 -top-16 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl"></div>
              <div className="absolute -left-16 -bottom-16 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl"></div>
              
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold rounded-full select-none">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  Automated Cognitive Labs
                </div>
                <h1 className="heading-font text-3xl sm:text-5xl font-extrabold text-white leading-tight">
                  Integrated Diagnostic & <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-emerald-400 bg-clip-text text-transparent">Study Suite</span>
                </h1>
                <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-xl">
                  Utilize Gemini cognitive diagnostic nodes to generate precision math calculation assessments, bilingual vocabulary studios, interactive speech triggers, and customizable test rubrics.
                </p>
                
                <div className="flex flex-wrap gap-3 pt-2">
                  <button 
                    onClick={() => handleNavigation('vocab-study')} 
                    className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition flex items-center gap-2 shadow-lg shadow-indigo-600/15 cursor-pointer"
                  >
                    <SpellCheck className="w-4 h-4" /> English / Korean Vocab Studio
                  </button>
                  <button 
                    onClick={() => handleNavigation('math-solver')} 
                    className="px-5 py-3 rounded-xl bg-emerald-600/10 hover:bg-emerald-600/20 border border-emerald-500/30 text-emerald-400 hover:text-white font-bold text-xs transition flex items-center gap-2 cursor-pointer"
                  >
                    <Calculator className="w-4 h-4" /> Math Scanner & Solver
                  </button>
                  <button 
                    onClick={() => handlePrepareSubject('custom')} 
                    className="px-5 py-3 rounded-xl bg-pink-600/10 hover:bg-pink-600/25 border border-pink-500/30 text-pink-400 hover:text-white font-bold text-xs transition flex items-center gap-2 cursor-pointer"
                  >
                    <Wand2 className="w-3.5 h-3.5" /> Plan Custom Assessment
                  </button>
                </div>
              </div>

              <div className="lg:col-span-1" />

              <div className="lg:col-span-4 border border-slate-800 bg-slate-950/60 p-6 rounded-2xl space-y-5 shadow-inner">
                <h3 className="heading-font text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                  <Info className="w-4 h-4 text-indigo-400" /> Platform Guidelines
                </h3>
                
                <div className="space-y-4 text-xs text-slate-300 leading-relaxed">
                  <p>
                    All diagnostic tests generate <strong className="text-white">exactly 30 unique questions</strong> formatted into standard academic sections based on your chosen grade sliders:
                  </p>
                  <ul className="space-y-1.5 list-disc pl-4 text-slate-400">
                    <li>10 MCQ conceptual choices</li>
                    <li>15 Bilingual definition matching terms</li>
                    <li>5 Deep paragraph analytical essay prompts</li>
                  </ul>
                  <p className="text-[11px] text-indigo-300 font-semibold bg-indigo-950/30 border border-indigo-900/40 p-2.5 rounded-lg">
                    Check out saved runs, load dictionaries, or take a diagnostic quiz today!
                  </p>
                </div>
              </div>

            </div>

            {/* Cognitive Alignment Segment */}
            <div className="space-y-6 pt-2">
              <div className="text-center max-w-2xl mx-auto space-y-2">
                <h2 className="heading-font text-2xl sm:text-3xl font-extrabold text-slate-200">Aligned Pedagogy Standards</h2>
                <p className="text-xs sm:text-sm text-slate-400">Diagnostic scores and reports are synthesized utilizing internationally recognized learning rules.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="glow-card p-6 rounded-2xl space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center text-lg">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <h4 class-name="font-bold text-slate-100" className="font-bold text-slate-100">CEFR Lexical Ratings</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">Language parameters evaluate vocabulary compositions against Common European standards (A1 to C2).</p>
                </div>
                
                <div className="glow-card p-6 rounded-2xl space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center text-lg">
                    <Languages className="w-5 h-5" />
                  </div>
                  <h4 className="font-bold text-slate-100">Bilingual Equivalence</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">English and Korean assessments align translation benchmarks, checking lexical and morphological progression.</p>
                </div>

                <div className="glow-card p-6 rounded-2xl space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-lg">
                    <Calculator className="w-5 h-5" />
                  </div>
                  <h4 className="font-bold text-slate-100">Math Step Transcription</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">Mathematical modules extract handwritten equation matrices using visual modeling nodes for step-by-step scoring.</p>
                </div>
              </div>
            </div>

            {/* Interactive Rankings Board */}
            <div className="pt-6 border-t border-slate-900">
              <Leaderboard 
                savedAssessments={savedAssessments}
                studentName={studentName}
                setStudentName={setStudentName}
                onPrepareSubject={handlePrepareSubject}
              />
            </div>

          </section>
        )}

        {/* ==================================== */}
        {/* BILINGUAL VOCAB STUDY ROUTE          */}
        {/* ==================================== */}
        {activeTab === 'vocab-study' && (
          <section className="max-w-3xl mx-auto py-4 space-y-6 animate-fade-in">
            <div className="glow-card rounded-2xl p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-5">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
                    <SpellCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="heading-font text-2xl font-bold text-white">Interactive Vocab Studio</h2>
                    <p className="text-xs text-slate-400">Search words for instant grammatical breakdown, definitions, and categorized sentences.</p>
                  </div>
                </div>
                <button 
                  onClick={() => handleNavigation('home')} 
                  className="px-3 py-1.5 bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  Dashboard
                </button>
              </div>

              {/* Form Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                <div className="sm:col-span-3">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Target Language</label>
                  <select 
                    value={vocabLanguage}
                    onChange={(e) => setVocabLanguage(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 text-slate-200 transition font-medium"
                  >
                    <option value="English">English Vocab</option>
                    <option value="Korean">Korean (한국어)</option>
                  </select>
                </div>
                <div className="sm:col-span-6">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Word / Term Lookup</label>
                  <input 
                    type="text" 
                    value={vocabWord}
                    onChange={(e) => setVocabWord(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleAnalyzeVocabWord(); }}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 text-slate-200 transition font-medium" 
                    placeholder="e.g. Meticulous, Quintessential, 혁신..."
                  />
                </div>
                <div className="sm:col-span-3">
                  <button 
                    onClick={handleAnalyzeVocabWord} 
                    className="w-full py-3 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-bold text-sm rounded-xl transition shadow-lg shadow-indigo-500/10 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    Analyze Word
                  </button>
                </div>
              </div>

              {/* Loader block */}
              {isVocabLoading && (
                <div className="py-16 text-center space-y-4">
                  <div className="inline-block w-8 h-8 rounded-full border-4 border-slate-800 border-t-indigo-500 animate-spin" />
                  <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Parsing morphological characteristics...</p>
                </div>
              )}

              {/* Vocab result card */}
              {vocabResult && !isVocabLoading && (
                <div className="space-y-6 animate-fade-in pt-4">
                  <div className="p-5 bg-indigo-950/15 border border-indigo-500/25 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <h3 className="heading-font text-3xl font-extrabold text-white capitalize">{vocabResult.word}</h3>
                        <button 
                          onClick={() => handleSpeakText(vocabResult.word, vocabLanguage)} 
                          className="w-8 h-8 rounded-full bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 flex items-center justify-center transition cursor-pointer" 
                          title="Listen explanation pronunciation"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs font-bold uppercase tracking-widest text-indigo-400">{vocabResult.wordForm || 'vocabulary item'}</p>
                    </div>
                    
                    <div className="sm:text-right max-w-md">
                      <span className="text-xs text-slate-500 block">Definition / Meaning</span>
                      <p className="text-sm text-slate-200 font-semibold mt-1 leading-relaxed">{vocabResult.meaning}</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-indigo-400" /> Synthesized Sentence Context
                    </h4>
                    
                    <div className="grid grid-cols-1 gap-3">
                      {/* Easy */}
                      <div className="p-4 bg-slate-900/50 border border-slate-800 rounded-xl hover:border-blue-500/25 transition space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="px-2 py-0.5 rounded text-[10px] bg-blue-500/10 text-blue-400 border border-blue-500/20 font-bold uppercase tracking-wide">Easy Context</span>
                          <button 
                            onClick={() => handleSpeakText(vocabResult.exampleEasy, vocabLanguage)}
                            className="text-slate-400 hover:text-slate-200 text-xs flex items-center gap-1.5 transition cursor-pointer"
                          >
                            <Volume2 className="w-3.5 h-3.5" /> Speak
                          </button>
                        </div>
                        <p className="text-sm font-semibold text-slate-200 italic leading-relaxed">"{vocabResult.exampleEasy}"</p>
                      </div>

                      {/* Medium */}
                      <div className="p-4 bg-slate-900/50 border border-slate-800 rounded-xl hover:border-purple-500/25 transition space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="px-2 py-0.5 rounded text-[10px] bg-purple-500/10 text-purple-400 border border-purple-500/20 font-bold uppercase tracking-wide">Intermediate Context</span>
                          <button 
                            onClick={() => handleSpeakText(vocabResult.exampleMedium, vocabLanguage)}
                            className="text-slate-400 hover:text-slate-200 text-xs flex items-center gap-1.5 transition cursor-pointer"
                          >
                            <Volume2 className="w-3.5 h-3.5" /> Speak
                          </button>
                        </div>
                        <p className="text-sm font-semibold text-slate-200 italic leading-relaxed">"{vocabResult.exampleMedium}"</p>
                      </div>

                      {/* Hard */}
                      <div className="p-4 bg-slate-900/50 border border-slate-800 rounded-xl hover:border-pink-500/25 transition space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="px-2 py-0.5 rounded text-[10px] bg-pink-500/10 text-pink-400 border border-pink-500/20 font-bold uppercase tracking-wide">Advanced Context</span>
                          <button 
                            onClick={() => handleSpeakText(vocabResult.exampleHard, vocabLanguage)}
                            className="text-slate-400 hover:text-slate-200 text-xs flex items-center gap-1.5 transition cursor-pointer"
                          >
                            <Volume2 className="w-3.5 h-3.5" /> Speak
                          </button>
                        </div>
                        <p className="text-sm font-semibold text-slate-200 italic leading-relaxed">"{vocabResult.exampleHard}"</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

            </div>
          </section>
        )}

        {/* ==================================== */}
        {/* MULTIMODAL MATH SOLVER ROUTE         */}
        {/* ==================================== */}
        {activeTab === 'math-solver' && (
          <section className="max-w-3xl mx-auto py-4 space-y-6 animate-fade-in">
            <div className="glow-card rounded-2xl p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-5">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                    <Calculator className="w-6 h-6 animate-pulse" />
                  </div>
                  <div>
                    <h2 className="heading-font text-2xl font-bold text-white">Math Solver & Scanner</h2>
                    <p className="text-xs text-slate-400">Type your equation or drag & drop high-res math screenshots to transcribe step-by-step.</p>
                  </div>
                </div>
                <button 
                  onClick={() => handleNavigation('home')} 
                  className="px-3 py-1.5 bg-slate-900 border border-slate-800 text-slate-400 hover:text-white rounded-xl text-xs cursor-pointer hover:bg-slate-800"
                >
                  Dashboard
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Typed Problem Input */}
                  <div className="p-4 bg-slate-900/40 border border-slate-800 rounded-xl space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                      Option A: Write Equation
                    </h4>
                    <textarea 
                      value={mathText}
                      onChange={(e) => setMathText(e.target.value)}
                      className="w-full h-24 bg-slate-950 border border-slate-850 rounded-xl p-3 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 transition resize-none" 
                      placeholder="e.g. solve for x: 3x + 12 = 27... or compute the integral of 2x dx..."
                    />
                  </div>

                  {/* Image OCR snapshot uploader */}
                  <div className="p-4 bg-slate-900/40 border border-slate-800 rounded-xl space-y-3 flex flex-col justify-between">
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                        <Upload className="w-3.5 h-3.5 text-emerald-400" />
                        Option B: Upload Screenshot / Scan
                      </h4>
                      <p className="text-[10px] text-slate-500 mt-1">Upload JPEG/PNG files containing mathematical problems, graphs, or handwritten equations.</p>
                    </div>
                    
                    <div className="relative flex items-center justify-center border border-dashed border-slate-800 hover:border-emerald-500/50 rounded-xl p-3 bg-slate-950/50 transition cursor-pointer">
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={handleSolverImageFileChange}
                        className="absolute inset-0 opacity-0 cursor-pointer" 
                      />
                      <div className="text-center text-xs text-slate-400 space-y-1">
                        <Upload className="w-5 h-5 text-slate-500 mx-auto" />
                        <span className="block font-bold">Select Problem Image</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* File preview */}
                {mathImageBase64 && (
                  <div className="p-3 bg-slate-950/60 border border-slate-850 rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img 
                        src={`data:${mathImageMimeType || 'image/png'};base64,${mathImageBase64}`} 
                        className="w-14 h-14 object-cover rounded-lg border border-slate-850" 
                        alt="Math Snapshot Preview" 
                      />
                      <div>
                        <span className="text-xs font-bold text-slate-200 truncate block max-w-xs">{mathImageName || 'Scanned_Equation.png'}</span>
                        <span className="text-[9px] text-slate-500">Multimodal attachment uploaded to visual pipeline</span>
                      </div>
                    </div>
                    <button 
                      onClick={clearSolverPreview}
                      className="p-1 px-2.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20 text-xs hover:bg-rose-500/25 transition cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                )}

                <div className="pt-2">
                  <button 
                    onClick={handleSolveMathProblem} 
                    className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-slate-950 font-extrabold text-sm rounded-xl transition shadow-lg shadow-emerald-500/10 flex items-center justify-center gap-2 cursor-pointer animate-pulse"
                  >
                    Solve and Compile Calculations
                  </button>
                </div>
              </div>

              {/* Loader */}
              {isMathSolving && (
                <div className="py-16 text-center space-y-4">
                  <div className="inline-block w-8 h-8 rounded-full border-4 border-slate-800 border-t-emerald-500 animate-spin" />
                  <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Transcribing and solving equation variables...</p>
                </div>
              )}

              {/* Math results layout */}
              {mathSolveResult && !isMathSolving && (
                <div className="space-y-5 animate-fade-in pt-4">
                  <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">Transcribed problem prompt / equation</span>
                    <p className="text-sm text-slate-200 mt-1 font-semibold">{mathSolveResult.problemStatement || 'Mathematical operation query.'}</p>
                  </div>

                  <div className="relative rounded-2xl border border-slate-805 overflow-hidden">
                    {/* Blurrable container */}
                    <div className={`p-6 bg-slate-950/40 space-y-4 ${isMathStepsBlurred ? 'solution-blur' : 'solution-unblur'}`}>
                      <div className="space-y-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">Step-by-Step Logic Formulations</span>
                        <div className="space-y-3 text-xs text-slate-350">
                          {mathSolveResult.steps?.map((stepStr, idx) => (
                            <div key={idx} className="flex gap-3 items-start border-b border-slate-950 pb-2">
                              <span className="w-5 h-5 bg-emerald-500/10 text-emerald-400 font-bold text-[10px] rounded flex items-center justify-center shrink-0">
                                {idx + 1}
                              </span>
                              <p className="leading-relaxed text-slate-300 font-sans">{stepStr}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="pt-4 border-t border-slate-900">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">Final Calculated Output</span>
                        <p className="text-lg font-extrabold text-white mt-1.5 bg-emerald-500/10 p-3.5 rounded-lg border border-emerald-500/20 inline-block">
                          {mathSolveResult.finalAnswer}
                        </p>
                      </div>
                    </div>

                    {/* Shield barrier overlay */}
                    {isMathStepsBlurred && (
                      <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center space-y-4 z-10 transition-all duration-300">
                        <div className="w-12 h-12 rounded-full bg-slate-900 border border-emerald-500/30 text-emerald-500 flex items-center justify-center text-lg shadow-lg">
                          <Lock className="w-5 h-5 animate-pulse" />
                        </div>
                        <div className="space-y-1.5 max-w-sm">
                          <h4 className="font-bold text-sm text-slate-200">Solution steps locked for study focus</h4>
                          <p className="text-[10px] text-slate-400 leading-relaxed">
                            Click the action button below to unlock and verify calculated steps. Try solving it yourself first!
                          </p>
                        </div>
                        <button 
                          onClick={() => setIsMathStepsBlurred(false)}
                          className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition shadow-lg shadow-emerald-500/15 flex items-center gap-1.5 cursor-pointer"
                        >
                          <Unlock className="w-3.5 h-3.5" /> Reveal Steps & Answer
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

            </div>
          </section>
        )}

        {/* ==================================== */}
        {/* EXAM PREPARATION CONFIG VIEW         */}
        {/* ==================================== */}
        {activeTab === 'prep' && (
          <section className="max-w-2xl mx-auto py-6 animate-fade-in">
            <div className="glow-card rounded-2xl p-6 sm:p-8 space-y-6">
              
              <div className="flex items-center gap-4 border-b border-slate-800/80 pb-5">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl ${
                  activeSubject === 'english' ? 'bg-blue-500/10 text-blue-450' : 
                  activeSubject === 'korean' ? 'bg-purple-500/10 text-purple-450' : 
                  activeSubject === 'math' ? 'bg-emerald-500/10 text-emerald-450' : 'bg-pink-500/10 text-pink-450'
                }`}>
                  {activeSubject === 'english' && <BookOpen className="w-6 h-6 text-blue-400" />}
                  {activeSubject === 'korean' && <Languages className="w-6 h-6 text-purple-400" />}
                  {activeSubject === 'math' && <Calculator className="w-6 h-6 text-emerald-400" />}
                  {activeSubject === 'custom' && <Wand2 className="w-6 h-6 text-pink-450" />}
                </div>
                <div>
                  <h2 className="heading-font text-xl font-bold text-white capitalize">{activeSubject} Assessment Setup</h2>
                  <p className="text-xs text-slate-400">Configure parameters before requesting your randomized cognitive exam.</p>
                </div>
              </div>

              <div className="space-y-4">
                {/* Student Name */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Assignee / Student Name</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
                    <input 
                      type="text" 
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-indigo-500 text-slate-200 transition font-medium" 
                      placeholder="e.g. John Doe, Grade 10" 
                    />
                  </div>
                </div>

                {/* Difficulty */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    {activeSubject === 'math' ? 'Target Academic Grade Level' : 'Initial Assessment Difficulty'}
                  </label>
                  <div className="relative">
                    <Sliders className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
                    <select 
                      value={difficulty}
                      onChange={(e) => setDifficulty(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-indigo-500 text-slate-200 transition font-medium"
                    >
                      {activeSubject === 'math' ? (
                        <>
                          <option value="grade-1">Grade 1 (Elementary Basics)</option>
                          <option value="grade-3">Grade 3 (Multiplication & Shares)</option>
                          <option value="grade-5">Grade 5 (Fractions & Decimals)</option>
                          <option value="middle-1">Middle School Class 7 (Algebraic basics)</option>
                          <option value="middle-3">Middle School Class 9 (Geometry & Functions)</option>
                          <option value="high-1">High School Class 10 (Trigonometry)</option>
                          <option value="high-3">High School Class 12 (Calculus & Statistics)</option>
                          <option value="college">College / Undergraduate Academic Level</option>
                        </>
                      ) : (
                        <>
                          <option value="easy">Beginner (Easy / CEFR A1-A2)</option>
                          <option value="intermediate">Intermediate (Moderate / CEFR B1-B2)</option>
                          <option value="advanced">Advanced (Challenging / CEFR C1-C2)</option>
                          <option value="adaptive">Adaptive Progression (Smooth Easy to Hard increase)</option>
                        </>
                      )}
                    </select>
                  </div>
                </div>

                {/* Custom Blueprint Instructions (Only shows when custom active) */}
                {activeSubject === 'custom' && (
                  <div className="animate-fade-in">
                    <div className="flex justify-between items-center mb-2">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">Goal Specs and Detailed Topic Metrics</label>
                      <span className="text-[10px] text-pink-400 font-bold uppercase">Synthesizer criteria</span>
                    </div>
                    <textarea 
                      value={customInstructions}
                      onChange={(e) => setCustomInstructions(e.target.value)}
                      className="w-full h-28 bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition resize-none leading-relaxed"
                      placeholder="Explain what kind of assessment you want (e.g. 'Generate a history quiz about the Roman Empire. Questions 1-10 are MCQs, 11-25 are Latin-influenced definitions, 26-30 are critical essays.')"
                    />
                  </div>
                )}

                {/* Grading Metric Framework */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 font-semibold">Evaluation Rubric Metric Alignment</label>
                  <div className="relative">
                    <Sliders className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
                    <input 
                      type="text" 
                      value={gradingPreference}
                      onChange={(e) => setGradingPreference(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-indigo-500 text-slate-200 transition font-medium"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <button 
                  onClick={() => handleNavigation('home')} 
                  className="w-full sm:w-1/3 py-3 rounded-xl bg-slate-900 border border-slate-850 hover:bg-slate-800 transition text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                >
                  Return
                </button>
                <button 
                  onClick={handleGenerateAssessment} 
                  className="w-full sm:w-2/3 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold shadow-lg shadow-indigo-500/20 transition text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Wand2 className="w-4 h-4" /> Construct Questions with Gemini
                </button>
              </div>

            </div>
          </section>
        )}

        {/* ==================================== */}
        {/* LOADING PROGRESS SCREENS             */}
        {/* ==================================== */}
        {activeTab === 'loading' && (
          <section className="py-16 max-w-md mx-auto text-center space-y-6 animate-fade-in">
            <div className="relative w-24 h-24 mx-auto">
              <div className="absolute inset-0 rounded-full border-4 border-indigo-500/10"></div>
              <div className="absolute inset-0 rounded-full border-4 border-t-indigo-550 border-r-indigo-400 animate-spin"></div>
              <div className="absolute inset-4 rounded-full bg-slate-900 flex items-center justify-center">
                <Brain className="w-7 h-7 text-indigo-400 animate-bounce" />
              </div>
            </div>
            
            <div className="space-y-2">
              <h3 className="heading-font text-xl font-bold text-white">Synthesizing Cognitive Data...</h3>
              <p className="text-xs text-slate-400 leading-relaxed px-6">
                Analyzing templates and connecting directly to Gemini model endpoints to draft uniquely randomized questions, math operations, and language structures.
              </p>
            </div>
          </section>
        )}

        {/* ==================================== */}
        {/* ACTIVE TEST ENVIRONMENT FORM         */}
        {/* ==================================== */}
        {activeTab === 'test' && currentQuiz && (
          <section className="max-w-3xl mx-auto space-y-6 animate-fade-in pb-12">
            
            <div className="bg-slate-950/90 backdrop-blur-md border border-slate-850 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 sticky top-18 z-30 shadow-lg">
              <div className="flex items-center gap-3">
                <span className={`px-2.5 py-1 text-xs font-bold rounded-full uppercase tracking-wider border ${
                  currentQuiz.subject === 'english' ? 'bg-blue-500/15 text-blue-400 border-blue-500/30' :
                  currentQuiz.subject === 'korean' ? 'bg-purple-500/15 text-purple-400 border-purple-500/30' :
                  currentQuiz.subject === 'math' ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' :
                  'bg-pink-500/15 text-pink-400 border-pink-500/30'
                }`}>
                  {currentQuiz.subject} active
                </span>
                <div>
                  <h3 className="font-bold text-sm text-slate-100">{currentQuiz.assignee}</h3>
                  <p className="text-[9px] text-slate-500 uppercase tracking-widest font-semibold">Active Diagnostic Workbook</p>
                </div>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto font-sans">
                <button 
                  onClick={() => handleSaveQuizProgress(true)} 
                  className="w-full sm:w-auto px-4 py-2 bg-emerald-600/10 hover:bg-emerald-650/20 border border-emerald-500/30 text-emerald-400 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                  title="Saves progress in local storage cache"
                >
                  <Save className="w-3.5 h-3.5" /> Save Progress
                </button>
                <button 
                  onClick={() => handleNavigation('home')}
                  className="w-full sm:w-auto px-4 py-2 bg-rose-600/10 hover:bg-rose-600 border border-rose-500/20 text-rose-450 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  Close Quiz
                </button>
              </div>
            </div>

            <div className="glow-card rounded-2xl p-6 sm:p-10">
              <form onSubmit={(e) => { e.preventDefault(); handleEvaluateSubmission(); }} className="space-y-8">
                
                {/* Dynamically render diagnostic test format sections */}
                <div className="space-y-10">
                  
                  {/* MATH ASSESSMENT SPECIFIC CARD FIELDS */}
                  {currentQuiz.subject === 'math' && (
                    <div className="space-y-6">
                      <div className="border-b border-slate-800 pb-4">
                        <h2 className="heading-font text-xl font-bold text-slate-100 flex items-center gap-2">
                          <Calculator className="w-5 h-5 text-emerald-400" /> Applied Calculations Section
                        </h2>
                        <p className="text-xs text-slate-400 mt-1">Provide clear inputs for variables and solved values.</p>
                      </div>

                      {(currentQuiz.structure.questions || []).map((item, idx) => {
                        const qNum = idx + 1;
                        const key = `math_q_${qNum}`;
                        return (
                          <div key={idx} className="space-y-3 p-5 bg-slate-900/30 border border-slate-850 rounded-2xl hover:border-slate-800 transition">
                            <div className="flex items-start gap-3">
                              <span className="w-6 h-6 rounded-md bg-slate-800 text-slate-300 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 select-none">
                                {qNum}
                              </span>
                              <p className="text-sm font-semibold text-slate-200 leading-relaxed">{item.q}</p>
                            </div>
                            <div className="pl-9">
                              <input 
                                type="text"
                                value={userAnswers[key] || ''}
                                onChange={(e) => setUserAnswers(prev => ({ ...prev, [key]: e.target.value }))}
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition font-mono"
                                placeholder="Your computed solution..." 
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* STANDARD QUESTION CATEGORIES (MCQ, MATCH, ESSAY) */}
                  {currentQuiz.subject !== 'math' && (
                    <>
                      {/* MCQs (1-10) */}
                      <div className="space-y-6">
                        <div className="border-b border-slate-800 pb-4">
                          <h2 className="heading-font text-xl font-bold text-slate-100 flex items-center gap-2">
                            <CheckCircle className="w-5 h-5 text-indigo-400" /> Section 1: Multiple Choice Questions (1 - 10)
                          </h2>
                          <p className="text-xs text-slate-400 mt-1">Select the single most correct response.</p>
                        </div>

                        {(currentQuiz.structure.mc || []).map((item, idx) => {
                          const qNum = idx + 1;
                          const key = `mc_q_${qNum}`;
                          return (
                            <div key={idx} className="space-y-4 p-5 bg-slate-900/30 border border-slate-850 rounded-2xl hover:border-slate-800 transition">
                              <div className="flex items-start gap-3">
                                <span className="w-6 h-6 rounded-md bg-slate-800 text-slate-300 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 select-none text-slate-400">
                                  {qNum}
                                </span>
                                <p className="text-sm font-semibold text-slate-200 leading-relaxed font-sans">{item.q}</p>
                              </div>
                              <div className="pl-9 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                {['A', 'B', 'C', 'D'].map((letter) => {
                                  let labelText = '';
                                  if (letter === 'A') labelText = item.a;
                                  if (letter === 'B') labelText = item.b;
                                  if (letter === 'C') labelText = item.c;
                                  if (letter === 'D') labelText = item.d;

                                  const isSelected = userAnswers[key] === letter;

                                  return (
                                    <label 
                                      key={letter}
                                      className={`flex items-center gap-3 p-3.5 rounded-lg border cursor-pointer transition text-xs select-none ${
                                        isSelected 
                                          ? 'bg-indigo-950/20 border-indigo-500 text-slate-100' 
                                          : 'bg-slate-950 border-slate-850 hover:border-slate-805 text-slate-300'
                                      }`}
                                    >
                                      <input 
                                        type="radio" 
                                        name={key}
                                        value={letter}
                                        checked={isSelected}
                                        onChange={() => setUserAnswers(prev => ({ ...prev, [key]: letter }))}
                                        className="text-indigo-500 focus:ring-0 mr-1" 
                                      />
                                      <span><strong>{letter})</strong> {labelText}</span>
                                    </label>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Vocabulary Definitions Matching (11-25) */}
                      <div className="space-y-6 pt-2">
                        <div className="border-b border-slate-800 pb-4">
                          <h2 className="heading-font text-xl font-bold text-slate-100 flex items-center gap-2">
                            <Languages className="w-5 h-5 text-purple-400" /> Section 2: Terminology Definitions (11 - 25)
                          </h2>
                          <p className="text-xs text-slate-400 mt-1">Assign each word or translation to its correct dictionary concept definition.</p>
                        </div>

                        {(currentQuiz.structure.matching || []).map((item, idx) => {
                          const qNum = idx + 11;
                          const key = `match_q_${qNum}`;
                          
                          // Pre-arrange selection arrays consistently or randomize on launch
                          const selections = [
                            { val: 'correct', text: item.correctDef },
                            { val: 'wrong1', text: item.wrong1 },
                            { val: 'wrong2', text: item.wrong2 },
                            { val: 'wrong3', text: item.wrong3 }
                          ];

                          return (
                            <div key={idx} className="p-4 bg-slate-900/30 border border-slate-850 rounded-2xl hover:border-slate-800 transition">
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div className="flex items-center gap-3">
                                  <span className="w-6 h-6 rounded-md bg-slate-800 text-slate-400 font-bold text-xs flex items-center justify-center shrink-0">
                                    {qNum}
                                  </span>
                                  <span className="text-sm font-bold text-indigo-300 tracking-wider">"{item.word}"</span>
                                </div>
                                <div className="w-full sm:w-2/3">
                                  <select 
                                    value={userAnswers[key] || ''}
                                    onChange={(e) => setUserAnswers(prev => ({ ...prev, [key]: e.target.value }))}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition font-medium"
                                  >
                                    <option value="">-- Choose Definition --</option>
                                    {selections.map((sel, sIdx) => (
                                      <option key={sIdx} value={sel.val === 'correct' ? 'Correct' : sel.val}>
                                        {sel.text}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Essays writing prompts (26-30) */}
                      <div className="space-y-6 pt-2">
                        <div className="border-b border-slate-800 pb-4">
                          <h2 className="heading-font text-xl font-bold text-slate-100 flex items-center gap-2">
                            <FileText className="w-5 h-5 text-pink-400" /> Section 3: Deep Essay Prompts (26 - 30)
                          </h2>
                          <p className="text-xs text-slate-400 mt-1">Formulate detailed, coherent analytical paragraphs.</p>
                        </div>

                        {(currentQuiz.structure.essay || []).map((item, idx) => {
                          const qNum = idx + 26;
                          const key = `essay_q_${qNum}`;
                          return (
                            <div key={idx} className="space-y-3 p-5 bg-slate-900/30 border border-slate-850 rounded-2xl hover:border-slate-800 transition">
                              <div className="flex items-start gap-3">
                                <span className="w-6 h-6 rounded-md bg-slate-800 text-slate-400 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                                  {qNum}
                                </span>
                                <p className="text-sm font-semibold text-slate-200 leading-relaxed">{item.prompt}</p>
                              </div>
                              <div className="pl-9">
                                <textarea 
                                  value={userAnswers[key] || ''}
                                  onChange={(e) => setUserAnswers(prev => ({ ...prev, [key]: e.target.value }))}
                                  className="w-full h-40 bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition placeholder:text-slate-700 resize-none font-sans leading-relaxed"
                                  placeholder="Draft your detailed comprehensive essay response here..." 
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  )}

                </div>

                {/* Submit panel */}
                <div className="pt-8 border-t border-slate-800 space-y-4">
                  <div className="p-4 bg-indigo-950/20 border border-indigo-500/20 rounded-xl flex items-start gap-3 select-none">
                    <Info className="w-4 h-4 text-indigo-400 mt-0.5 shrink-0" />
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Confirm all inputs are complete. Vocabulary selections and multiple choice questions will be graded automatically. Essay prompts will evaluate syntax structure, Lexile rating index thresholds, and coherent transitions.
                    </p>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row gap-3">
                    <button 
                      type="submit" 
                      className="w-full sm:w-2/3 py-3.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold text-sm shadow-lg shadow-indigo-500/20 transition flex items-center justify-center gap-2 cursor-pointer"
                    >
                      Submit And Evaluate Diagnostic
                    </button>
                    <button 
                      type="button" 
                      onClick={() => handleSaveQuizProgress(true)}
                      className="w-full sm:w-1/3 py-3.5 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 hover:text-white font-semibold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" /> Quick Cache Backup
                    </button>
                  </div>
                </div>

              </form>
            </div>

          </section>
        )}

        {/* ==================================== */}
        {/* POST-GRADE COGNITIVE REPORT VIEW     */}
        {/* ==================================== */}
        {activeTab === 'report' && currentQuiz && (
          <section className="max-w-3xl mx-auto space-y-6 py-6 animate-fade-in">
            
            <div className="bg-slate-950 border border-slate-800 p-4 rounded-2xl flex items-center justify-between shadow">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-500 flex items-center justify-center text-white select-none">
                  <span className="font-bold text-sm">IQ</span>
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-100">Cognitive Aligned Report Card</h3>
                  <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Gemini Pedagogy Validation</p>
                </div>
              </div>
              
              <button 
                onClick={() => handleNavigation('home')} 
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-md shadow-indigo-500/20 cursor-pointer text-slate-100 font-semibold"
              >
                Dashboard
              </button>
            </div>

            <div className="glow-card rounded-2xl p-6 sm:p-10 space-y-6">
              <h2 className="heading-font text-2xl font-bold text-white border-b border-slate-850 pb-4">Performance Insights</h2>
              
              {/* Report content */}
              <div 
                className="text-slate-300 text-sm leading-relaxed space-y-6 font-sans"
                dangerouslySetInnerHTML={{ __html: currentQuiz.evalReport || '<div class="p-6 text-center text-slate-500 font-bold">No evaluation has been compiled yet. Submit the active quiz template first.</div>' }}
              />

              {/* Bottom Actions */}
              <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row gap-3">
                <button 
                  onClick={() => handleNavigation('home')} 
                  className="w-full sm:w-1/2 py-3 bg-slate-900 border border-slate-850 hover:bg-slate-800 text-slate-300 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  Return to Dashboard
                </button>
                <button 
                  onClick={handleArchiveReportResult} 
                  className="w-full sm:w-1/2 py-3 bg-emerald-600/10 hover:bg-emerald-600 border border-emerald-500/30 text-emerald-400 hover:text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Save className="w-4 h-4" /> Save Scorecard Parameters
                </button>
              </div>
            </div>

          </section>
        )}

      </main>

      {/* ==================================== */}
      {/* FLOATING ACTION TOAST NOTIFICATIONS */}
      {/* ==================================== */}
      <div 
        className={`fixed bottom-6 right-6 z-50 transform transition-all duration-300 ease-out bg-slate-900 border border-emerald-500/40 text-slate-100 px-5 py-3.5 rounded-xl shadow-2xl flex items-center gap-3 ${
          toast.show ? 'translate-y-0 opacity-100 pointer-events-auto' : 'translate-y-12 opacity-0 pointer-events-none'
        }`}
      >
        <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs shrink-0 select-none">
          ✔
        </div>
        <div>
          <h5 className="text-xs font-bold text-slate-100">{toast.title}</h5>
          <p className="text-[10px] text-slate-400">{toast.desc}</p>
        </div>
      </div>

      {/* ==================================== */}
      {/* GLOBAL SYSTEM NOTICE MODAL DIALOG    */}
      {/* ==================================== */}
      {notice.show && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm"
          onClick={() => setNotice(prev => ({ ...prev, show: false }))}
        >
          <div 
            className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-sm p-6 text-center space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto text-xl ${
              notice.type === 'error' ? 'bg-rose-500/10 text-rose-450' : 
              notice.type === 'success' ? 'bg-emerald-500/10 text-emerald-450' : 'bg-indigo-500/10 text-indigo-400'
            }`}>
              {notice.type === 'error' && <AlertCircle className="w-6 h-6 text-rose-500" />}
              {notice.type === 'success' && <CheckCircle className="w-6 h-6 text-emerald-500" />}
              {notice.type === 'info' && <Info className="w-6 h-6 text-indigo-400" />}
            </div>
            <div className="space-y-1">
              <h3 className="heading-font font-bold text-slate-100 text-lg">{notice.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed font-sans">{notice.message}</p>
            </div>
            <button 
              onClick={() => setNotice(prev => ({ ...prev, show: false }))}
              className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-xl text-xs font-semibold transition cursor-pointer"
            >
              Acknowledge
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
