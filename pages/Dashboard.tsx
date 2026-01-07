
import React from 'react';
import { Link } from 'react-router-dom';
import { Book, Trash2, FileText, LayoutGrid, ArrowRight, Plus } from 'lucide-react';
import { AppState } from '../types';

interface DashboardProps {
  state: AppState;
  deleteNotebook: (id: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ state, deleteNotebook }) => {
  return (
    <div className="p-8 md:p-12 max-w-6xl mx-auto space-y-12">
      <header className="space-y-2">
        <h1 className="text-4xl font-black text-slate-900 tracking-tight">Painel de Estudos</h1>
        <p className="text-slate-500 font-medium">Continue de onde você parou e organize suas revisões.</p>
      </header>

      {/* Estatísticas */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <StatCard label="Questões Salvas" value={state.questions.length} icon={<FileText className="text-blue-600" />} color="bg-blue-50" />
        <StatCard label="Seus Cadernos" value={state.notebooks.length} icon={<Book className="text-indigo-600" />} color="bg-indigo-50" />
        <StatCard label="Matérias" value={state.categories.subjects.length} icon={<LayoutGrid className="text-emerald-600" />} color="bg-emerald-50" />
      </div>

      <div className="flex justify-between items-end border-b border-slate-200 pb-4">
        <h2 className="text-2xl font-bold text-slate-800">Meus Cadernos Digitais</h2>
        <Link to="/banco" className="text-sm font-bold text-indigo-600 hover:underline flex items-center gap-1">
          Criar novo caderno <ArrowRight size={14} />
        </Link>
      </div>

      {state.notebooks.length === 0 ? (
        <div className="bg-white rounded-3xl p-16 text-center border border-slate-100 shadow-sm">
          <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <Book className="w-10 h-10 text-slate-300" />
          </div>
          <h3 className="text-xl font-bold text-slate-700">Nada por aqui ainda</h3>
          <p className="text-slate-400 mt-2 max-w-xs mx-auto">Vá ao banco de questões e agrupe seus estudos em cadernos temáticos.</p>
          <Link to="/nova" className="inline-flex items-center gap-2 mt-8 bg-indigo-600 text-white px-8 py-3 rounded-2xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all">
            <Plus size={20} /> Criar minha primeira questão
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {state.notebooks.map(nb => (
            <div key={nb.id} className="group bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-indigo-500/5 transition-all relative">
              <div className="flex justify-between items-start mb-6">
                <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600">
                  <Book size={24} />
                </div>
                <button 
                  onClick={() => {if(confirm('Deseja excluir este caderno?')) deleteNotebook(nb.id)}} 
                  className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                >
                  <Trash2 size={18} />
                </button>
              </div>
              
              <h3 className="text-xl font-extrabold text-slate-800 line-clamp-1 mb-2 group-hover:text-indigo-600 transition-colors">{nb.title}</h3>
              <p className="text-sm font-medium text-slate-400 mb-6">{nb.questionIds.length} questões selecionadas</p>
              
              <Link 
                to={`/caderno/${nb.id}`} 
                className="w-full flex items-center justify-center gap-2 bg-slate-50 group-hover:bg-indigo-600 text-slate-600 group-hover:text-white py-3 rounded-2xl font-bold transition-all"
              >
                Abrir Caderno <ArrowRight size={16} />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const StatCard: React.FC<{ label: string, value: number, icon: React.ReactNode, color: string }> = ({ label, value, icon, color }) => (
  <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-6">
    <div className={`w-14 h-14 ${color} rounded-2xl flex items-center justify-center flex-shrink-0`}>
      {icon}
    </div>
    <div>
      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{label}</p>
      <p className="text-3xl font-black text-slate-900 mt-1">{value}</p>
    </div>
  </div>
);

export default Dashboard;
