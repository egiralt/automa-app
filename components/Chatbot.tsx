
import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import MarkdownRenderer from './MarkdownRenderer';

interface ChatbotProps {
    isOpen: boolean;
    onClose: () => void;
    messages: ChatMessage[];
    onSendMessage: (message: string) => void;
    onNewConversation: () => void;
}

const Chatbot: React.FC<ChatbotProps> = ({ isOpen, onClose, messages, onSendMessage, onNewConversation }) => {
    const [input, setInput] = useState('');
    const [isExpanded, setIsExpanded] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(scrollToBottom, [messages, isExpanded]); // Scroll when messages change or view mode changes

    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        if (input.trim()) {
            onSendMessage(input.trim());
            setInput('');
        }
    };

    // Common Content for both views
    const renderChatContent = () => (
        <>
            {/* Header */}
            <div className="flex-shrink-0 flex items-center justify-between p-3 border-b border-slate-700/50 bg-slate-800/50">
                <h2 className="text-lg font-bold text-white">Agente Automa</h2>
                <div className="flex items-center space-x-1">
                    <button 
                        onClick={onNewConversation} 
                        className="p-2 rounded-md hover:bg-slate-700 text-slate-300"
                        aria-label="Iniciar nueva conversación"
                        title="Nueva conversación"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </button>
                    
                    {/* Expand/Collapse Button */}
                    <button 
                        onClick={() => setIsExpanded(!isExpanded)} 
                        className="p-2 rounded-md hover:bg-slate-700 text-slate-300"
                        aria-label={isExpanded ? "Contraer ventana" : "Expandir ventana"}
                        title={isExpanded ? "Restaurar tamaño" : "Abrir en ventana grande"}
                    >
                        {isExpanded ? (
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 9L4 4m0 0l5 0m-5 0l0 5M15 15l5 5m0 0l-5 0m5 0l0-5" />
                            </svg>
                        ) : (
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                            </svg>
                        )}
                    </button>

                    <button onClick={onClose} className="p-2 rounded-md hover:bg-slate-700 text-slate-300" aria-label="Cerrar chat">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-grow p-4 overflow-y-auto space-y-4 custom-scrollbar">
                {messages.map((msg) => (
                    <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[85%] md:max-w-[75%] rounded-2xl px-4 py-3 shadow-sm ${msg.sender === 'user' ? 'bg-brand-primary text-white rounded-tr-none' : 'bg-slate-800 text-slate-200 rounded-tl-none border border-slate-700'}`}>
                            {msg.isTyping ? (
                                <div className="flex items-center space-x-1 h-6">
                                    <span className="h-2 w-2 bg-slate-400 rounded-full animate-pulse [animation-delay:-0.3s]"></span>
                                    <span className="h-2 w-2 bg-slate-400 rounded-full animate-pulse [animation-delay:-0.15s]"></span>
                                    <span className="h-2 w-2 bg-slate-400 rounded-full animate-pulse"></span>
                                </div>
                            ) : (
                                <MarkdownRenderer content={msg.text} />
                            )}
                        </div>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="flex-shrink-0 p-3 border-t border-slate-700/50 bg-slate-800/50">
                <form onSubmit={handleSend} className="flex items-center space-x-2 bg-slate-700/50 p-1.5 rounded-xl border border-slate-600 focus-within:ring-2 focus-within:ring-brand-primary transition-all duration-200">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Escribe tu mensaje..."
                        className="flex-grow bg-transparent text-white placeholder-slate-400 focus:outline-none px-3 py-2"
                        autoFocus
                    />
                    <button type="submit" className="bg-brand-primary hover:bg-indigo-500 text-white rounded-lg p-2 disabled:bg-slate-600 transition-colors" disabled={!input.trim()}>
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" /></svg>
                    </button>
                </form>
            </div>
        </>
    );

    // Expanded View (Modal)
    if (isExpanded && isOpen) {
        return (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in-up" style={{ animationDuration: '0.2s' }}>
                <div className="bg-slate-900 w-full max-w-5xl h-[85vh] rounded-xl border border-slate-700 shadow-2xl flex flex-col overflow-hidden">
                    {renderChatContent()}
                </div>
            </div>
        );
    }

    // Sidebar View (Default)
    return (
        <div className={`fixed top-0 right-0 h-full w-full max-w-md bg-slate-900/95 backdrop-blur-sm border-l border-slate-700/50 shadow-2xl flex flex-col transition-transform duration-300 ease-in-out z-[60] ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
            {renderChatContent()}
        </div>
    );
};

export default Chatbot;
