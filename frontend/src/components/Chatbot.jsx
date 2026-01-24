import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Send, Bot, User } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Chatbot() {
    const { user, API_URL } = useAuth();
    const [messages, setMessages] = useState([
        { sender: 'BOT', text: `Hello. I am the Regulatory Compliance Bot for ${user.institution_id}. You can ask me about your decision status, weaknesses, or required actions.` }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const scrollRef = useRef(null);

    useEffect(() => {
        if (scrollRef.current) scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMsg = input;
        setMessages(prev => [...prev, { sender: 'USER', text: userMsg }]);
        setInput('');
        setLoading(true);

        try {
            // Streaming Implementation
            setMessages(prev => [...prev, { sender: 'BOT', text: '' }]); // Empty placeholder

            const response = await fetch(`${API_URL}/api/chat/stream`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${user.token}`
                },
                body: JSON.stringify({
                    institution_id: user.institution_id,
                    query: userMsg
                })
            });

            if (!response.body) throw new Error("No response body");

            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let done = false;

            while (!done) {
                const { value, done: doneReading } = await reader.read();
                done = doneReading;
                const chunkValue = decoder.decode(value, { stream: true });

                const chars = chunkValue.split('');
                for (const char of chars) {
                    setMessages(prev => {
                        const newMsgs = [...prev];
                        const lastIndex = newMsgs.length - 1;
                        const lastMsg = { ...newMsgs[lastIndex] };
                        lastMsg.text += char;
                        newMsgs[lastIndex] = lastMsg;
                        return newMsgs;
                    });
                    // "Real Power" smooth typing delay
                    await new Promise(r => setTimeout(r, 50));
                }
            }
        } catch (err) {
            console.error(err);
            setMessages(prev => [...prev, { sender: 'BOT', text: "Error: Connection lost." }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-slate-900 border border-slate-800 rounded-xl h-[600px] flex flex-col overflow-hidden shadow-2xl">
            <div className="bg-slate-800 p-4 border-b border-slate-700 flex items-center gap-3">
                <div className="bg-emerald-600 p-2 rounded-full"><Bot size={20} className="text-white" /></div>
                <div>
                    <h3 className="font-semibold text-white">Compliance Assistant</h3>
                    <p className="text-xs text-slate-400">Grounded in Explanation Graph v1.0</p>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((msg, idx) => (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        key={idx}
                        className={`flex gap-3 ${msg.sender === 'USER' ? 'flex-row-reverse' : ''}`}
                    >
                        <div className={`p-2 rounded-full h-fit ${msg.sender === 'USER' ? 'bg-blue-600' : 'bg-emerald-600'}`}>
                            {msg.sender === 'USER' ? <User size={16} /> : <Bot size={16} />}
                        </div>
                        <div className={`max-w-[70%] p-3 rounded-lg text-sm whitespace-pre-wrap ${msg.sender === 'USER' ? 'bg-blue-600/20 text-blue-100' : 'bg-slate-800 text-slate-200'
                            }`}>
                            {msg.text}
                        </div>
                    </motion.div>
                ))}
                {loading && <div className="text-slate-500 text-xs text-center animate-pulse">Consulting Policy Engine...</div>}
                <div ref={scrollRef} />
            </div>

            <form onSubmit={handleSend} className="p-4 bg-slate-800 border-t border-slate-700 flex gap-2">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask about compliance status..."
                    className="flex-1 bg-slate-900 border border-slate-700 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-emerald-500 outline-none"
                    disabled={loading}
                />
                <button
                    type="submit"
                    disabled={loading}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white p-2 rounded-lg transition-colors"
                >
                    <Send size={20} />
                </button>
            </form>
        </div>
    );
}
