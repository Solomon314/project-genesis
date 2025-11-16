// js/features/energyManager.js
import { gameState, saveGameState, validateSpoons } from '../state.js';
import { updateUI, updateDashboard } from '../ui.js';

export function adjustSpoons(amount) {
    try {
        const numAmount = parseInt(amount, 10);
        if (isNaN(numAmount)) {
            console.error('Invalid spoons amount', { amount });
            return;
        }

        const newValue = gameState.spoons + numAmount;
        gameState.spoons = validateSpoons(newValue);

        if (numAmount < 0) {
            gameState.spoonsUsed += Math.abs(numAmount);
        }

        updateUI();
        updateDashboard();
        saveGameState();
        return gameState.spoons;
    } catch (e) {
        console.error('adjustSpoons failed', { amount, error: e.message });
    }
}

export function resetSpoons() {
    gameState.spoons = gameState.maxSpoons;
    updateUI();
    updateDashboard();
    saveGameState();
}

export function setEnergyLevel(level) {
    const validLevels = ['low', 'medium', 'high'];
    if (validLevels.includes(level)) {
        gameState.energyLevel = level;
        updateDashboard();
        saveGameState();
    }
}
