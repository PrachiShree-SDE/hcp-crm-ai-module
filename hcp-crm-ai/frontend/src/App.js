

import React, { useState, useRef, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { updateFields } from './store/store';
import axios from 'axios';
import './App.css';
import { Send, Bot, ClipboardList, Calendar, Clock, Users, FileText, CheckCircle, Loader2 } from 'lucide-react';

function App() {
  const dispatch = useDispatch();
  const formData = useSelector((state) => state.interaction);
  const [chatInput, setChatInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'bot', text: 'Hi! I am your AI CRM Assistant. Tell me about your HCP meeting.' }
  ]);

  const chatEndRef = useRef(null);
  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const handleChat = async () => {
    if (!chatInput.trim() || isLoading) return;
    
    const currentInput = chatInput;
    setMessages(prev => [...prev, { role: 'user', text: currentInput }]);
    setChatInput('');
    setIsLoading(true);

    try {
      const response = await axios.post('http://localhost:8000/chat', { message: currentInput });
      const fullText = response.data.response;
      let botMessage = fullText;

      if (fullText.includes('DATA:')) {
        const parts = fullText.split('DATA:');
        botMessage = parts[0].replace('Message:', '').trim();
        const jsonString = parts[1].trim();
        
        try {
          const parsedData = JSON.parse(jsonString);
          // Merge with current state so nothing is wiped out
          dispatch(updateFields({
            ...formData,
            ...parsedData
          }));
        } catch (e) { console.error("JSON Error", e); }
      }
      
      setMessages(prev => [...prev, { role: 'bot', text: botMessage }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'bot', text: "Connection error." }]);
    } finally { setIsLoading(false); }
  };

  return (
    <div className="main-container">
      <div className="panel form-panel">
        <h2 className="panel-title"><ClipboardList color="#2563eb" /> Log HCP Interaction</h2>
        <div className="form-grid">
          <div className="form-group">
            <label>HCP Name</label>
            <input type="text" value={formData.hcpName} readOnly className="read-only-input" placeholder="e.g. Dr. Verma" />
          </div>
          <div className="form-group">
            <label>Interaction Type</label>
            <input type="text" value={formData.interactionType} readOnly className="read-only-input" />
          </div>
          <div className="form-group half">
            <label><Calendar size={14} /> Date</label>
            <input type="text" value={formData.date} readOnly className="read-only-input" />
          </div>
          <div className="form-group half">
            <label><Clock size={14} /> Time</label>
            <input type="text" value={formData.time} readOnly className="read-only-input" placeholder="e.g. 2:00 PM" />
          </div>
          <div className="form-group">
            <label><Users size={14} /> Attendees</label>
            <input type="text" value={formData.attendees} readOnly className="read-only-input" />
          </div>
          <div className="form-group">
            <label>Sentiment</label>
            <div className="sentiment-row">
              {['Positive', 'Neutral', 'Negative'].map(s => (
                <span key={s} className={`s-badge ${formData.sentiment === s ? s.toLowerCase() : ''}`}>{s}</span>
              ))}
            </div>
          </div>
          <div className="form-group">
            <label><FileText size={14} /> Discussion Summary</label>
            <textarea rows="3" value={formData.topics} readOnly className="read-only-input" />
          </div>
          <div className="form-group">
            <label>Materials Shared</label>
            <input type="text" value={formData.materials} readOnly className="read-only-input" />
          </div>
          <div className="form-group">
            <label><CheckCircle size={14} /> Outcomes / Next Steps</label>
            <textarea rows="2" value={formData.outcomes} readOnly className="read-only-input" />
          </div>
        </div>
      </div>

      <div className="panel chat-panel">
        <h2 className="panel-title"><Bot color="#2563eb" /> AI Assistant</h2>
        <div className="chat-messages">
          {messages.map((m, i) => (
            <div key={i} className={`message-bubble ${m.role}`}>{m.text}</div>
          ))}
          {isLoading && <div className="message-bubble bot"><Loader2 className="animate-spin" /></div>}
          <div ref={chatEndRef} />
        </div>
        <div className="chat-input-container">
          <input className="chat-input" value={chatInput} onChange={(e) => setChatInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleChat()} placeholder="Type here..." />
          <button onClick={handleChat} className="send-button"><Send size={18} /></button>
        </div>
      </div>
    </div>
  );
}
export default App;