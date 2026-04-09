
import React, { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { X, Terminal, Copy } from 'lucide-react';

interface TypewriterTerminalProps {
  text: string;
  onClose: () => void;
  accentColor: string;
}

const TypewriterTerminal: React.FC<TypewriterTerminalProps> = ({ text, onClose, accentColor }) => {
  const [displayedText, setDisplayedText] = useState('');
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (index < text.length) {
      const timeout = setTimeout(() => {
        setDisplayedText((prev) => prev + text[index]);
        setIndex((prev) => prev + 1);
      }, 15); // Speed of typing
      return () => clearTimeout(timeout);
    }
  }, [index, text]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-3xl bg-[#0a0a0a] border border-white/10 rounded-sm shadow-2xl overflow-hidden flex flex-col" style={{ boxShadow: `0 0 30px -5px ${accentColor}33` }}>
        
        {/* Terminal Header */}
        <div className="bg-white/5 px-4 py-2 flex justify-between items-center border-b border-white/10">
          <div className="flex items-center gap-3">
            <Terminal size={14} style={{ color: accentColor }} />
            <span className="text-xs font-mono uppercase tracking-widest text-slate-400">AI Strategy Core // Analysis</span>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
            <X size={16} />
          </button>
        </div>

        {/* Content */}
        <div className="p-8 font-mono text-sm md:text-base text-slate-300 leading-relaxed max-h-[70vh] overflow-y-auto custom-scrollbar">
            <div className="prose prose-invert prose-p:my-2 prose-headings:text-white prose-headings:font-display prose-headings:uppercase prose-headings:text-sm prose-strong:text-white">
                <ReactMarkdown>{displayedText}</ReactMarkdown>
            </div>
            <span className="inline-block w-2 h-4 bg-white ml-1 animate-pulse align-middle"></span>
        </div>
        
        {/* Footer Actions */}
        <div className="px-4 py-3 border-t border-white/10 flex justify-end bg-black/20">
             <button onClick={() => { navigator.clipboard.writeText(text); }} className="flex items-center gap-2 text-xs text-slate-500 hover:text-white transition-colors uppercase tracking-wider">
                <Copy size={12} /> Copy to Clipboard
             </button>
        </div>
      </div>
    </div>
  );
};

export default TypewriterTerminal;
