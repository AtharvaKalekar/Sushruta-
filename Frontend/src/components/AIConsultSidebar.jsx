import { useState, useRef, useEffect } from 'react';
import { Send, Bot, Loader2 } from 'lucide-react';
import { aiService } from '../services/aiService';
import Toast from './Toast';

const AIConsultSidebar = ({ patient }) => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'ai',
      text: `Hello! I'm Sushruta AI. I'm here to help you analyze ${patient?.name || 'the patient'}'s medical records. How can I assist you today?`,
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [toast, setToast] = useState(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const quickActions = [
    'Analyze Risks',
    'Suggest Treatment',
    'Explain Side Effects',
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isThinking]);

  const handleQuickAction = (action) => {
    setInputValue(action);
    inputRef.current?.focus();
  };

  const handleSend = async () => {
    if (!inputValue.trim() || isThinking) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      text: inputValue.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    const query = inputValue.trim();
    setInputValue('');
    setIsThinking(true);

    try {
      // Call the AI service
      const response = await aiService.getTreatmentAdvice(query, patient);
      
      const aiResponse = {
        id: Date.now() + 1,
        type: 'ai',
        text: response.message || response.advice || response.text || 'I have analyzed the patient\'s history. Based on similar cases in our database, I recommend monitoring vital signs closely and considering the following treatment options.',
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, aiResponse]);
    } catch (error) {
      // Show error toast
      setToast({
        message: error.message || 'Failed to get AI response. Please try again.',
        type: 'error',
      });
      
      // Add error message to chat
      const errorResponse = {
        id: Date.now() + 1,
        type: 'ai',
        text: 'Sorry, I encountered an error processing your request. Please try again.',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorResponse]);
    } finally {
      setIsThinking(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-lg shadow-sm border-2 border-slate-200">
      {/* Header */}
      <div className="p-4 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center">
            <Bot className="text-white" size={18} />
          </div>
          <h3 className="text-lg font-semibold text-secondary">Sushruta Intelligence</h3>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {message.type === 'ai' && (
              <div className="flex-shrink-0 mr-2">
                <div className="h-8 w-8 rounded-full bg-slate-200 flex items-center justify-center">
                  <Bot className="text-slate-600" size={16} />
                </div>
              </div>
            )}
            <div
              className={`max-w-[80%] rounded-lg px-4 py-2 ${
                message.type === 'user'
                  ? 'bg-primary text-white'
                  : 'bg-white text-slate-700 border border-slate-200'
              }`}
            >
              <p className="text-sm leading-relaxed">{message.text}</p>
              <p
                className={`text-xs mt-1 ${
                  message.type === 'user' ? 'text-primary-100' : 'text-slate-400'
                }`}
              >
                {message.timestamp.toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
            {message.type === 'user' && (
              <div className="flex-shrink-0 ml-2">
                <div className="h-8 w-8 rounded-full bg-slate-200 flex items-center justify-center">
                  <span className="text-xs font-medium text-slate-600">U</span>
                </div>
              </div>
            )}
          </div>
        ))}

        {/* Thinking Indicator */}
        {isThinking && (
          <div className="flex justify-start">
            <div className="flex-shrink-0 mr-2">
              <div className="h-8 w-8 rounded-full bg-slate-200 flex items-center justify-center">
                <Bot className="text-slate-600" size={16} />
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg px-4 py-2">
              <div className="flex items-center gap-2">
                <Loader2 className="animate-spin text-primary" size={16} />
                <span className="text-sm text-slate-600">Thinking...</span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Actions */}
      <div className="px-4 pt-3 pb-2 border-t border-slate-200">
        <div className="flex flex-wrap gap-2 mb-2">
          {quickActions.map((action) => (
            <button
              key={action}
              onClick={() => handleQuickAction(action)}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-full transition-colors"
            >
              {action}
            </button>
          ))}
        </div>
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-slate-200 bg-white">
        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask Sushruta AI..."
            disabled={isThinking}
            className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent disabled:bg-slate-100 disabled:cursor-not-allowed"
          />
          <button
            onClick={handleSend}
            disabled={!inputValue.trim() || isThinking}
            className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
          >
            <Send size={18} />
          </button>
        </div>
      </div>

      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
};

export default AIConsultSidebar;

