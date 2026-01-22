import React, { useState } from 'react';
import gameApi from '../api/gameApi';
import paymentApi from '../api/paymentApi';
import ResultCard from './ResultCard';
import '../css/GameBoard.css';

const GameBoard = ({ user, onLogout }) => {
    const [guess, setGuess] = useState('');
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [history, setHistory] = useState([]);
    const [profile, setProfile] = useState({ score: 0, turns: 0 });
    const [leaderboard, setLeaderboard] = useState([]);

    React.useEffect(() => {
        loadUserProfile();
        loadLeaderboard();

        const interval = setInterval(() => {
            loadLeaderboard();
        }, 2000); // Poll every 2 seconds

        return () => clearInterval(interval);
    }, []);

    const loadUserProfile = async () => {
        try {
            const data = await gameApi.getUserProfile();
            setProfile({ score: data.score, turns: data.turns });
        } catch (error) {
            console.error("Failed to load profile", error);
        }
    };

    const loadLeaderboard = async () => {
        try {
            // Add timestamp to prevent caching
            const data = await gameApi.getLeaderboard(Date.now());
            console.log("Leaderboard updated:", data);
            setLeaderboard(data);
        } catch (error) {
            console.error("Failed to load leaderboard", error);
        }
    };

    const handleBuyTurns = async () => {
        try {
            setLoading(true);
            // Create payment URL from backend
            const data = await paymentApi.createPayment('Buy 5 game turns');

            // Redirect to VNPAY payment page
            if (data.paymentUrl) {
                window.location.href = data.paymentUrl;
            } else {
                alert('Failed to create payment URL');
            }
        } catch (error) {
            console.error("Failed to create payment", error);
            alert("Failed to create payment. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleGuess = async (e) => {
        e.preventDefault();
        if (!guess) return;

        setLoading(true);
        try {
            const response = await gameApi.guess(parseInt(guess));
            setResult(response);
            setHistory(prev => [{ guess, result: response }, ...prev]);

            // Update profile from response
            setProfile(prev => ({
                ...prev,
                score: response.currentScore,
                turns: response.remainingTurns
            }));

            // Reload leaderboard if score changes (optional, but good for realtime feel)
            if (response.won) {
                loadLeaderboard();
            }

            setGuess('');
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleReset = () => {
        setResult(null);
        setGuess('');
    };

    return (
        <div className="game-board-container">
            <div className="game-header">
                <div className="user-info">
                    <h2 className="user-welcome">Hello, <span style={{ color: 'var(--accent)' }}>{user}</span></h2>
                    <div className="user-stats">
                        <span>🏆 Score: <b className="stat-value">{profile.score}</b></span>
                        <span>🔄 Turns: <b className="stat-value">{profile.turns}</b></span>
                    </div>
                </div>
                <div className="action-buttons">
                    <button onClick={handleBuyTurns} className="btn btn-primary btn-buy-turns">
                        + Buy Turns
                    </button>
                    <button onClick={onLogout} className="btn btn-secondary btn-logout-custom">
                        Logout
                    </button>
                </div>
            </div>

            <div className="game-main-grid">
                <div className="glass-panel">
                    <h1 className="floating game-title">Number Guessing</h1>
                    <p className="game-instruction">Enter a number between 1 and 5</p>

                    <form onSubmit={handleGuess} className="guess-form">
                        <input
                            type="number"
                            min="1"
                            max="5"
                            value={guess}
                            onChange={(e) => setGuess(e.target.value)}
                            placeholder="Type a number (1-5)..."
                            disabled={loading || (result && (result.won || result.remainingTurns === 0))}
                        />
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={loading || !guess || (result && (result.won || result.remainingTurns === 0))}
                        >
                            Guess
                        </button>
                    </form>

                    {result && (
                        <div className="result-container">
                            <ResultCard result={result} onPlayAgain={handleReset} />
                        </div>
                    )}
                </div>

                <div className="glass-panel leaderboard-panel">
                    <h3 className="leaderboard-title">🏆 Leaderboard</h3>
                    <div className="leaderboard-list">
                        {leaderboard.length === 0 ? (
                            <p>No players yet.</p>
                        ) : (
                            <table className="leaderboard-table">
                                <thead>
                                    <tr className="table-header-row">
                                        <th className="table-header-cell">#</th>
                                        <th className="table-header-cell">User</th>
                                        <th className="table-header-cell-right">Score</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {leaderboard.map((player, index) => (
                                        <tr key={index} className="table-row">
                                            <td className="table-cell">
                                                {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : index + 1}
                                            </td>
                                            <td className={`table-cell-user ${player.username === user ? 'current-user' : ''}`}>
                                                {player.username}
                                            </td>
                                            <td className="table-cell-score">{player.score}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </div>

            {/* History or other components could go here */}
        </div>
    );
};

export default GameBoard;
