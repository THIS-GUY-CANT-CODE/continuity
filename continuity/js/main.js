/* ============================================
   CONTINUITY - Main Game Controller
   Initializes everything, handles game flow
   ============================================ */

const Game = {
    // ============================================
    // INITIALIZATION
    // ============================================
    init() {
        // Initialize engine
        Engine.init();
        
        // Setup UI handlers
        this.setupEventListeners();
        
        // Show title screen
        this.showScreen('title-screen');
    },
    
    setupEventListeners() {
        // Start button
        document.getElementById('start-button').addEventListener('click', () => {
            this.startGame();
        });
        
        // End cycle button
        document.getElementById('end-cycle-btn').addEventListener('click', () => {
            this.endCycle();
        });
        
        // Next cycle button (in modal)
        document.getElementById('next-cycle-btn').addEventListener('click', () => {
            this.startNextCycle();
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                Desk.closeDocumentViewer();
            }
        });
    },
    
    // ============================================
    // SCREEN MANAGEMENT
    // ============================================
    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        document.getElementById(screenId).classList.add('active');
    },
    
    // ============================================
    // GAME FLOW
    // ============================================
    startGame() {
        // Reset engine
        Engine.init();
        
        // Show game screen
        this.showScreen('game-screen');
        
        // Initialize desk
        Desk.init();
        
        // Start cycle 1
        this.startCycle(1);
    },
    
    startCycle(cycleNum) {
        const state = Engine.state;
        
        // Get documents for this cycle
        const docs = Story.getDocumentsForCycle(cycleNum);
        
        // Add to mailbox
        for (const doc of docs) {
            Engine.addToMailbox(doc);
        }
        
        // Get cycle info
        const cycleInfo = Story.getCycle(cycleNum);
        
        // Update UI
        UI.updateHUD();
        Desk.render();
        
        // Show cycle hint
        if (cycleInfo && cycleInfo.hint) {
            UI.showMessage(cycleInfo.hint);
        }
        
        // Check for special events
        this.handleCycleEvents(cycleNum);
    },
    
    handleCycleEvents(cycleNum) {
        const events = Story.getEvents(cycleNum);
        
        for (const event of events) {
            switch (event) {
                case 'first_discrepancy':
                    // First time player sees something wrong
                    setTimeout(() => {
                        UI.showMessage('Something seems wrong with this document...', 'warning');
                    }, 2000);
                    break;
                    
                case 'semester_complete':
                    UI.showMessage('Semester 1 complete! Check your results.', 'success');
                    break;
                    
                case 'year1_complete':
                    UI.showMessage('You completed Year 1!', 'success');
                    break;
                    
                case 'summer_discrepancy':
                    setTimeout(() => {
                        UI.showMessage('Work hours don\'t match records...', 'warning');
                    }, 1500);
                    break;
                    
                case 'work_suspended':
                    UI.showMessage('Work authorization suspended. No income.', 'error');
                    break;
                    
                case 'game_end':
                    // Don't end immediately - let player read final documents
                    setTimeout(() => {
                        this.triggerGameOver();
                    }, 5000);
                    break;
            }
        }
    },
    
    endCycle() {
        const state = Engine.state;
        
        // Process end of cycle
        const result = Engine.endCycle();
        
        // Check for game over
        if (result.gameOver) {
            this.triggerGameOver();
            return;
        }
        
        // Show cycle end modal
        this.showCycleEndModal(result.cycleResult);
    },
    
    showCycleEndModal(cycleResult) {
        const state = Engine.state;
        const prevCycle = state.cycle - 1;
        const cycleInfo = Story.getCycle(prevCycle);
        
        // Set cycle number
        document.getElementById('end-cycle-num').textContent = prevCycle;
        
        // Build summary
        let summaryHtml = '';
        
        // Cycle description
        if (cycleInfo) {
            summaryHtml += `<p><em>${cycleInfo.description}</em></p><br>`;
        }
        
        // Financial summary
        if (cycleResult) {
            for (const detail of cycleResult.details) {
                const className = detail.type === 'income' ? 'income' : 'expense';
                const sign = detail.type === 'income' ? '+' : '-';
                summaryHtml += `
                    <div class="summary-item">
                        <span>${detail.label}</span>
                        <span class="${className}">${sign}${detail.amount}</span>
                    </div>
                `;
            }
        }
        
        // Academic progress
        summaryHtml += `
            <div class="summary-item">
                <span>Academic Progress</span>
                <span>${state.academicProgress}%</span>
            </div>
        `;
        
        // Documents remaining
        const unprocessed = state.mailbox.filter(d => d.requiresAction && !d.processed).length +
                          state.folder.filter(d => d.requiresAction && !d.processed).length;
        if (unprocessed > 0) {
            summaryHtml += `
                <div class="summary-item">
                    <span style="color: var(--ui-warning)">Documents requiring action</span>
                    <span style="color: var(--ui-warning)">${unprocessed}</span>
                </div>
            `;
        }
        
        document.getElementById('cycle-summary').innerHTML = summaryHtml;
        
        // Show modal
        document.getElementById('cycle-end-modal').classList.remove('hidden');
    },
    
    startNextCycle() {
        // Hide modal
        document.getElementById('cycle-end-modal').classList.add('hidden');
        
        // Start new cycle
        this.startCycle(Engine.state.cycle);
    },
    
    // ============================================
    // GAME OVER
    // ============================================
    triggerGameOver() {
        const endingData = Engine.getEndingData();
        const endingDesc = Story.getEndingDescription(endingData.endingType, endingData.academicProgress);
        
        // Build game over screen
        let html = `
            <div class="gameover-header">STATUS REPORT</div>
            
            <div class="gameover-stats">
                <div class="gameover-stat">
                    <span>Cycles Completed</span>
                    <span>${endingData.cycle}</span>
                </div>
                <div class="gameover-stat">
                    <span>Documents Processed</span>
                    <span>${endingData.documentsProcessed}</span>
                </div>
                <div class="gameover-stat">
                    <span>Appeals Made</span>
                    <span>${endingData.appeals}</span>
                </div>
                <div class="gameover-stat">
                    <span>Discrepancies Found</span>
                    <span>${endingData.discrepancies}</span>
                </div>
            </div>
            
            <div class="gameover-section">
                <div class="gameover-section-title">ACADEMIC RECORD</div>
                <div class="gameover-stat highlight">
                    <span>Progress</span>
                    <span>${endingData.academicProgress}%</span>
                </div>
                <div class="gameover-stat">
                    <span>Status</span>
                    <span>${endingData.academicStatus}</span>
                </div>
            </div>
            
            <div class="gameover-section">
                <div class="gameover-section-title">FINAL STATUS</div>
                <div class="gameover-status">REMOVED</div>
                <div class="gameover-reason">Reason: Insufficient continuity across records.</div>
            </div>
            
            <div class="gameover-stamp">REMOVED</div>
            
            <div class="gameover-epitaph">${endingData.epitaph}</div>
            
            <div class="gameover-restart">
                <button class="main-button" onclick="Game.startGame()">TRY AGAIN</button>
            </div>
        `;
        
        document.getElementById('gameover-content').innerHTML = html;
        
        // Show game over screen
        this.showScreen('gameover-screen');
    }
};

// ============================================
// UI HELPERS
// ============================================
const UI = {
    messageTimeout: null,
    
    updateHUD() {
        const state = Engine.state;
        
        // Cycle
        document.getElementById('cycle-display').textContent = state.cycle;
        
        // Time
        const timePercent = (state.timeLeft / state.timeMax) * 100;
        const timeBar = document.getElementById('time-bar');
        timeBar.style.width = `${timePercent}%`;
        timeBar.classList.remove('low', 'critical');
        if (timePercent <= 20) {
            timeBar.classList.add('critical');
        } else if (timePercent <= 40) {
            timeBar.classList.add('low');
        }
        document.getElementById('time-display').textContent = Math.floor(state.timeLeft);
        
        // Money
        document.getElementById('money-display').textContent = state.money;
        
        // Academic
        document.getElementById('academic-bar').style.width = `${state.academicProgress}%`;
        document.getElementById('academic-display').textContent = `${state.academicProgress}%`;
        
        // Mailbox count
        document.getElementById('mailbox-count').textContent = state.mailbox.length;
        
        // Folder count
        document.getElementById('folder-count').textContent = 
            `${state.folder.length}/${Engine.constants.FOLDER_MAX}`;
    },
    
    showMessage(text, type = 'info') {
        const msgEl = document.getElementById('game-message');
        msgEl.textContent = text;
        msgEl.className = type;
        
        // Clear after delay (unless it's a hint)
        if (this.messageTimeout) {
            clearTimeout(this.messageTimeout);
        }
        
        this.messageTimeout = setTimeout(() => {
            msgEl.textContent = 'Drag documents to desk to cross-reference. Click to read.';
            msgEl.className = '';
        }, 5000);
    }
};

// Export
window.Game = Game;
window.UI = UI;

// ============================================
// START GAME ON LOAD
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    Game.init();
});
