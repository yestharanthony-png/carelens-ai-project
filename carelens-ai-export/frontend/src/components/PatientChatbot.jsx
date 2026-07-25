import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { Send, Bot, User, Activity } from 'lucide-react';

export default function PatientChatbot({ patientName }) {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hello! I am your AI Health Assistant. I have access to your latest reports and Health Twin history. How can I help you understand your results today?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const res = await axios.post('/api/chatbot', {
        patient_name: patientName,
        message: userMsg.content,
        history: messages
      });

      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: res.data.reply,
        model_used: res.data.model_used
      }]);
    } catch (err) {
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: "I'm having trouble connecting to my servers right now. Please try again later.",
        error: true
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-80 border-l border-slate-800 bg-slate-900/80 flex flex-col h-screen fixed right-0 top-0 shadow-2xl">
      <div className="p-4 border-b border-slate-800 flex items-center gap-3 bg-slate-950">
        <div className="w-8 h-8 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center border border-cyan-500/30">
          <Bot className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-bold text-sm text-slate-100">CareLens Assistant</h3>
          <p className="text-[10px] text-emerald-400 flex items-center gap-1">
            <Activity className="w-3 h-3" /> Secure & Context-Aware
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
            <div className={`max-w-[90%] p-3 rounded-2xl text-sm ${
              msg.role === 'user' 
                ? 'bg-emerald-600 text-white rounded-br-none'
                : msg.error 
                  ? 'bg-rose-950 border border-rose-500/30 text-rose-200 rounded-bl-none' 
                  : 'bg-slate-800 border border-slate-700 text-slate-200 rounded-bl-none'
            }`}>
              {msg.content}
            </div>
            {msg.model_used && (
              <span className="text-[9px] text-slate-500 mt-1 uppercase">via {msg.model_used}</span>
            )}
          </div>
        ))}
        {isLoading && (
          <div className="flex items-start">
            <div className="bg-slate-800 border border-slate-700 p-3 rounded-2xl rounded-bl-none text-sm text-slate-400 flex gap-1 items-center">
              <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce"></span>
              <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></span>
              <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-slate-800 bg-slate-950">
        <form onSubmit={handleSend} className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about your results..."
            className="w-full bg-slate-900 border border-slate-700 rounded-full pl-4 pr-10 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500 transition-colors"
            disabled={isLoading}
          />
          <button 
            type="submit" 
            disabled={isLoading || !input.trim()}
            className="absolute right-2 top-2 p-1 bg-cyan-500 hover:bg-cyan-400 text-slate-900 rounded-full transition-colors disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
