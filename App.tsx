
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  PlusCircle, 
  Settings, 
  Search, 
  ChevronRight, 
  BookOpen,
  Library,
  GraduationCap
} from 'lucide-react';

import { Question, Notebook, AppState } from './types';
import Dashboard from './pages/Dashboard';
import QuestionBank from './pages/QuestionBank';
import QuestionForm from './pages/QuestionForm';
import NotebookDetail from './pages/NotebookDetail';
import ConfigPage from './pages/ConfigPage';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem('questoes_pro_data');
    if (saved) return JSON.parse(saved);
    return {
      questions: [],
      notebooks: [],
      categories: { contests: [], subjects: [] }
    };
  });

  const [isSidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    localStorage.setItem('questoes_pro_data', JSON.stringify(state));
  }, [state]);

  const addQuestion = (q: Question) => {
    setState(prev => ({
      ...prev,
      questions: [q, ...prev.questions],
      categories: {
        contests: Array.from(new Set([...prev.categories.contests, q.concurso])),
        subjects: Array.from(new Set([...prev.categories.subjects, q.materia]))
      }
    }));
  };

  const updateQuestion = (updatedQ: Question) => {
    setState(prev => ({
      ...prev,
      questions: prev.questions.map(q => q.id === updatedQ.id ? updatedQ : q)
    }));
  };

  const deleteQuestion = (id: string) => {
    setState(prev => ({
      ...prev,
      questions: prev.questions.filter(q => q.id !== id),
      notebooks: prev.notebooks.map(nb => ({
        ...nb,
        questionIds: nb.questionIds.filter(qid => qid !== id)
      }))
    }));
  };

  const addNotebook = (nb: Notebook) => {
    setState(prev => ({ ...prev, notebooks: [nb, ...prev.notebooks] }));
  };

  const deleteNotebook = (id: string) => {
    setState(prev => ({ ...prev, notebooks: prev.notebooks.filter(nb => nb.id !== id) }));
  };

  return (
    <Router>
      <div className="flex h-screen overflow-hidden">
        {/* Sidebar Moderna */}
        <aside className={`no-print bg-white border-r border-slate-200 transition-all duration-300 flex flex-col z-50 ${isSidebarOpen ? 'w-64' : 'w-20'}`}>
          <div className="h-20 flex items-center justify-between px-6 border-b border-slate-50">
            <div className={`flex items-center gap-3 overflow-hidden ${!isSidebarOpen && 'justify-center w-full'}`}>
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex-shrink-0 flex items-center justify-center text-white shadow-lg shadow-indigo-200">
                <GraduationCap className="w-6 h-6" />
              </div>
              {isSidebarOpen && <span className="font-extrabold text-xl tracking-tight text-slate-800">Questões<span className="text-indigo-600">Pro</span></span>}
            </div>
          </div>

          <nav className="flex-1 p-4 space-y-2 mt-4">
            <SidebarLink to="/" icon={<LayoutDashboard size={20} />} label="Início" isOpen={isSidebarOpen} />
            <SidebarLink to="/banco" icon={<Library size={20} />} label="Meu Acervo" isOpen={isSidebarOpen} />
            <SidebarLink to="/nova" icon={<PlusCircle size={20} />} label="Criar Questão" isOpen={isSidebarOpen} />
            <SidebarLink to="/config" icon={<Settings size={20} />} label="Ajustes" isOpen={isSidebarOpen} />
          </nav>

          <div className="p-4 border-t border-slate-50">
            <button 
              onClick={() => setSidebarOpen(!isSidebarOpen)}
              className="w-full flex items-center justify-center p-2 hover:bg-slate-50 rounded-lg text-slate-400 transition-all"
            >
              <ChevronRight className={`transition-transform duration-300 ${isSidebarOpen ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </aside>

        {/* Área Principal */}
        <main className="flex-1 overflow-y-auto bg-[#f8fafc]">
          <div className="min-h-full animate-fade-in">
            <Routes>
              <Route path="/" element={<Dashboard state={state} deleteNotebook={deleteNotebook} />} />
              <Route path="/banco" element={<QuestionBank state={state} deleteQuestion={deleteQuestion} addNotebook={addNotebook} />} />
              <Route path="/nova" element={<QuestionForm state={state} addQuestion={addQuestion} />} />
              <Route path="/editar/:id" element={<QuestionForm state={state} addQuestion={updateQuestion} isEditing />} />
              <Route path="/caderno/:id" element={<NotebookDetail state={state} />} />
              <Route path="/config" element={<ConfigPage state={state} setState={setState} />} />
            </Routes>
          </div>
        </main>
      </div>
    </Router>
  );
};

const SidebarLink: React.FC<{ to: string, icon: React.ReactNode, label: string, isOpen: boolean }> = ({ to, icon, label, isOpen }) => {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <Link 
      to={to} 
      className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all group relative ${
        isActive 
          ? 'bg-indigo-50 text-indigo-700 font-bold shadow-sm ring-1 ring-indigo-100' 
          : 'text-slate-500 hover:bg-slate-50 hover:text-indigo-600'
      }`}
    >
      <span className={`${isActive ? 'text-indigo-600' : 'text-slate-400 group-hover:text-indigo-500'}`}>{icon}</span>
      {isOpen && <span className="text-sm whitespace-nowrap">{label}</span>}
      {!isOpen && (
        <div className="fixed left-20 ml-2 px-2 py-1 bg-slate-800 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-[100] whitespace-nowrap">
          {label}
        </div>
      )}
    </Link>
  );
}

export default App;
