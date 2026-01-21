import React from 'react';

const ResultCard = ({ result, onPlayAgain }) => {
    if (!result) return null;

    const { message, won, remainingTurns, currentScore, serverNumber } = result;

    // Determine style based on result content
    // Note: The backend message might be "Correct!" or "Too high" etc.
    // Ideally we use a status, but 'won' boolean tells us if victory.
    // If not won and remainingTurns > 0, it's an ongoing attempt.
    // If not won and remainingTurns == 0, it's a loss.

    let statusType = 'info';
    let title = 'Result';

    if (won) {
        statusType = 'success';
        title = 'Victory!';
    } else if (remainingTurns === 0) {
        statusType = 'error';
        title = 'Game Over';
    } else {
        statusType = 'warning'; // Ongoing
        title = 'Keep Trying';
    }

    const getColors = () => {
        switch (statusType) {
            case 'success': return { bg: 'rgba(34, 197, 94, 0.1)', border: '#22c55e', text: '#4ade80' };
            case 'error': return { bg: 'rgba(239, 68, 68, 0.1)', border: '#ef4444', text: '#f87171' };
            default: return { bg: 'rgba(234, 179, 8, 0.1)', border: '#eab308', text: '#facc15' };
        }
    };

    const colors = getColors();

    const showPlayAgain = won || remainingTurns === 0;

    return (
        <div className="glass-panel fade-in" style={{
            marginTop: '2rem',
            background: colors.bg,
            borderColor: colors.border
        }}>
            <h3 style={{ color: colors.text, marginBottom: '0.5rem', fontSize: '1.5rem' }}>{title}</h3>
            <p style={{ color: 'white', marginBottom: '1rem', fontSize: '1.2rem' }}>{message}</p>

            <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: '1rem' }}>
                <div>
                    <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Score</span>
                    <span style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{currentScore}</span>
                </div>
                <div>
                    <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Remaining</span>
                    <span style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{remainingTurns}</span>
                </div>
            </div>

            {showPlayAgain && (
                <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                    <p style={{ marginBottom: '1rem' }}>The number was: <span style={{ fontWeight: 'bold', color: 'var(--accent)' }}>{serverNumber}</span></p>
                    <button onClick={onPlayAgain} className="btn btn-primary" style={{ maxWidth: '200px' }}>
                        Play Again
                    </button>
                </div>
            )}
        </div>
    );
};

export default ResultCard;
