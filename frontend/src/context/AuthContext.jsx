import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

const getApiUrl = () => {
    const host = window.location.hostname;
    // If running locally on computer, use localhost
    if (host === 'localhost' || host === '127.0.0.1') {
        return "http://localhost:8000";
    }
    // If running on Emulator (10.0.2.2) or Physical Device (192.x, 10.x), 
    // assume backend is running on the same IP as the frontend
    return `http://${host}:8000`;
};

const API_URL = getApiUrl();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem("token"));
    const [loading, setLoading] = useState(true);

    // Helper to decode JWT without external library
    const parseJwt = (token) => {
        try {
            return JSON.parse(atob(token.split('.')[1]));
        } catch (e) {
            return null;
        }
    };

    useEffect(() => {
        const initAuth = async () => {
            if (token) {
                const decoded = parseJwt(token);
                if (decoded) {
                    // Restore user session from token
                    setUser({
                        email: decoded.sub,
                        role: decoded.role,
                        institution_id: decoded.inst_id, // Ensure this matches backend claim
                        token: token
                    });
                    localStorage.setItem("token", token);
                } else {
                    localStorage.removeItem("token");
                    setToken(null);
                }
            } else {
                localStorage.removeItem("token");
            }
            setLoading(false);
        };
        initAuth();
    }, [token]);

    const login = async (email, password) => {
        setLoading(true);
        try {
            const formData = new FormData();
            formData.append('username', email);
            formData.append('password', password);

            const res = await axios.post(`${API_URL}/auth/token`, formData);
            if (res.data.access_token) {
                const accessToken = res.data.access_token;
                const role = res.data.role;
                const institution_id = res.data.institution_id; // Get explicit ID from response

                setToken(accessToken);
                setUser({
                    email,
                    role: role,
                    institution_id: institution_id,
                    token: accessToken
                });

                return role;
            }
        } catch (error) {
            console.error("Login failed", error);
            const msg = error.response?.data?.detail || "Login Failed";
            alert(msg);
            return false;
        } finally {
            setLoading(false);
        }
    };

    const logout = () => {
        setToken(null);
        setUser(null);
        localStorage.removeItem("token");
    };

    return (
        <AuthContext.Provider value={{ user, token, login, logout, loading, API_URL }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
