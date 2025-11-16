// js/ui.js
import { gameState } from './state.js';
import { sanitizeText, logError } from './utils.js';
import { estimateTaskCost, completeTask, getAvailableTasksForEnergy } from './features/taskManager.js';
// Note: No import from main.js, breaking a circular dependency

// Placeholder for future features that might be needed by this module
// import { startRestTimer, startFocusTimer, startBodyScan } from './features/timer.js';
// import { askAI } from './features/aiCoach.js';
// import { startRitual, startFiveMinuteRule } from './features/rituals.js';

export function updateUI() {
    try {
        const xpNeeded = gameState.level * 100;
        const xpPercentValue = xpNeeded > 0 ? Math.min(100, Math.floor((gameState.xp / xpNeeded) * 100)) : 0;

        document.getElementById('playerLevel').textContent = gameState.level;
        document.getElementById('currentXP').textContent = gameState.xp;
        document.getElementById('requiredXP').textContent = xpNeeded;
        document.getElementById('xpPercent').textContent = xpPercentValue;
        document.getElementById('xpFill').style.width = xpPercentValue + '%';
        document.getElementById('spoonsCount').textContent = gameState.spoons;
        document.getElementById('todayTasks').textContent = gameState.tasksCompleted;
        document.getElementById('todayXP').textContent = gameState.todayXP;
        document.getElementById('streakDays').textContent = gameState.streak;
    } catch (e) {
        logError('updateUI failed', { error: e.message });
    }
}

export function updateDashboard() {
    try {
        updateEnergyBar();
        // renderRecommendations(); // Placeholder for a future recommendations feature
        renderQuickTasks();
        updateEnergyEfficiency();
        updateComboDisplay();
    } catch (e) {
        logError('updateDashboard failed', { error: e.message });
    }
}

function updateEnergyBar() {
    const spoonPercent = (gameState.spoons / gameState.maxSpoons) * 100;
    const bar = document.getElementById('energyBarFill');
    const label = document.getElementById('energyBarLabel');
    const badge = document.getElementById('energyStatusBadge');

    if (bar) bar.style.width = spoonPercent + '%';
    if (label) {
        if (spoonPercent >= 60) label.textContent = '狀態良好，精力充沛';
        else if (spoonPercent >= 30) label.textContent = '能量正常，保持節奏';
        else label.textContent = '能量不足，需要休息';
    }
    if (badge) {
        const levelTexts = { high: '高能量', medium: '中能量', low: '低能量' };
        badge.textContent = levelTexts[gameState.energyLevel] || '中能量';
        badge.className = 'energy-badge ' + gameState.energyLevel;
    }
}

function renderQuickTasks() {
    const container = document.getElementById('quickTasks');
    if (!container) return;

    const availableTasks = getAvailableTasksForEnergy(gameState.energyLevel).slice(0, 3);

    if (availableTasks.length === 0) {
        container.innerHTML = `<div class="placeholder">🎉 太棒了！您已完成所有適合當前能量的任務。</div>`;
        return;
    }

    container.innerHTML = '';
    availableTasks.forEach(task => {
        const cost = estimateTaskCost(task);
        const canAfford = gameState.spoons >= cost;
        const div = document.createElement('div');
        div.className = `task-item ${!canAfford ? 'disabled' : ''}`;
        div.innerHTML = `
            <div class="task-info">
                <div class="task-title">${sanitizeText(task.title)}</div>
            </div>
            <div class="task-xp">+${task.xp} XP</div>`;
        if (canAfford) {
            div.onclick = () => completeTask(task.id);
        }
        container.appendChild(div);
    });
}

function updateEnergyEfficiency() {
    const efficiencyEl = document.getElementById('energyEfficiency');
    if (!efficiencyEl) return;
    if (gameState.spoonsUsed === 0) {
        efficiencyEl.textContent = '100%';
        return;
    }
    const xpPerSpoon = gameState.todayXP / gameState.spoonsUsed;
    const efficiency = Math.min(100, Math.floor(xpPerSpoon * 10));
    efficiencyEl.textContent = efficiency + '%';
}

export function updateComboDisplay() {
    const comboCount = document.getElementById('comboCount');
    const comboMultiplier = document.getElementById('comboMultiplier');

    if (comboCount) {
        comboCount.textContent = gameState.currentCombo;
        comboCount.classList.add('combo-flash');
        setTimeout(() => comboCount.classList.remove('combo-flash'), 500);
    }
    if (comboMultiplier) comboMultiplier.textContent = `×${gameState.comboMultiplier.toFixed(1)}`;
}

export function showLevelUpModal() {
    // This function now uses the notifications module, but is kept here for semantic reasons
    // In a future refactor, it might be moved entirely. For now, it's a proxy.
    const { showCustomAlert } = await import('./notifications.js');
    showCustomAlert(`🎉 恭喜升級！`, `您現在是等級 ${gameState.level}！繼續保持這個節奏。`, 'success');
}
