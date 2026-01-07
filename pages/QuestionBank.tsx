
import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { 
  Search, 
  Filter, 
  Trash2, 
  Edit3, 
  CheckCircle2, 
  XCircle, 
  PlusCircle, 
  Download,
  BookMarked
} from 'lucide-react';
import { AppState, QuestionType } from '../types';

interface QuestionBankProps {
  state: AppState;
  deleteQuestion: (id: string) => void;
  addNotebook: (nb: any) => void;
}

const QuestionBank: React.FC<QuestionBankProps> = ({ state, deleteQuestion, addNotebook }) => {
  const [filterConcurso, setFilterConcurso] = useState('');
  const [filterMateria, setFilterMateria] = useState('');
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showNotebookModal, setShowNotebookModal] = useState(false);
  const [notebookTitle, setNotebookTitle] = useState('');

  const filteredQuestions = useMemo(() => {
    return state.questions.filter(q => {
      const matchC = !filterConcurso || q.concurso === filterConcurso;
      const matchM = !filterMateria || q.materia === filterMateria;
      const matchS = !search || 
        q.enunciado.toLowerCase().includes(search.toLowerCase()) || 
        q.concurso.toLowerCase().includes(search.toLowerCase());
      return matchC && matchM && matchS;
    });
  }, [state.questions, filterConcurso, filterMateria, search]);

  const toggleSelect = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const handleCreateNotebook = () => {
    if (!notebookTitle) return alert("Digite um título");
    const nb = {
      id: Date.now().toString(),
      title: notebookTitle,
      questionIds: Array.from(selectedIds),
      createdAt: new Date().toISOString()
    };
    addNotebook(nb);
    setSelectedIds(new Set());
    setShowNotebookModal(false);
    setNotebookTitle('');
    alert('Caderno criado com sucesso!');
  };

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-8">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Banco de Questões</h1>
          <p className="text-slate-500 mt-1">Gerencie seu acervo de questões salvas.</p>
        </div>
        <div className="flex gap-2">
           <button 
             disabled={selectedIds.size === 0}
             onClick={() => setShowNotebookModal(true)}
             className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all disabled:opacity-50 disabled:shadow-none"
           >
             <BookMarked className="w-5 h-5" /> Criar Caderno ({selectedIds.size})
           </button>
        </div>
      </header>

      {/* Filters */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase mb-2 tracking-wider">Concurso</label>
          <select 
            value={filterConcurso}
            onChange={(e) => setFilterConcurso(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
          >
            <option value="">Todos Concursos</option>
            {state.categories.contests.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase mb-2 tracking-wider">Matéria</label>
          <select 
            value={filterMateria}
            onChange={(e) => setFilterMateria(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
          >
            <option value="">Todas Matérias</option>
            {state.categories.subjects.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase mb-2 tracking-wider">Buscar no Texto</label>
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input 
              type="text"
              placeholder="Ex: 'Constituição Federal'..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
            />
          </div>
        </div>
      </div>

      {/* Questions List */}
      <div className="space-y-4">
        {filteredQuestions.length === 0 ? (
          <div className="py-20 text-center text-slate-400 italic">
            Nenhuma questão encontrada com esses filtros.
          </div>
        ) : (
          filteredQuestions.map(q => (
            <div 
              key={q.id} 
              className={`bg-white rounded-2xl p-5 border transition-all flex gap-4 ${
                selectedIds.has(q.id) ? 'border-indigo-400 bg-indigo-50/20' : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="pt-1">
                <input 
                  type="checkbox" 
                  checked={selectedIds.has(q.id)}
                  onChange={() => toggleSelect(q.id)}
                  className="w-5 h-5 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                />
              </div>
              <div className="flex-1">
                <div className="flex flex-wrap gap-2 mb-3">
                   <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md">{q.concurso}</span>
                   <span className="text-[10px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-md">{q.materia}</span>
                   {q.type === QuestionType.TRUE_FALSE ? (
                     <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-600 px-2 py-0.5 rounded-md">Certo/Errado</span>
                   ) : (
                     <span className="text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-600 px-2 py-0.5 rounded-md">Múltipla Escolha</span>
                   )}
                </div>
                {/* Fix: changed non-existent property 'enunciated' to 'enunciado' */}
                <div 
                  className="text-slate-800 line-clamp-3 mb-4 text-sm font-reading leading-relaxed" 
                  dangerouslySetInnerHTML={{ __html: q.enunciado }}
                />
                <div className="flex justify-between items-center text-xs text-slate-400 border-t border-slate-50 pt-3">
                   <span>ID: {q.id.slice(-6).toUpperCase()} • {new Date(q.createdAt).toLocaleDateString()}</span>
                   <div className="flex items-center gap-3">
                      <Link to={`/editar/${q.id}`} className="p-1.5 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all">
                        <Edit3 className="w-4 h-4" />
                      </Link>
                      <button 
                        onClick={() => {if(confirm('Apagar questão?')) deleteQuestion(q.id)}}
                        className="p-1.5 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                   </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal for Notebook Title */}
      {showNotebookModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-8 shadow-2xl animate-in zoom-in duration-200">
             <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center mb-6">
                <BookMarked className="w-8 h-8 text-indigo-600" />
             </div>
             <h3 className="text-2xl font-bold text-slate-900 mb-2">Novo Caderno</h3>
             <p className="text-slate-500 mb-6 text-sm">Dê um nome para este grupo de {selectedIds.size} questões selecionadas.</p>
             
             <input 
               autoFocus
               type="text"
               placeholder="Ex: Revisão Direito Penal - 2024"
               className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all mb-6"
               value={notebookTitle}
               onChange={(e) => setNotebookTitle(e.target.value)}
               onKeyDown={(e) => e.key === 'Enter' && handleCreateNotebook()}
             />
             
             <div className="flex gap-3">
               <button 
                 onClick={() => setShowNotebookModal(false)}
                 className="flex-1 bg-slate-100 text-slate-600 py-3 rounded-xl font-bold hover:bg-slate-200 transition-all"
               >
                 Cancelar
               </button>
               <button 
                 onClick={handleCreateNotebook}
                 className="flex-1 bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all"
               >
                 Salvar
               </button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuestionBank;
