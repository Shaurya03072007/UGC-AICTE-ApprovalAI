import { motion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';

export default function ExplanationView({ explanation, decision }) {
    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const item = {
        hidden: { opacity: 0, x: -20 },
        show: { opacity: 1, x: 0 }
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Logic Tree Visualization */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10 font-bold text-6xl">WHY?</div>
                <h3 className="text-xl font-semibold mb-6 text-white border-b border-slate-800 pb-2">Decision Logic Trace</h3>

                <div className="space-y-4">
                    <div className="bg-slate-800 p-3 rounded text-center font-mono text-sm text-slate-400">START: Input Scores</div>
                    <div className="flex justify-center"><ArrowDown size={16} className="text-slate-600" /></div>

                    <motion.ul variants={container} initial="hidden" animate="show" className="space-y-4">
                        {explanation.logic_trace.map((trace, idx) => (
                            <motion.li key={idx} variants={item} className="relative pl-6 border-l-2 border-slate-700">
                                <div className="absolute -left-[5px] top-2 w-2 h-2 rounded-full bg-blue-500"></div>
                                <div className="bg-slate-950/50 p-3 rounded border border-slate-800 hover:border-blue-500/50 transition-colors">
                                    {trace}
                                </div>
                                {idx < explanation.logic_trace.length - 1 && (
                                    <div className="absolute left-6 -bottom-4"><ArrowDown size={14} className="text-slate-700" /></div>
                                )}
                            </motion.li>
                        ))}
                    </motion.ul>

                    <div className="flex justify-center"><ArrowDown size={16} className="text-slate-600" /></div>
                    <div className={`p-4 rounded text-center font-bold border ${decision === 'APPROVED' ? 'bg-green-900/20 border-green-500 text-green-400' :
                            decision === 'REJECTED' ? 'bg-red-900/20 border-red-500 text-red-400' :
                                'bg-amber-900/20 border-amber-500 text-amber-400'
                        }`}>
                        RESULT: {decision}
                    </div>
                </div>
            </div>

            {/* Actions & Details */}
            <div className="space-y-8">
                {explanation.weaknesses.length > 0 && (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-red-950/10 border border-red-900/30 p-6 rounded-xl">
                        <h3 className="text-red-400 font-semibold mb-4 flex items-center gap-2">
                            Critical Deficiencies
                        </h3>
                        <ul className="space-y-2">
                            {explanation.weaknesses.map((w, i) => (
                                <li key={i} className="flex gap-2 text-red-200/80">
                                    <span className="mt-1.5 w-1.5 h-1.5 bg-red-500 rounded-full flex-shrink-0"></span>
                                    {w}
                                </li>
                            ))}
                        </ul>
                    </motion.div>
                )}

                {explanation.required_actions.length > 0 && (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-blue-950/10 border border-blue-900/30 p-6 rounded-xl">
                        <h3 className="text-blue-400 font-semibold mb-4">Required Actions</h3>
                        <ul className="space-y-2">
                            {explanation.required_actions.map((a, i) => (
                                <li key={i} className="bg-slate-900 p-3 rounded border border-slate-800 text-slate-300 text-sm">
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
