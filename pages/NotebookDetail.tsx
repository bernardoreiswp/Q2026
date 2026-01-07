
import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Printer, ChevronLeft, ChevronRight, Lightbulb, Check, X } from 'lucide-react';
import { AppState, QuestionType } from '../types';

const NotebookDetail: React.FC<{ state: AppState }> = ({ state }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);

  const notebook = state.notebooks.find(nb => nb.id === id);
  if (!notebook) return <div className="p-20 text-center font-bold text-slate-400">Caderno não encontrado.</div>;

  const questions = state.questions.filter(q => notebook.questionIds.includes(q.id));
  const q = questions[currentIndex];

  const handleAnswer = (idx: number) => {
    if (userAnswer !== null) return;
    setUserAnswer(idx);
    setShowExplanation(true);
  };

  const next = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setUserAnswer(null);
      setShowExplanation(false);
    }
  };

  const prev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
      setUserAnswer(null);
      setShowExplanation(false);
    }
  };

  return (
    <div className="min-h-full">
      {/* Header Fixo */}
      <div className="no-print h-20 bg-white border-b border-slate-200 sticky top-0 z-40 flex items-center justify-between px-8">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-slate-100 rounded-xl transition-all text-slate-400">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h2 className="font-extrabold text-slate-800 truncate max-w-[250px]">{notebook.title}</h2>
            <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-tighter">Questão {currentIndex + 1} de {questions.length}</p>
          </div>
        </div>
        <button onClick={() => window.print()} className="flex items-center gap-2 bg-slate-900 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-slate-800 shadow-md transition-all text-sm">
          <Printer size={18} /> Imprimir PDF
        </button>
      </div>

      <div className="no-print p-6 md:p-12 max-w-4xl mx-auto pb-32">
        {!q ? (
          <div className="bg-white rounded-3xl p-16 text-center border border-slate-100 shadow-sm">
            <p className="text-slate-400 font-bold">Nenhuma questão vinculada a este caderno.</p>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="bg-white border border-slate-200 rounded-[2.5rem] p-10 shadow-sm relative overflow-hidden">
              <div className="flex items-center gap-2 mb-8">
                 <span className="bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">{q.concurso}</span>
                 <span className="bg-slate-100 text-slate-500 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">{q.materia}</span>
              </div>
              
              <div 
                className="text-xl text-slate-800 font-reading leading-relaxed mb-12"
                dangerouslySetInnerHTML={{ __html: q.enunciado }}
              />

              <div className="space-y-4">
                {q.options.map((opt, idx) => {
                  const isCorrect = idx === q.correctIndex;
                  const isSelected = idx === userAnswer;
                  
                  let style = "border-slate-100 bg-slate-50 hover:border-slate-300";
                  if (userAnswer !== null) {
                    if (isCorrect) style = "border-emerald-500 bg-emerald-50 ring-2 ring-emerald-500 text-emerald-900 shadow-sm";
                    else if (isSelected) style = "border-red-400 bg-red-50 ring-2 ring-red-400 text-red-900 shadow-sm";
                    else style = "border-slate-50 bg-slate-50 opacity-40 grayscale";
                  }

                  return (
                    <button 
                      key={idx}
                      disabled={userAnswer !== null}
                      onClick={() => handleAnswer(idx)}
                      className={`w-full text-left p-6 rounded-2xl border-2 transition-all flex items-start gap-4 ${style}`}
                    >
                      <span className={`w-8 h-8 rounded-xl flex-shrink-0 flex items-center justify-center font-black text-xs border-2 transition-all ${
                        userAnswer !== null && isCorrect ? 'bg-emerald-500 border-emerald-500 text-white' : 
                        (isSelected ? 'bg-red-500 border-red-500 text-white' : 'bg-white border-slate-200 text-slate-400')
                      }`}>
                        {q.type === QuestionType.MULTIPLE_CHOICE ? String.fromCharCode(65 + idx) : (idx === 0 ? 'C' : 'E')}
                      </span>
                      <span className="text-base font-semibold pt-1">{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {showExplanation && (
              <div className="bg-white border-2 border-indigo-100 rounded-[2.5rem] p-10 shadow-xl shadow-indigo-500/5 animate-fade-in">
                <div className="flex items-center gap-3 mb-6 text-indigo-600">
                  <Lightbulb size={24} />
                  <h3 className="font-black uppercase tracking-widest text-sm">Gabarito Comentado</h3>
                </div>
                <div 
                  className="text-slate-600 font-reading leading-relaxed prose prose-indigo"
                  dangerouslySetInnerHTML={{ __html: q.comentario || 'Nenhum comentário disponível.' }}
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Navegação Inferior */}
      <div className="no-print fixed bottom-0 left-0 right-0 h-24 bg-white/80 backdrop-blur-md border-t border-slate-100 px-8 flex items-center justify-center">
         <div className="max-w-4xl w-full flex justify-between gap-4">
            <button 
              disabled={currentIndex === 0}
              onClick={prev}
              className="flex items-center gap-2 px-8 py-4 rounded-2xl font-bold text-slate-500 hover:bg-slate-100 disabled:opacity-0 transition-all"
            >
              <ChevronLeft size={20} /> Anterior
            </button>
            <button 
              disabled={currentIndex === questions.length - 1}
              onClick={next}
              className="flex items-center gap-2 px-10 py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-xl shadow-indigo-200 hover:bg-indigo-700 disabled:opacity-0 transition-all"
            >
              Próxima <ChevronRight size={20} />
            </button>
         </div>
      </div>

      {/* Visualização de Impressão */}
      <div className="hidden print-only p-12 bg-white text-black font-serif">
         <div className="text-center mb-12 border-b-4 border-black pb-8">
            <h1 className="text-3xl font-black uppercase tracking-tighter">{notebook.title}</h1>
            <p className="mt-2 text-sm italic font-sans text-gray-600 tracking-widest">QuestõesPro • Caderno Digital de Revisão</p>
         </div>
         <div className="space-y-16">
            {questions.map((item, i) => (
              <div key={item.id} className="page-break-inside-avoid">
                <div className="flex justify-between items-end mb-4 border-b border-gray-100 pb-2">
                   <span className="font-sans font-bold text-xs">QUESTÃO {i + 1}</span>
                   <span className="font-sans text-[10px] uppercase font-bold">{item.concurso} • {item.materia}</span>
                </div>
                <div className="mb-6 text-lg text-justify leading-relaxed" dangerouslySetInnerHTML={{ __html: item.enunciado }} />
                <div className="space-y-3">
                  {item.options.map((o, idx) => (
                    <div key={idx} className="flex gap-4 items-start pl-4">
                       <span className="font-bold font-sans">{String.fromCharCode(65 + idx)})</span>
                       <span className="text-base">{o}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-8 pt-4 border-t border-dashed border-gray-200 text-xs italic font-sans">
                  Gabarito: {item.type === QuestionType.MULTIPLE_CHOICE ? String.fromCharCode(65 + item.correctIndex) : (item.correctIndex === 0 ? 'Certo' : 'Errado')}
                </div>
              </div>
            ))}
         </div>
      </div>
    </div>
  );
};

export default NotebookDetail;
