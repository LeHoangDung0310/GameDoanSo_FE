import React, { useState } from 'react';
import gameApi from '../api/gameApi';
import paymentApi from '../api/paymentApi';
import ResultCard from './ResultCard';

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
        <div style={{ width: '100%', maxWidth: '800px', margin: '0 auto', paddingBottom: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div style={{ textAlign: 'left' }}>
                    <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Hello, <span style={{ color: 'var(--accent)' }}>{user}</span></h2>
                    <div style={{ display: 'flex', gap: '1.5rem', fontSize: '1rem', color: 'var(--text-muted)' }}>
                        <span>🏆 Score: <b style={{ color: 'white' }}>{profile.score}</b></span>
                        <span>🔄 Turns: <b style={{ color: 'white' }}>{profile.turns}</b></span>
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button onClick={handleBuyTurns} className="btn btn-primary" style={{ width: 'auto', padding: '0.5rem 1rem', fontSize: '0.9rem', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}>
                        + Buy Turns
                    </button>
                    <button onClick={onLogout} className="btn btn-secondary" style={{ width: 'auto', padding: '0.5rem 1rem', fontSize: '0.9rem' }}>
                        Logout
                    </button>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                <div className="glass-panel">
                    <h1 className="floating" style={{ fontSize: '2.5rem' }}>Number Guessing</h1>
                    <p style={{ marginBottom: '2rem' }}>Enter a number between 1 and 5</p>

                    <form onSubmit={handleGuess} style={{ display: 'flex', gap: '1rem', flexDirection: 'column' }}>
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
                        <div style={{ marginTop: '2rem' }}>
                            <ResultCard result={result} onPlayAgain={handleReset} />
                        </div>
                    )}
                </div>

                <div className="glass-panel" style={{ textAlign: 'left' }}>
                    <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: 'var(--secondary)' }}>🏆 Leaderboard</h3>
                    <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                        {leaderboard.length === 0 ? (
                            <p>No players yet.</p>
                        ) : (
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ borderBottom: '1px solid var(--glass-border)' }}>
                                        <th style={{ padding: '0.5rem', textAlign: 'left' }}>#</th>
                                        <th style={{ padding: '0.5rem', textAlign: 'left' }}>User</th>
                                        <th style={{ padding: '0.5rem', textAlign: 'right' }}>Score</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {leaderboard.map((player, index) => (
                                        <tr key={index} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                            <td style={{ padding: '0.75rem 0.5rem' }}>
                                                {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : index + 1}
                                            </td>
                                            <td style={{ padding: '0.75rem 0.5rem', fontWeight: player.username === user ? 'bold' : 'normal', color: player.username === user ? 'var(--accent)' : 'inherit' }}>
                                                {player.username}
                                            </td>
                                            <td style={{ padding: '0.75rem 0.5rem', textAlign: 'right', fontWeight: 'bold' }}>{player.score}</td>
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
