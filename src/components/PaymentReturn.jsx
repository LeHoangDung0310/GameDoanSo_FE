import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import '../css/PaymentReturn.css';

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
        <div className="payment-return-container">
            <div className="glass-panel payment-return-panel">
                {status === 'processing' && (
                    <>
                        <div className="payment-icon">⏳</div>
                        <h2 className="payment-title">Processing Payment</h2>
                        <p className="payment-message">{message}</p>
                    </>
                )}

                {status === 'success' && (
                    <>
                        <div className="payment-icon">✅</div>
                        <h2 className="payment-title payment-title-success">Payment Successful!</h2>
                        <p className="payment-message-success">{message}</p>
                        <p className="payment-redirect">Redirecting to game...</p>
                    </>
                )}

                {status === 'failed' && (
                    <>
                        <div className="payment-icon">❌</div>
                        <h2 className="payment-title payment-title-failed">Payment Failed</h2>
                        <p className="payment-message-failed">{message}</p>
                        <button
                            onClick={() => navigate('/')}
                            className="btn btn-primary btn-return"
                        >
                            Return to Game
                        </button>
                    </>
                )}

                {status === 'error' && (
                    <>
                        <div className="payment-icon">⚠️</div>
                        <h2 className="payment-title payment-title-error">Verification Error</h2>
                        <p className="payment-message-error">{message}</p>
                        <button
                            onClick={() => navigate('/')}
                            className="btn btn-primary btn-return"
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
