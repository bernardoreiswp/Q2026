
import React from 'react';
import { 
  Database, 
  Download, 
  Upload, 
  Trash2, 
  AlertTriangle,
  Info
} from 'lucide-react';
import { AppState } from '../types';

interface ConfigPageProps {
  state: AppState;
  setState: (state: AppState) => void;
}

const ConfigPage: React.FC<ConfigPageProps> = ({ state, setState }) => {
  const downloadBackup = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state));
    const a = document.createElement('a');
    a.href = dataStr;
    a.download = `backup_questoes_pro_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  };

  const handleRestore = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string);
        if (confirm("Isso substituirá todos os seus dados atuais. Deseja continuar?")) {
          setState(data);
          alert("Backup restaurado com sucesso!");
        }
      } catch (err) {
        alert("Arquivo de backup inválido.");
      }
    };
    reader.readAsText(file);
  };

  const resetAll = () => {
    if (confirm("ATENÇÃO: Isso apagará todas as suas questões e cadernos permanentemente. Confirmar exclusão total?")) {
      setState({
        questions: [],
        notebooks: [],
        categories: { contests: [], subjects: [] }
      });
      alert("Todos os dados foram apagados.");
    }
  };

  return (
    <div className="p-6 md:p-10 max-w-4xl mx-auto space-y-8">
      <header>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Configurações</h1>
        <p className="text-slate-500 mt-1">Gerencie seus dados e preferências da plataforma.</p>
      </header>

      <div className="space-y-6">
        {/* Backup & Data */}
        <section className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
          <div className="p-6 border-b border-slate-100 flex items-center gap-3">
             <div className="p-2 bg-indigo-50 rounded-lg">
                <Database className="w-5 h-5 text-indigo-600" />
             </div>
             <h2 className="text-lg font-bold text-slate-800">Gerenciamento de Dados</h2>
          </div>
          <div className="p-8 space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="font-bold text-slate-700">Backup Local</h3>
                <p className="text-sm text-slate-400">Baixe todo o seu progresso em um arquivo JSON.</p>
              </div>
              <button onClick={downloadBackup} className="flex items-center gap-2 bg-slate-100 text-slate-600 px-5 py-2.5 rounded-xl font-bold hover:bg-slate-200 transition-all">
                <Download className="w-4 h-4" /> Baixar Backup
              </button>
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="font-bold text-slate-700">Restaurar Dados</h3>
                <p className="text-sm text-slate-400">Importe questões e cadernos de um arquivo JSON anterior.</p>
              </div>
              <label className="flex items-center gap-2 bg-indigo-50 text-indigo-600 px-5 py-2.5 rounded-xl font-bold hover:bg-indigo-100 transition-all cursor-pointer">
                <Upload className="w-4 h-4" /> Importar Arquivo
                <input type="file" className="hidden" accept=".json" onChange={handleRestore} />
              </label>
            </div>

            <div className="pt-8 border-t border-slate-50">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h3 className="font-bold text-red-600">Apagar Tudo</h3>
                  <p className="text-sm text-slate-400">Limpa permanentemente o banco de dados local do navegador.</p>
                </div>
                <button onClick={resetAll} className="flex items-center gap-2 bg-red-50 text-red-600 px-5 py-2.5 rounded-xl font-bold hover:bg-red-100 transition-all">
                  <Trash2 className="w-4 h-4" /> Limpar Tudo
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Info */}
        <section className="bg-slate-900 rounded-3xl p-8 text-white shadow-xl shadow-slate-200 relative overflow-hidden">
           <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full -mr-32 -mt-32"></div>
           <div className="relative z-10 flex gap-6">
              <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center flex-shrink-0 backdrop-blur-sm">
                 <Info className="w-8 h-8 text-indigo-300" />
              </div>
              <div className="space-y-2">
                 <h2 className="text-xl font-bold">Sobre o QuestõesPro</h2>
                 <p className="text-indigo-100/70 text-sm leading-relaxed max-w-xl">
                    Esta ferramenta foi desenvolvida para oferecer a melhor experiência de estudo offline. Seus dados são salvos apenas localmente no seu navegador. Lembre-se de fazer backups regulares se planeja trocar de dispositivo.
                 </p>
                 <div className="pt-4 flex items-center gap-4 text-xs font-bold uppercase tracking-widest text-indigo-300">
                    <span>Versão 2.5 Pro</span>
                    <span>•</span>
                    <span>IA Ativa</span>
                 </div>
              </div>
           </div>
        </section>
      </div>
    </div>
  );
};

export default ConfigPage;
