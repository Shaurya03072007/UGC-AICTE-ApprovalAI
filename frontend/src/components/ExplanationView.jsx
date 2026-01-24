import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DecisionGraph from './DecisionGraph';

// Simple Icons
const ExpandIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" /></svg>
);
const CloseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
);

export default function ExplanationView({ explanation, decision }) {
    const [isExpanded, setIsExpanded] = useState(false);

    // Escape Key Listener
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape' && isExpanded) {
                setIsExpanded(false);
            }
        };

        if (isExpanded) {
            window.addEventListener('keydown', handleKeyDown);
        }

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [isExpanded]);

    if (!explanation) return <div className="p-4 text-slate-500 italic">No explanation details available.</div>;

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Logic Tree Visualization */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-0 relative overflow-hidden min-h-[500px] flex flex-col group transition-all duration-300 hover:border-blue-500/30">
                <div className="absolute top-0 right-0 p-4 opacity-5 font-bold text-6xl pointer-events-none z-10">LOGIC</div>

                {/* Header */}
                <div
                    className="p-4 border-b border-slate-800 bg-slate-950/50 backdrop-blur-sm z-10 flex justify-between items-center cursor-pointer hover:bg-slate-800/50 transition-colors"
                    onClick={() => setIsExpanded(true)}
                    title="Click to Expand Full Screen"
                >
                    <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                        <span className="w-2 h-6 bg-blue-500 rounded-full"></span>
                        Decision Logic Graph
                    </h3>
                    <div className="text-slate-400 group-hover:text-blue-400 transition-colors p-2 rounded-full bg-slate-800/50 group-hover:bg-slate-800">
                        <ExpandIcon />
                    </div>
                </div>

                <div className="flex-1 w-full h-full relative">
                    <DecisionGraph
                        trace={explanation.logic_trace}
                        decision={decision}
                    />
                </div>
            </div>

            {/* Full Screen Modal */}
            <AnimatePresence>
                {isExpanded && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] bg-slate-950 flex flex-col"
                    >
                        <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-900">
                            <h2 className="text-xl font-bold text-white flex items-center gap-3">
                                <span className="w-3 h-6 bg-blue-500 rounded-full"></span>
                                Decision Graph (Full Screen)
                            </h2>
                            <button
                                onClick={() => setIsExpanded(false)}
                                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white font-medium transition-all shadow-lg shadow-red-900/20"
                            >
                                <span className="text-sm">Close (Esc)</span>
                                <CloseIcon />
                            </button>
                        </div>
                        <div className="flex-1 w-full h-full bg-slate-950 relative overflow-hidden">
                            {/* No padding wrapper anymore - true full screen */}
                            <DecisionGraph
                                trace={explanation.logic_trace}
                                decision={decision}
                            />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Actions & Details */}
            <div className="space-y-6">
                {explanation.weaknesses && explanation.weaknesses.length > 0 && (
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="glass-card p-6 border-red-500/20 bg-red-950/10">
                        <h3 className="text-red-400 font-bold mb-4 flex items-center gap-3 text-lg">
                            <span className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center border border-red-500/20">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                            </span>
                            Critical Deficiencies
                        </h3>
                        <ul className="space-y-3">
                            {explanation.weaknesses.map((w, i) => (
                                <li key={i} className="flex gap-3 text-red-200/90 text-sm leading-relaxed p-3 rounded-lg bg-red-950/20 border border-red-500/10">
                                    <span className="mt-1.5 w-1.5 h-1.5 bg-red-500 rounded-full flex-shrink-0 shadow-[0_0_8px_rgba(239,68,68,0.6)]"></span>
                                    {w}
                                </li>
                            ))}
                        </ul>
                    </motion.div>
                )}

                {explanation.required_actions && explanation.required_actions.length > 0 && (
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="glass-card p-6 border-blue-500/20 bg-blue-950/10">
                        <h3 className="text-blue-400 font-bold mb-4 flex items-center gap-3 text-lg">
                            <span className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>
                            </span>
                            Required Actions
                        </h3>
                        <ul className="space-y-3">
                            {explanation.required_actions.map((a, i) => (
                                <li key={i} className="bg-midnight-900/50 p-4 rounded-lg border border-white/5 text-slate-300 text-sm shadow-sm hover:border-blue-500/30 transition-colors">
                                    {a}
                                </li>
                            ))}
                        </ul>
                    </motion.div>
                )}
            </div>
        </div>
    );
}
