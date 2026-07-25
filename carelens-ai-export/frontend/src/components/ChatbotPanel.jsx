import React, { useState, useRef, useEffect } from 'react';

export default function ChatbotPanel({ currentReport }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const toggleChat = () => setIsOpen(!isOpen);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!inputValue.trim() || !currentReport) return;

    const userMsg = { role: 'user', content: inputValue };
    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    try {
      // In DoctorDashboard, we can query on behalf of the patient using their name
      const res = await fetch('/api/chatbot/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          patient_name: currentReport.patient_name,
          message: userMsg.content,
          history: messages
        })
      });

      if (!res.ok) throw new Error('Chat API failed');
      const data = await res.json();
      
      setMessages((prev) => [...prev, { role: 'assistant', content: data.reply, model: data.model_used }]);
    } catch (err) {
      setMessages((prev) => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error communicating with the server.' }]);
    } finally {
      setIsTyping(false);
    }
  };

  if (!currentReport) return null;

  return (
    <div style={{
      position: 'fixed',
      bottom: '20px',
      right: '20px',
      zIndex: 1000,
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      {!isOpen && (
        <button 
          onClick={toggleChat}
          style={{
            backgroundColor: '#0ea5e9',
            color: 'white',
            border: 'none',
            borderRadius: '50%',
            width: '60px',
            height: '60px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '24px'
          }}
        >
          💬
        </button>
      )}

      {isOpen && (
        <div style={{
          width: '350px',
          height: '500px',
          backgroundColor: 'white',
          borderRadius: '12px',
          boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}>
          {/* Header */}
          <div style={{
            backgroundColor: '#0f172a',
            color: 'white',
            padding: '16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '16px' }}>Clinical Copilot</h3>
              <span style={{ fontSize: '12px', color: '#94a3b8' }}>Context: {currentReport.patient_name}</span>
            </div>
            <button 
              onClick={toggleChat}
              style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '18px' }}
            >
              ✕
            </button>
          </div>

          {/* Messages */}
          <div style={{
            flex: 1,
            padding: '16px',
            overflowY: 'auto',
            backgroundColor: '#f8fafc',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}>
            {messages.length === 0 && (
              <div style={{ textAlign: 'center', color: '#64748b', fontSize: '14px', marginTop: '20px' }}>
                Ask a question about {currentReport.patient_name}'s current report.
              </div>
            )}
            
            {messages.map((m, i) => (
              <div key={i} style={{
                alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                backgroundColor: m.role === 'user' ? '#0ea5e9' : 'white',
                color: m.role === 'user' ? 'white' : '#1e293b',
                padding: '10px 14px',
                borderRadius: '12px',
                maxWidth: '85%',
                boxShadow: m.role === 'user' ? 'none' : '0 1px 3px rgba(0,0,0,0.1)',
                fontSize: '14px',
                lineHeight: '1.4'
              }}>
                {m.content}
                {m.model && <div style={{ fontSize: '10px', color: '#94a3b8', marginTop: '4px' }}>Model: {m.model}</div>}
              </div>
            ))}
            
            {isTyping && (
              <div style={{ alignSelf: 'flex-start', color: '#64748b', fontSize: '12px' }}>
                Copilot is thinking...
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form onSubmit={sendMessage} style={{
            padding: '12px',
            backgroundColor: 'white',
            borderTop: '1px solid #e2e8f0',
            display: 'flex',
            gap: '8px'
          }}>
            <input
              value={inputValue}
              onChange={e => setInputValue(e.target.value)}
              placeholder="Ask about risks, medications..."
              style={{
                flex: 1,
                padding: '8px 12px',
                border: '1px solid #cbd5e1',
                borderRadius: '20px',
                outline: 'none',
                fontSize: '14px'
              }}
            />
            <button 
              type="submit"
              disabled={isTyping}
              style={{
                backgroundColor: '#0ea5e9',
                color: 'white',
                border: 'none',
                borderRadius: '20px',
                padding: '0 16px',
                cursor: 'pointer',
                fontWeight: '500'
              }}
            >
              Send
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
