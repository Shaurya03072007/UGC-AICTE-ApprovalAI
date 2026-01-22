import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

const API_URL = "http://localhost:8000";

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem("token"));
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (token) {
            // In a real app, we'd validate the token with /me endpoint.
            // For hackathon, we decode or trust it.
            localStorage.setItem("token", token);
            // Optionally decode JWT here to get role/email
        } else {
            localStorage.removeItem("token");
        }
    }, [token]);

    const login = async (email, password) => {
        setLoading(true);
        try {
            const formData = new FormData();
            formData.append('username', email);
            formData.append('password', password);

            const res = await axios.post(`${API_URL}/auth/token`, formData);
            if (res.data.access_token) {
                setToken(res.data.access_token);
                // In production, decode JWT. Here we rely on response
                setUser({ email, role: res.data.role, token: res.data.access_token });
                return res.data.role; // Return role for navigation
            }
        } catch (error) {
            console.error("Login failed", error);
            alert(error.response?.data?.detail || "Login Failed");
            return false;
        } finally {
            setLoading(false);
        }
    };

    const logout = () => {
        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, token, login, logout, loading, API_URL }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
