import React from 'react';
import GameBoard from '../components/GameBoard';
import { useAuth } from '../context/AuthContext';

const GamePage = () => {
    const { user, logout } = useAuth();

    return <GameBoard user={user} onLogout={logout} />;
};

export default GamePage;
