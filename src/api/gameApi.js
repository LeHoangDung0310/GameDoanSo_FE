import axiosClient from './axiosClient';

const gameApi = {
    guess: (number) => {
        return axiosClient.post('/game/guess', { guess: number });
    },
    buyTurns: () => {
        return axiosClient.post('/game/buy-turns');
    },
    getLeaderboard: (timestamp) => {
        return axiosClient.get(`/game/leaderboard?t=${timestamp || ''}`);
    },
    getUserProfile: () => {
        return axiosClient.get('/game/me');
    }
};

export default gameApi;
