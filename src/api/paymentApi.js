import axiosClient from './axiosClient';

const paymentApi = {
    /**
     * Create VNPAY payment URL
     * @param {string} orderInfo - Description for the payment
     * @returns {Promise} Payment response with paymentUrl
     */
    createPayment: (orderInfo = 'Buy 5 game turns') => {
        return axiosClient.post('/payment/create', { orderInfo });
    }
};

export default paymentApi;
