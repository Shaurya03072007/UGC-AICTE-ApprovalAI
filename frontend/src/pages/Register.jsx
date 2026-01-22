import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { School, ArrowRight } from 'lucide-react';

export default function Register() {
    const { API_URL } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [instId, setInstId] = useState('');
    const [loading, setLoading] = useState(false);

    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await axios.post(`${API_URL}/auth/register`, null, {
                params: { email, password, institution_id: instId }
            });
            alert("Registration Successful! Please wait for Administrator approval before logging in.");
            navigate('/login');
        } catch (err) {
            alert(err.response?.data?.detail || "Registration failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-2xl w-full max-w-md"
            >
                <div className="flex items-center justify-center mb-6 text-blue-500">
                    <School size={48} />
                </div>

                <h1 className="text-2xl font-bold text-center text-white mb-2">
                    Institution Registration
                </h1>
                <p className="text-slate-400 text-center mb-6 text-sm">
                    Apply for Regulatory Assessment Account
                </p>

                <form onSubmit={handleRegister} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-400 mb-1">Official Email</label>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 outline-none"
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
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-400 mb-1">Institution ID (AISHE Code)</label>
                        <input
                            type="text"
                            required
                            value={instId}
                            onChange={(e) => setInstId(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 rounded-lg transition-all shadow-lg shadow-blue-900/20"
                    >
                        {loading ? 'Submitting...' : 'Register'}
                    </button>

                    <div className="text-center mt-4">
                        <button type="button" onClick={() => navigate('/login')} className="text-sm text-slate-500 hover:text-white flex items-center justify-center gap-1 mx-auto">
                            Already have an account? Login <ArrowRight size={12} />
                        </button>
                    </div>
                </form>
            </motion.div>
        </div>
    );
}
