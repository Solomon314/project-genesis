// js/notifications.js
import { sanitizeText, logError } from './utils.js';

export function closeModal(modalId) {
    try {
        const modal = document.getElementById(modalId);
        if (modal) modal.classList.remove('active');
        else logError('Modal not found', { modalId });
    } catch (e) {
        logError('closeModal failed', { modalId, error: e.message });
    }
}

export function showCustomAlert(title, message, type = 'info') {
    try {
        const colors = { success: 'var(--success)', error: 'var(--energy-low)', warning: 'var(--warning)', info: 'var(--accent-primary)' };
        const safeTitle = sanitizeText(title, 100);
        const safeMessage = sanitizeText(message, 1000);
        const color = colors[type] || colors.info;
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.innerHTML = `
            <div class="modal-content">
                <div style="text-align: center;">
                    <h2 style="color: ${color}; margin-bottom: 20px;">${safeTitle}</h2>
                    <p style="color: var(--text-secondary); white-space: pre-line; line-height: 1.6;">${safeMessage}</p>
                    <button class="btn" style="margin-top: 20px;">確定</button>
                </div>
            </div>`;

        const existingModals = document.querySelectorAll('.modal');
        if (existingModals.length > 3) existingModals[0].remove();

        document.body.appendChild(modal);
        modal.querySelector('.btn').addEventListener('click', () => modal.remove());

    } catch (e) {
        logError('showCustomAlert failed', { title, message, type, error: e.message });
    }
}

export function showCustomConfirm(title, message, onConfirm) {
    try {
        if (typeof onConfirm !== 'function') {
            logError('showCustomConfirm: onConfirm is not a function');
            return;
        }
        const safeTitle = sanitizeText(title, 100);
        const safeMessage = sanitizeText(message, 1000);
        const modal = document.createElement('div');
        modal.className = 'modal active';

        modal.innerHTML = `
            <div class="modal-content">
                <div style="text-align: center;">
                    <h2 style="color: var(--accent-primary); margin-bottom: 20px;">${safeTitle}</h2>
                    <p style="color: var(--text-secondary); white-space: pre-line; line-height: 1.6; margin-bottom: 30px;">${safeMessage}</p>
                    <div style="display: flex; gap: 10px; justify-content: center; flex-wrap: wrap;">
                        <button class="btn btn-secondary">取消</button>
                        <button class="btn">確定</button>
                    </div>
                </div>
            </div>`;

        document.body.appendChild(modal);

        modal.querySelector('.btn-secondary').addEventListener('click', () => modal.remove());
        modal.querySelector('.btn').addEventListener('click', () => {
            try {
                onConfirm();
            } catch (e) {
                logError('Confirm callback failed', { error: e.message });
            } finally {
                modal.remove();
            }
        });

    } catch (e) {
        logError('showCustomConfirm failed', { title, message, error: e.message });
    }
}
