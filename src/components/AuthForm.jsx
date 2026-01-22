import React, { useState } from 'react';
import authApi from '../api/authApi';
import '../css/AuthForm.css';

const AuthForm = ({ onLoginSuccess }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (isLogin) {
                const response = await authApi.login({ username, password });
                onLoginSuccess(response.token, username);
            } else {
                const response = await authApi.register({ username, password });
                // If register returns a token, we can log them in directly
                // Based on controller, register returns AuthResponse with token
                onLoginSuccess(response.token, username);
            }
        } catch (err) {
            console.error(err);
            setError(isLogin ? 'Login failed. Check credentials.' : 'Registration failed. Try a different username.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="glass-panel fade-in auth-form-container">
            <h2>{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
            <p className="auth-subtitle">
                {isLogin ? 'Enter your details to continue guessing.' : 'Start your journey to become the master.'}
            </p>

            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label htmlFor="username">Username</label>
                    <input
                        type="text"
                        id="username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                        placeholder="Enter username"
                    />
                </div>
                <div className="form-group">
                    <label htmlFor="password">Password</label>
                    <input
                        type="password"
                        id="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        placeholder="Enter password"
                    />
                </div>

                {error && (
                    <div className="auth-error">
                        {error}
                    </div>
                )}

                <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? 'Processing...' : (isLogin ? 'Login' : 'Sign Up')}
                </button>
            </form>

            <div className="auth-footer">
                {isLogin ? "Don't have an account? " : "Already have an account? "}
                <button
                    className="btn-text auth-toggle-btn"
                    onClick={() => { setError(''); setIsLogin(!isLogin); }}
                >
                    {isLogin ? 'Register here' : 'Login here'}
                </button>
            </div>
        </div>
    );
};

export default AuthForm;
