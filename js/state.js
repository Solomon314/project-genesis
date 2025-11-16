// js/state.js
export let gameState = {};

const defaultState = {
    level: 1,
    xp: 0,
    spoons: 12,
    maxSpoons: 12,
    tasks: [],
    lastLogin: new Date().toISOString().slice(0, 10),
    streak: 1,
    energyLevel: 'medium',
    tasksCompleted: 0,
    spoonsUsed: 0,
    todayXP: 0,
    currentCombo: 0,
    maxCombo: 0,
    comboMultiplier: 1.0,
    timeline: [],
    achievements: [],
    settings: {
        theme: 'dark',
        notifications: true,
        energyRecoveryRate: 0.1, // Spoons per minute
        taskCostMultiplier: 1.0,
    },
    version: '1.0'
};

export function loadGameState() {
    try {
        const savedState = localStorage.getItem('audhdGameState');
        if (savedState) {
            gameState = JSON.parse(savedState);
            // Basic validation
            if (!gameState.version || gameState.version !== defaultState.version) {
                console.warn('Game state version mismatch, resetting to default.');
                Object.assign(gameState, defaultState);
            }
        } else {
            Object.assign(gameState, defaultState);
        }
    } catch (e) {
        console.error('Failed to load game state, using default.', e);
        Object.assign(gameState, defaultState);
    }
}

export function saveGameState() {
    try {
        localStorage.setItem('audhdGameState', JSON.stringify(gameState));
    } catch (e) {
        console.error('Failed to save game state.', e);
    }
}

export function validateSpoons(value) {
    const num = parseInt(value, 10);
    if (isNaN(num)) return gameState.spoons;
    return Math.max(0, Math.min(gameState.maxSpoons, num));
}

export function validateXP(value) {
    const num = parseInt(value, 10);
    if (isNaN(num) || num < 0) return 10;
    return num;
}

export function validateEnergyLevel(level) {
    const validLevels = ['low', 'medium', 'high'];
    return validLevels.includes(level) ? level : 'medium';
}

export function validateGameState() {
    // Ensure all keys from defaultState are present in gameState
    for (const key in defaultState) {
        if (!gameState.hasOwnProperty(key)) {
            gameState[key] = defaultState[key];
        }
        // Deep check for settings
        if (key === 'settings') {
            for (const settingKey in defaultState.settings) {
                if (!gameState.settings.hasOwnProperty(settingKey)) {
                    gameState.settings[settingKey] = defaultState.settings[settingKey];
                }
            }
        }
    }
    // Type and value validation
    gameState.level = parseInt(gameState.level) || 1;
    gameState.xp = parseInt(gameState.xp) || 0;
    gameState.spoons = validateSpoons(gameState.spoons);
    gameState.energyLevel = validateEnergyLevel(gameState.energyLevel);
    gameState.tasks = Array.isArray(gameState.tasks) ? gameState.tasks : [];
}
