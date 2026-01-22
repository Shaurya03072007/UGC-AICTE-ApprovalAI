import { useState } from 'react';
import axios from 'axios';
import { Upload, Check, AlertCircle, Loader } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function FileUpload({ onUploadSuccess }) {
    const { user, API_URL } = useAuth();
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [message, setMessage] = useState(null);
    const [error, setError] = useState(null);

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
        setMessage(null);
        setError(null);
    };

    const handleUpload = async () => {
        if (!file) {
            setError("Please select a file first.");
            return;
        }

        setUploading(true);
        setError(null);
        setMessage(null);

        const formData = new FormData();
        formData.append('file', file);
        formData.append('institution_id', user.institution_id);

        try {
            await axios.post(`${API_URL}/ingest/upload`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${user.token}`
                }
            });
            setMessage("File uploaded successfully!");
            setFile(null);
            if (onUploadSuccess) onUploadSuccess();
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.detail || "Upload failed. Please try again.");
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 mb-8">
            <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <Upload size={20} /> Upload Data
            </h2>

            <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
                <input
                    type="file"
                    accept=".csv"
                    onChange={handleFileChange}
                    className="block w-full text-sm text-slate-500
                        file:mr-4 file:py-2 file:px-4
                        file:rounded-full file:border-0
                        file:text-sm file:font-semibold
                        file:bg-blue-600 file:text-white
                        hover:file:bg-blue-700
                    "
                />

                <button
                    onClick={handleUpload}
                    disabled={uploading || !file}
                    className={`px-6 py-2 rounded-lg flex items-center gap-2 font-medium transition-colors
                        ${uploading || !file
                            ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                            : 'bg-blue-600 text-white hover:bg-blue-700'
                        }`}
                >
                    {uploading ? <Loader className="animate-spin" size={18} /> : <Upload size={18} />}
                    {uploading ? 'Uploading...' : 'Upload CSV'}
                </button>
            </div>

            {message && (
                <div className="mt-4 p-3 bg-green-500/10 border border-green-500/20 text-green-400 rounded-lg flex items-center gap-2">
                    <Check size={18} /> {message}
                </div>
            )}

            {error && (
                <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg flex items-center gap-2">
                    <AlertCircle size={18} /> {error}
                </div>
            )}
        </div>
    );
}
