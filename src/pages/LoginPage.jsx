import React from 'react';
import AuthForm from '../components/AuthForm';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
    const { login } = useAuth();

    const handleLoginSuccess = (token, username) => {
        login(token, username);
    };

    return <AuthForm onLoginSuccess={handleLoginSuccess} />;
};

export default LoginPage;
