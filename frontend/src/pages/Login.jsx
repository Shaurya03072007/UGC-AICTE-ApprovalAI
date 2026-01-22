import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShieldCheck, School, Lock } from 'lucide-react';

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleLogin = async (e) => {
        e.preventDefault();
        const role = await login(email, password);
        if (role) {
            if (role === 'ADMIN') navigate('/admin');
            else if (role === 'AUTHORITY') navigate('/authority');
            else navigate('/dashboard');
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-2xl w-full max-w-md"
            >
                <div className="flex items-center justify-center mb-8 text-blue-500">
                    <ShieldCheck size={48} />
                </div>

                <h1 className="text-3xl font-bold text-center text-white mb-2">
                    Regulatory System
                </h1>
                <p className="text-slate-400 text-center mb-8">
                    Secure Governance Identity
                </p>

                <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-400 mb-1">Email</label>
                        <input
                            type="text"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                            placeholder="user@domain.edu"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-400 mb-1">Password</label>
                        <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                            placeholder="••••••••"
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold py-3 rounded-lg hover:from-blue-500 hover:to-indigo-500 transition-all shadow-lg shadow-blue-900/20"
                    >
                        Authenticate to System
                    </button>

                    <div className="text-center mt-4 border-t border-slate-800 pt-4">
                        <div className="text-xs text-slate-500 mb-2">New Institution?</div>
                        <button type="button" onClick={() => navigate('/register')} className="text-blue-400 text-sm hover:underline">
                            Register Here
                        </button>
                    </div>
                </form>

                <div className="mt-6 text-center text-xs text-slate-600 font-mono">
                    SECURE CONNECTION • 256-BIT ENCRYPTED
                </div>
            </motion.div>
        </div>
    );
}
