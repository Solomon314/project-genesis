// js/features/taskManager.js
import { gameState, saveGameState, validateXP } from '../state.js';
import { logError, sanitizeText } from '../utils.js';
import { showCustomConfirm, showCustomAlert, closeModal } from '../notifications.js';
import { updateCombo, addXP } from './achievements.js';
import { adjustSpoons } from './energyManager.js';
import { updateDashboard } from '../ui.js';


export function renderTasks() {
    try {
        const highContainer = document.getElementById('highEnergyTasks');
        const mediumContainer = document.getElementById('mediumEnergyTasks');
        const lowContainer = document.getElementById('lowEnergyTasks');

        if (!highContainer || !mediumContainer || !lowContainer) {
            logError('Task containers not found');
            return;
        }

        highContainer.innerHTML = '';
        mediumContainer.innerHTML = '';
        lowContainer.innerHTML = '';

        if (!Array.isArray(gameState.tasks)) {
            logError('Tasks is not an array', { tasks: gameState.tasks });
            gameState.tasks = [];
            return;
        }

        gameState.tasks.forEach(task => {
            try {
                const taskEl = createTaskElement(task);
                if (!taskEl) return;

                if (task.energy === 'high') highContainer.appendChild(taskEl);
                else if (task.energy === 'medium') mediumContainer.appendChild(taskEl);
                else lowContainer.appendChild(taskEl);
            } catch (e) {
                logError('Failed to render task', { task, error: e.message });
            }
        });
    } catch (e) {
        logError('renderTasks failed', { error: e.message });
    }
}

function createTaskElement(task) {
    try {
        if (!task || typeof task !== 'object') {
            logError('Invalid task object', { task });
            return null;
        }

        const div = document.createElement('div');
        div.className = `task-item ${task.completed ? 'completed' : ''}`;

        const safeTitle = sanitizeText(task.title || '未命名任務', 100);
        const safeDescription = sanitizeText(task.description || '', 500);
        const safeXP = validateXP(task.xp || 10);

        div.innerHTML = `
            <div class="task-info">
                <div class="task-title">${task.completed ? '✅ ' : ''}${safeTitle}</div>
                <div class="task-meta">${safeDescription}</div>
            </div>
            <div class="task-xp">+${safeXP} XP</div>
        `;

        if (!task.completed) {
            div.onclick = () => completeTask(task.id);
            div.style.cursor = 'pointer';
        }

        return div;
    } catch (e) {
        logError('createTaskElement failed', { task, error: e.message });
        return null;
    }
}

export function completeTask(taskId) {
    try {
        const task = gameState.tasks.find(t => t.id === taskId);
        if (!task || task.completed) return;

        const cost = estimateTaskCost(task);
        const breakdown = getTaskCostBreakdown(task);

        let confirmMsg = `確定完成「${task.title}」嗎？\n\n`;
        confirmMsg += `獲得 ${task.xp} XP`;
        if (gameState.comboMultiplier > 1.0) {
            const bonusXP = Math.floor(task.xp * (gameState.comboMultiplier - 1));
            confirmMsg += ` (連擊加成 +${bonusXP} XP)`;
        }
        confirmMsg += `\n消耗 ${cost} 支湯匙`;
        if (breakdown.savings > 0) {
            confirmMsg += ` (節省 ${breakdown.savings} 支！)`;
        }
        if (breakdown.details) {
            confirmMsg += `\n${breakdown.details}`;
        }

        showCustomConfirm('完成任務', confirmMsg, () => {
            const baseXP = task.xp;
            const bonusXP = Math.floor(baseXP * (gameState.comboMultiplier - 1));
            const totalXP = baseXP + bonusXP;

            task.completed = true;
            gameState.tasksCompleted++;
            gameState.totalTasksCompleted++;

            updateCombo(true);
            addXP(totalXP);
            adjustSpoons(-cost);

            renderTasks();
            updateDashboard();

            let message = `您獲得了 ${baseXP} XP！`;
            if (bonusXP > 0) {
                message += `\n🔥 連擊加成 +${bonusXP} XP (${gameState.comboMultiplier.toFixed(1)}x)`;
            }
            message += `\n消耗了 ${cost} 支湯匙`;
            if (breakdown.savings > 0) {
                message += `\n💚 效率加成節省 ${breakdown.savings} 支湯匙！`;
            }
            showCustomAlert('太棒了！', message, 'success');
        });
    } catch (e) {
        logError('completeTask failed', { taskId, error: e.message });
    }
}

export function showAddTaskModal() {
    document.getElementById('addTaskModal').classList.add('active');
}

export function addCustomTask() {
    try {
        const titleInput = document.getElementById('taskTitle');
        const descriptionInput = document.getElementById('taskDescription');
        const energyInput = document.getElementById('taskEnergy');
        const xpInput = document.getElementById('taskXP');

        const title = sanitizeText(titleInput.value, 100);
        const description = sanitizeText(descriptionInput.value, 500);
        const energy = energyInput.value;
        const xp = validateXP(parseInt(xpInput.value, 10));

        if (!title) {
            showCustomAlert('錯誤', '請輸入任務標題', 'error');
            return;
        }

        const newTask = {
            id: Date.now(),
            title,
            description,
            energy,
            xp,
            completed: false
        };

        gameState.tasks.push(newTask);
        renderTasks();
        saveGameState();
        closeModal('addTaskModal');

        titleInput.value = '';
        descriptionInput.value = '';
        xpInput.value = '10';

        showCustomAlert('成功', '任務已新增！', 'success');
    } catch (e) {
        logError('addCustomTask failed', { error: e.message });
        showCustomAlert('錯誤', '新增任務時發生錯誤', 'error');
    }
}

export function estimateTaskCost(task) {
    if (!task) return 0;
    let baseCost = Math.max(1, Math.floor(task.xp / 10));
    let comboDiscount = 1.0;
    if (gameState.currentCombo >= 3) {
        comboDiscount = Math.max(0.7, 1.0 - (gameState.currentCombo * 0.03));
    }
    let energyMultiplier = 1.0;
    if (gameState.energyLevel === 'high') {
        energyMultiplier = 0.85;
    } else if (gameState.energyLevel === 'low') {
        energyMultiplier = 1.15;
    }
    return Math.max(1, Math.floor(baseCost * comboDiscount * energyMultiplier));
}

export function getTaskCostBreakdown(task) {
    if (!task) return { base: 0, final: 0, savings: 0, details: '' };
    const baseCost = Math.max(1, Math.floor(task.xp / 10));
    const finalCost = estimateTaskCost(task);
    const savings = baseCost - finalCost;
    let details = [];
    if (gameState.currentCombo >= 3) {
        const discount = Math.min(30, gameState.currentCombo * 3);
        details.push(`🔥 連擊減免 ${discount}%`);
    }
    if (gameState.energyLevel === 'high') {
        details.push(`⚡ 高能量效率 -15%`);
    } else if (gameState.energyLevel === 'low') {
        details.push(`😓 低能量負擔 +15%`);
    }
    return { base: baseCost, final: finalCost, savings: savings, details: details.join(' ') };
}

export function getAvailableTasksForEnergy(energyLevel) {
    const energyMap = { low: 1, medium: 2, high: 3 };
    const currentEnergyValue = energyMap[energyLevel] || 2;

    return gameState.tasks.filter(task => {
        const taskEnergyValue = energyMap[task.energy] || 2;
        return !task.completed && taskEnergyValue <= currentEnergyValue;
    }).sort((a, b) => {
        const aMatch = energyMap[a.energy] === currentEnergyValue ? 1 : 0;
        const bMatch = energyMap[b.energy] === currentEnergyValue ? 1 : 0;
        if (aMatch !== bMatch) return bMatch - aMatch;
        return a.xp - b.xp;
    });
}
