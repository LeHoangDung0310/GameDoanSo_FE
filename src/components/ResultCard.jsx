import React from 'react';
import '../css/ResultCard.css';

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
        <div className="glass-panel fade-in result-card-container" style={{
            background: colors.bg,
            borderColor: colors.border
        }}>
            <h3 className="result-card-title" style={{ color: colors.text }}>{title}</h3>
            <p className="result-card-message">{message}</p>

            <div className="result-stats">
                <div>
                    <span className="stat-label">Score</span>
                    <span className="stat-value">{currentScore}</span>
                </div>
                <div>
                    <span className="stat-label">Remaining</span>
                    <span className="stat-value">{remainingTurns}</span>
                </div>
            </div>

            {showPlayAgain && (
                <div className="play-again-container">
                    <p className="play-again-message">The number was: <span className="server-number">{serverNumber}</span></p>
                    <button onClick={onPlayAgain} className="btn btn-primary btn-play-again">
                        Play Again
                    </button>
                </div>
            )}
        </div>
    );
};

export default ResultCard;
