import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';

const PaymentReturn = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [status, setStatus] = useState('processing');
    const [message, setMessage] = useState('Processing payment...');

    const effectRan = React.useRef(false);

    useEffect(() => {
        if (effectRan.current) return;
        effectRan.current = true;

        const processPayment = async () => {
            try {
                // Get all query parameters from VNPAY
                const params = {};
                searchParams.forEach((value, key) => {
                    params[key] = value;
                });

                // Send to backend for verification
                const response = await axios.get('http://localhost:8080/api/v1/payment/vnpay-return', {
                    params: params,
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    }
                });

                if (response.data.status === 'SUCCESS' || response.data.status === 'ALREADY_PROCESSED') {
                    setStatus('success');
                    setMessage(response.data.message || 'Payment successful! 5 turns have been added to your account.');

                    // Redirect to game after 3 seconds
                    setTimeout(() => {
                        navigate('/');
                    }, 3000);
                } else {
                    setStatus('failed');
                    setMessage(response.data.message || 'Payment failed. Please try again.');
                }
            } catch (error) {
                console.error('Payment verification error:', error);
                setStatus('error');
                setMessage('Error verifying payment. Please contact support.');
            }
        };

        processPayment();
    }, [searchParams, navigate]);

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
        }}>
            <div className="glass-panel" style={{
                maxWidth: '500px',
                width: '90%',
                textAlign: 'center',
                padding: '3rem'
            }}>
                {status === 'processing' && (
                    <>
                        <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>⏳</div>
                        <h2 style={{ fontSize: '1.8rem', marginBottom: '1rem' }}>Processing Payment</h2>
                        <p style={{ color: 'var(--text-muted)' }}>{message}</p>
                    </>
                )}

                {status === 'success' && (
                    <>
                        <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>✅</div>
                        <h2 style={{ fontSize: '1.8rem', marginBottom: '1rem', color: '#10b981' }}>Payment Successful!</h2>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>{message}</p>
                        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Redirecting to game...</p>
                    </>
                )}

                {status === 'failed' && (
                    <>
                        <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>❌</div>
                        <h2 style={{ fontSize: '1.8rem', marginBottom: '1rem', color: '#ef4444' }}>Payment Failed</h2>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>{message}</p>
                        <button
                            onClick={() => navigate('/')}
                            className="btn btn-primary"
                            style={{ width: 'auto', padding: '0.75rem 2rem' }}
                        >
                            Return to Game
                        </button>
                    </>
                )}

                {status === 'error' && (
                    <>
                        <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>⚠️</div>
                        <h2 style={{ fontSize: '1.8rem', marginBottom: '1rem', color: '#f59e0b' }}>Verification Error</h2>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>{message}</p>
                        <button
                            onClick={() => navigate('/')}
                            className="btn btn-primary"
                            style={{ width: 'auto', padding: '0.75rem 2rem' }}
                        >
                            Return to Game
                        </button>
                    </>
                )}
            </div>
        </div>
    );
};

export default PaymentReturn;
