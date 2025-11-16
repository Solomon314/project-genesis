// js/features/achievements.js
import { gameState, saveGameState } from '../state.js';
import { updateUI, showLevelUpModal, updateComboDisplay } from '../ui.js';
import { showCustomAlert } from '../notifications.js';

export function addXP(amount) {
    gameState.xp += amount;
    gameState.todayXP += amount;

    let xpNeeded = gameState.level * 100;
    while (gameState.xp >= xpNeeded) {
        gameState.level++;
        gameState.xp -= xpNeeded;
        showLevelUpModal();
        xpNeeded = gameState.level * 100;
    }

    updateUI();
    saveGameState();
}

export function updateCombo(taskCompleted) {
    if (taskCompleted) {
        gameState.currentCombo++;
        if (gameState.currentCombo > gameState.maxCombo) {
            gameState.maxCombo = gameState.currentCombo;
        }
    } else {
        // Reset combo if a day is missed or a non-task action breaks it
        gameState.currentCombo = 0;
    }

    // Update multiplier (e.g., +0.1x every 5 combos)
    gameState.comboMultiplier = 1.0 + Math.floor(gameState.currentCombo / 5) * 0.1;

    updateComboDisplay();
    saveGameState();
}

export function checkForAchievements() {
    // Placeholder for a more robust achievement system
    const achievements = [
        { id: 'tasks_1', condition: () => gameState.totalTasksCompleted >= 1, name: '初來乍到', desc: '完成第一個任務' },
        { id: 'tasks_10', condition: () => gameState.totalTasksCompleted >= 10, name: '任務達人', desc: '完成 10 個任務' },
        { id: 'combo_5', condition: () => gameState.maxCombo >= 5, name: '連擊好手', desc: '達成 5 連擊' }
    ];

    achievements.forEach(ach => {
        if (!gameState.achievements.includes(ach.id) && ach.condition()) {
            gameState.achievements.push(ach.id);
            showCustomAlert('🏆 成就解鎖！', `您解鎖了「${ach.name}」！\n${ach.desc}`, 'success');
        }
    });
}
