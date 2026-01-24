import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import ExplanationView from '../components/ExplanationView';
import { useAuth } from '../context/AuthContext';

export default function GraphView() {
    const [searchParams] = useSearchParams();
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Get params from URL (passed by Android App)
    const institutionId = searchParams.get('id');
    const token = searchParams.get('token');

    // We can use AuthContext for API_URL, but we might not have 'user' if loading this page directly
    // without normal login flow. So we just need API_URL.
    const { API_URL } = useAuth(); // Assuming AuthContext provides API_URL even if not logged in

    useEffect(() => {
        if (!institutionId || !token) {
            setError("Missing parameters");
            setLoading(false);
            return;
        }

        const fetchReport = async () => {
            try {
                const res = await axios.get(`${API_URL}/api/institutions/${institutionId}/report`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setReport(res.data);
            } catch (err) {
                console.error(err);
                setError("Failed to load report");
            } finally {
                setLoading(false);
            }
        };

        fetchReport();
    }, [institutionId, token, API_URL]);

    if (loading) return <div className="flex items-center justify-center h-screen bg-slate-950 text-slate-400">Loading Graph...</div>;
    if (error) return <div className="flex items-center justify-center h-screen bg-slate-950 text-red-400">{error}</div>;
    if (!report) return <div className="flex items-center justify-center h-screen bg-slate-950 text-slate-400">No Data</div>;

    return (
        <div className="min-h-screen bg-slate-950 p-4">
            {/* Render ONLY the ExplanationView which contains the Graph */}
            {/* We might want to force expand it or just show it normally */}
            <ExplanationView explanation={report.explanation} decision={report.decision} />
        </div>
    );
}
