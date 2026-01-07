
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Save, 
  Trash2, 
  Plus, 
  Sparkles, 
  ArrowLeft, 
  CheckCircle2, 
  HelpCircle,
  Loader2
} from 'lucide-react';
import { AppState, Question, QuestionType } from '../types';
import { generateQuestionFromText } from '../services/geminiService';

interface QuestionFormProps {
  state: AppState;
  addQuestion: (q: Question) => void;
  isEditing?: boolean;
}

const QuestionForm: React.FC<QuestionFormProps> = ({ state, addQuestion, isEditing }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loadingAI, setLoadingAI] = useState(false);
  
  const [formData, setFormData] = useState<Omit<Question, 'id' | 'createdAt'>>({
    concurso: '',
    materia: '',
    enunciado: '',
    type: QuestionType.MULTIPLE_CHOICE,
    options: ['', '', '', ''],
    correctIndex: 0,
    comentario: ''
  });

  useEffect(() => {
    if (isEditing && id) {
      const q = state.questions.find(item => item.id === id);
      if (q) {
        setFormData({
          concurso: q.concurso,
          materia: q.materia,
          enunciado: q.enunciado,
          type: q.type,
          options: [...q.options],
          correctIndex: q.correctIndex,
          comentario: q.comentario || ''
        });
      }
    }
  }, [id, isEditing, state.questions]);

  const handleSave = () => {
    if (!formData.concurso || !formData.materia || !formData.enunciado) {
      return alert("Preencha Concurso, Matéria e Enunciado.");
    }

    const question: Question = {
      ...formData,
      id: isEditing && id ? id : Date.now().toString(),
      createdAt: isEditing && id ? state.questions.find(q => q.id === id)?.createdAt || new Date().toISOString() : new Date().toISOString()
    };

    addQuestion(question);
    alert(isEditing ? 'Questão atualizada!' : 'Questão salva!');
    navigate('/banco');
  };

  const handleAI = async () => {
    const text = prompt("Cole um parágrafo de texto para gerar uma questão automaticamente:");
    if (!text) return;
    
    setLoadingAI(true);
    try {
      const result = await generateQuestionFromText(text);
      setFormData({
        concurso: result.concurso || 'IA Generative',
        materia: result.materia || 'Diversos',
        enunciado: result.enunciado || '',
        type: result.type === 'tf' ? QuestionType.TRUE_FALSE : QuestionType.MULTIPLE_CHOICE,
        options: result.options || (result.type === 'tf' ? ['Certo', 'Errado'] : []),
        correctIndex: result.correctIndex || 0,
        comentario: result.comentario || ''
      });
      alert("Questão gerada com sucesso pela IA!");
    } catch (err) {
      alert("Erro ao gerar questão. Verifique sua chave de API.");
    } finally {
      setLoadingAI(false);
    }
  };

  const updateOption = (idx: number, val: string) => {
    const next = [...formData.options];
    next[idx] = val;
    setFormData({ ...formData, options: next });
  };

  const addOptionField = () => {
    setFormData({ ...formData, options: [...formData.options, ''] });
  };

  const removeOptionField = (idx: number) => {
    setFormData({ 
      ...formData, 
      options: formData.options.filter((_, i) => i !== idx),
      correctIndex: formData.correctIndex >= idx ? Math.max(0, formData.correctIndex - 1) : formData.correctIndex
    });
  };

  return (
    <div className="p-6 md:p-10 max-w-4xl mx-auto space-y-8">
      <header className="flex justify-between items-center">
        <button onClick={() => navigate(-1)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-slate-100 rounded-xl transition-all">
          <ArrowLeft />
        </button>
        <h1 className="text-2xl font-bold text-slate-900">{isEditing ? 'Editar Questão' : 'Nova Questão'}</h1>
        <button 
          onClick={handleAI}
          disabled={loadingAI}
          className="flex items-center gap-2 text-indigo-600 bg-indigo-50 px-4 py-2 rounded-xl font-bold hover:bg-indigo-100 transition-all disabled:opacity-50"
        >
          {loadingAI ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
          IA Gerar
        </button>
      </header>

      <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Banca / Concurso</label>
            <input 
              list="concursos"
              type="text" 
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
              placeholder="Ex: FCC, FGV, CEBRASPE..."
              value={formData.concurso}
              onChange={(e) => setFormData({...formData, concurso: e.target.value})}
            />
            <datalist id="concursos">
              {state.categories.contests.map(c => <option key={c} value={c} />)}
            </datalist>
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Matéria / Disciplina</label>
            <input 
              list="materias"
              type="text" 
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
              placeholder="Ex: Direito Administrativo..."
              value={formData.materia}
              onChange={(e) => setFormData({...formData, materia: e.target.value})}
            />
            <datalist id="materias">
              {state.categories.subjects.map(s => <option key={s} value={s} />)}
            </datalist>
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-700 mb-2">Tipo de Questão</label>
          <div className="flex gap-4">
            <button 
              onClick={() => setFormData({...formData, type: QuestionType.MULTIPLE_CHOICE, options: ['', '', '', '']})}
              className={`flex-1 py-3 px-4 rounded-xl border-2 font-bold transition-all ${
                formData.type === QuestionType.MULTIPLE_CHOICE ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-slate-100 bg-slate-50 text-slate-400'
              }`}
            >
              Múltipla Escolha
            </button>
            <button 
              onClick={() => setFormData({...formData, type: QuestionType.TRUE_FALSE, options: ['Certo', 'Errado'], correctIndex: 0})}
              className={`flex-1 py-3 px-4 rounded-xl border-2 font-bold transition-all ${
                formData.type === QuestionType.TRUE_FALSE ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-slate-100 bg-slate-50 text-slate-400'
              }`}
            >
              Certo / Errado
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-700 mb-2">Enunciado</label>
          <textarea 
            rows={6}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all font-reading"
            placeholder="Digite o enunciado completo aqui..."
            value={formData.enunciado}
            onChange={(e) => setFormData({...formData, enunciado: e.target.value})}
          />
        </div>

        <div className="space-y-4">
          <label className="block text-sm font-bold text-slate-700">Alternativas e Gabarito</label>
          {formData.options.map((opt, idx) => (
            <div key={idx} className="flex gap-3 items-center">
               <button 
                 onClick={() => setFormData({...formData, correctIndex: idx})}
                 className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center border-2 transition-all ${
                   formData.correctIndex === idx ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-slate-50 border-slate-200 text-slate-300'
                 }`}
               >
                 {formData.type === QuestionType.MULTIPLE_CHOICE ? String.fromCharCode(65 + idx) : (idx === 0 ? 'C' : 'E')}
               </button>
               <input 
                 disabled={formData.type === QuestionType.TRUE_FALSE}
                 type="text"
                 className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
                 placeholder={`Texto da alternativa ${idx + 1}...`}
                 value={opt}
                 onChange={(e) => updateOption(idx, e.target.value)}
               />
               {formData.type === QuestionType.MULTIPLE_CHOICE && formData.options.length > 2 && (
                 <button onClick={() => removeOptionField(idx)} className="p-2 text-slate-300 hover:text-red-500">
                    <Trash2 className="w-4 h-4" />
                 </button>
               )}
            </div>
          ))}
          {formData.type === QuestionType.MULTIPLE_CHOICE && (
            <button onClick={addOptionField} className="flex items-center gap-1.5 text-indigo-600 font-bold text-sm px-4 py-2 hover:bg-indigo-50 rounded-lg transition-all">
              <Plus className="w-4 h-4" /> Adicionar Alternativa
            </button>
          )}
        </div>

        <div className="pt-4 border-t border-slate-100">
           <label className="block text-sm font-bold text-slate-700 mb-2">Comentário / Resolução (Opcional)</label>
           <textarea 
            rows={3}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all text-sm"
            placeholder="Explique a resolução aqui..."
            value={formData.comentario}
            onChange={(e) => setFormData({...formData, comentario: e.target.value})}
          />
        </div>

        <div className="flex justify-end gap-3 pt-4">
           <button 
             onClick={() => navigate('/banco')}
             className="px-6 py-3 rounded-xl font-bold text-slate-500 hover:bg-slate-100 transition-all"
           >
             Cancelar
           </button>
           <button 
             onClick={handleSave}
             className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center gap-2"
           >
             <Save className="w-5 h-5" /> {isEditing ? 'Atualizar' : 'Salvar Questão'}
           </button>
        </div>
      </div>
    </div>
  );
};

export default QuestionForm;
