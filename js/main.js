// js/main.js
import { gameState, saveGameState, loadGameState, validateGameState } from './state.js';
import { updateUI, updateDashboard } from './ui.js';
import { renderTasks, showAddTaskModal, addCustomTask } from './features/taskManager.js';
import { setEnergyLevel, adjustSpoons, resetSpoons } from './features/energyManager.js';
import { closeModal } from './notifications.js';

// Dummy placeholders for features not yet re-implemented
function startBodyScan() { console.log('startBodyScan'); }
function sendAIMessage() { console.log('sendAIMessage'); }
function renderZeitgebers() { console.log('renderZeitgebers'); }

document.addEventListener('DOMContentLoaded', () => {
    console.log("DOM content loaded. Initializing app...");
    loadGameState();
    validateGameState();
    renderTasks();
    // renderZeitgebers(); // Placeholder
    updateUI();
    updateDashboard();
    setupEventListeners();
    console.log("App initialization complete.");
});

function setupEventListeners() {
    console.log("Setting up event listeners...");
    // Tab Navigation
    document.querySelectorAll('.tab-btn').forEach(btn => {
        console.log(`Attaching click listener to tab: ${btn.dataset.tab}`);
        btn.addEventListener('click', () => {
            console.log(`Tab clicked: ${btn.dataset.tab}`);
            changeTab(btn.dataset.tab);
        });
    });

    // Energy Tab
    document.querySelector('.energy-option.high').addEventListener('click', () => setEnergyLevel('high'));
    document.querySelector('.energy-option.medium').addEventListener('click', () => setEnergyLevel('medium'));
    document.querySelector('.energy-option.low').addEventListener('click', () => setEnergyLevel('low'));
    document.querySelector('button.btn-primary:nth-child(1)').addEventListener('click', () => adjustSpoons(-1));
    document.querySelector('button.btn-primary:nth-child(2)').addEventListener('click', () => adjustSpoons(-3));
    document.querySelector('button.btn-secondary:nth-child(1)').addEventListener('click', resetSpoons);
    document.querySelector('button.btn-secondary:nth-child(2)').addEventListener('click', () => adjustSpoons(1));
    document.querySelector('#energy .card button.btn-secondary').addEventListener('click', startBodyScan);

    // Tasks Tab
    document.querySelector('#tasks .btn-secondary').addEventListener('click', showAddTaskModal);
    document.querySelector('#addTaskModal .btn').addEventListener('click', addCustomTask);
    document.querySelector('#addTaskModal .btn-secondary').addEventListener('click', () => closeModal('addTaskModal'));

    // AI Tab
    document.querySelector('#ai .btn').addEventListener('click', sendAIMessage);
    const chatInput = document.getElementById('chatInput');
    if (chatInput) {
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendAIMessage();
            }
        });
    }
}

function changeTab(tabName) {
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(tabName).classList.add('active');

    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
}
