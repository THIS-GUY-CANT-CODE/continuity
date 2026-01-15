/* ============================================
   CONTINUITY - Game Engine
   Pure logic, no UI. Handles all game state.
   ============================================ */

const Engine = {
    // ============================================
    // STATE
    // ============================================
    state: {
        // Time & Cycles
        cycle: 1,
        maxCycles: 24,
        timeLeft: 100,
        timeMax: 100,
        
        // Resources
        money: 200,
        
        // Academic Progress (0-100)
        academicProgress: 0,
        
        // Documents
        mailbox: [],      // Unread documents
        folder: [],       // Carried documents (max 6)
        deskSlot1: null,  // Document on desk for comparison
        deskSlot2: null,  // Document on desk for comparison
        processedDocuments: [], // All processed documents
        
        // Hidden variables (player never sees directly)
        drift: 0,
        exposure: 0,
        locked: false,
        lockCycle: -1,
        
        // Tracking
        documentsReferenced: 0,
        actionsTaken: 0,
        appealsMade: 0,
        discrepanciesFound: 0,
        
        // Player choices (affects later documents)
        chosenAddressFormat: null,  // 'A', 'B', or 'C'
        nameVariant: 'correct',     // 'correct', 'typo1', 'typo2'
        
        // Game status
        gameOver: false,
        endingType: null,  // 'bad', 'medium', 'best'
    },
    
    // ============================================
    // CONSTANTS
    // ============================================
    constants: {
        // Time costs
        TIME_READ_DOCUMENT: 3,
        TIME_PLACE_ON_DESK: 1,
        TIME_CROSS_REFERENCE: 5,
        TIME_CONFIRM: 5,
        TIME_DEFER: 2,
        TIME_APPEAL: 15,
        TIME_SUBMIT: 5,
        
        // Money
        MONEY_WORK_NORMAL: 50,
        MONEY_WORK_SUMMER: 100,
        MONEY_LIVING_COST: 25,
        MONEY_APPEAL_FEE: 30,
        MONEY_RENEWAL_FEE: 40,
        MONEY_YEAR2_FEES: 150,
        
        // Drift costs
        DRIFT_REFERENCE: 0.03,
        DRIFT_ACTION: 0.05,
        DRIFT_APPEAL: 0.10,
        DRIFT_IGNORE: 0.04,
        DRIFT_BACKLOG: 0.02,
        
        // Thresholds
        LOCK_THRESHOLD: 2.0,
        FOLDER_MAX: 6,
    },
    
    // ============================================
    // INITIALIZATION
    // ============================================
    init() {
        this.resetState();
        return this.state;
    },
    
    resetState() {
        this.state = {
            cycle: 1,
            maxCycles: 24,
            timeLeft: 100,
            timeMax: 100,
            money: 200,
            academicProgress: 0,
            mailbox: [],
            folder: [],
            deskSlot1: null,
            deskSlot2: null,
            processedDocuments: [],
            drift: 0,
            exposure: 0,
            locked: false,
            lockCycle: -1,
            documentsReferenced: 0,
            actionsTaken: 0,
            appealsMade: 0,
            discrepanciesFound: 0,
            chosenAddressFormat: null,
            nameVariant: 'correct',
            gameOver: false,
            endingType: null,
        };
    },
    
    // ============================================
    // TIME MANAGEMENT
    // ============================================
    spendTime(amount) {
        if (this.state.timeLeft < amount) {
            return false; // Not enough time
        }
        this.state.timeLeft -= amount;
        return true;
    },
    
    hasTime(amount) {
        return this.state.timeLeft >= amount;
    },
    
    // ============================================
    // MONEY MANAGEMENT
    // ============================================
    spendMoney(amount) {
        if (this.state.money < amount) {
            return false;
        }
        this.state.money -= amount;
        return true;
    },
    
    earnMoney(amount) {
        this.state.money += amount;
    },
    
    // ============================================
    // DOCUMENT MANAGEMENT
    // ============================================
    addToMailbox(document) {
        // Add received cycle info
        document.receivedCycle = this.state.cycle;
        document.isRead = false;
        this.state.mailbox.push(document);
    },
    
    pickupFromMailbox(documentId) {
        if (this.state.folder.length >= this.constants.FOLDER_MAX) {
            return { success: false, reason: 'Folder is full' };
        }
        
        const index = this.state.mailbox.findIndex(d => d.id === documentId);
        if (index === -1) {
            return { success: false, reason: 'Document not found' };
        }
        
        const doc = this.state.mailbox.splice(index, 1)[0];
        this.state.folder.push(doc);
        
        // Add drift for referencing
        this.addDrift(this.constants.DRIFT_REFERENCE);
        this.state.documentsReferenced++;
        
        return { success: true, document: doc };
    },
    
    placeOnDesk(documentId, slot) {
        // Find document in folder
        const index = this.state.folder.findIndex(d => d.id === documentId);
        if (index === -1) {
            return { success: false, reason: 'Document not in folder' };
        }
        
        // Check if slot is valid and empty
        const slotKey = `deskSlot${slot}`;
        if (this.state[slotKey] !== null) {
            return { success: false, reason: 'Slot occupied' };
        }
        
        // Move document
        const doc = this.state.folder.splice(index, 1)[0];
        this.state[slotKey] = doc;
        
        // Cost time
        this.spendTime(this.constants.TIME_PLACE_ON_DESK);
        
        return { success: true };
    },
    
    removeFromDesk(slot) {
        const slotKey = `deskSlot${slot}`;
        const doc = this.state[slotKey];
        
        if (!doc) {
            return { success: false, reason: 'Slot empty' };
        }
        
        if (this.state.folder.length >= this.constants.FOLDER_MAX) {
            return { success: false, reason: 'Folder full' };
        }
        
        this.state[slotKey] = null;
        this.state.folder.push(doc);
        
        return { success: true };
    },
    
    readDocument(documentId) {
        // Find document anywhere
        let doc = this.findDocument(documentId);
        if (!doc) {
            return { success: false, reason: 'Document not found' };
        }
        
        // Mark as read
        doc.isRead = true;
        
        // Cost time
        this.spendTime(this.constants.TIME_READ_DOCUMENT);
        
        // Add exposure
        this.state.exposure += 0.01;
        
        return { success: true, document: doc };
    },
    
    findDocument(documentId) {
        // Search all locations
        let doc = this.state.mailbox.find(d => d.id === documentId);
        if (doc) return doc;
        
        doc = this.state.folder.find(d => d.id === documentId);
        if (doc) return doc;
        
        if (this.state.deskSlot1 && this.state.deskSlot1.id === documentId) {
            return this.state.deskSlot1;
        }
        if (this.state.deskSlot2 && this.state.deskSlot2.id === documentId) {
            return this.state.deskSlot2;
        }
        
        return null;
    },
    
    // ============================================
    // CROSS-REFERENCE
    // ============================================
    crossReference() {
        if (!this.state.deskSlot1 || !this.state.deskSlot2) {
            return { success: false, reason: 'Need two documents on desk' };
        }
        
        if (!this.spendTime(this.constants.TIME_CROSS_REFERENCE)) {
            return { success: false, reason: 'Not enough time' };
        }
        
        const doc1 = this.state.deskSlot1;
        const doc2 = this.state.deskSlot2;
        
        // Compare common fields
        const comparisons = [];
        const fields1 = doc1.fields || {};
        const fields2 = doc2.fields || {};
        
        // Fields to compare
        const compareFields = ['Name', 'NAME', 'Address', 'ADDRESS', 'ID', 'Student ID', 'Status', 'STATUS'];
        
        for (const field of compareFields) {
            const val1 = this.getFieldValue(fields1, field);
            const val2 = this.getFieldValue(fields2, field);
            
            if (val1 && val2) {
                const match = this.valuesMatch(val1, val2);
                comparisons.push({
                    field: field,
                    value1: val1,
                    value2: val2,
                    match: match
                });
                
                if (!match) {
                    this.state.discrepanciesFound++;
                }
            }
        }
        
        // Add drift for cross-referencing
        this.addDrift(this.constants.DRIFT_REFERENCE);
        this.state.documentsReferenced++;
        
        return { success: true, comparisons: comparisons };
    },
    
    getFieldValue(fields, fieldName) {
        // Case-insensitive field lookup
        for (const key in fields) {
            if (key.toLowerCase() === fieldName.toLowerCase()) {
                return fields[key];
            }
        }
        return null;
    },
    
    valuesMatch(val1, val2) {
        // Normalize and compare
        const norm1 = String(val1).toLowerCase().trim();
        const norm2 = String(val2).toLowerCase().trim();
        return norm1 === norm2;
    },
    
    // ============================================
    // DOCUMENT ACTIONS
    // ============================================
    confirmDocument(documentId, choice = null) {
        const doc = this.findDocument(documentId);
        if (!doc || !doc.requiresAction) {
            return { success: false, reason: 'Cannot confirm this document' };
        }
        
        if (!this.spendTime(this.constants.TIME_CONFIRM)) {
            return { success: false, reason: 'Not enough time' };
        }
        
        // Store choice if applicable
        if (doc.actionType === 'address_select' && choice) {
            this.state.chosenAddressFormat = choice;
        }
        
        // Mark as processed
        doc.requiresAction = false;
        doc.processed = true;
        doc.processedAction = 'confirmed';
        doc.processedCycle = this.state.cycle;
        
        // Add drift
        this.addDrift(this.constants.DRIFT_ACTION);
        this.state.actionsTaken++;
        
        return { success: true };
    },
    
    deferDocument(documentId) {
        const doc = this.findDocument(documentId);
        if (!doc || !doc.requiresAction) {
            return { success: false, reason: 'Cannot defer this document' };
        }
        
        if (!this.spendTime(this.constants.TIME_DEFER)) {
            return { success: false, reason: 'Not enough time' };
        }
        
        // Mark as deferred (still requires action)
        doc.deferred = true;
        doc.deferredCycle = this.state.cycle;
        
        // Small drift for deferring
        this.addDrift(this.constants.DRIFT_ACTION * 0.5);
        
        return { success: true };
    },
    
    appealDocument(documentId) {
        const doc = this.findDocument(documentId);
        if (!doc || !doc.requiresAction) {
            return { success: false, reason: 'Cannot appeal this document' };
        }
        
        // Check money
        if (!this.spendMoney(this.constants.MONEY_APPEAL_FEE)) {
            return { success: false, reason: 'Not enough money for appeal fee' };
        }
        
        if (!this.spendTime(this.constants.TIME_APPEAL)) {
            // Refund money if time fails
            this.earnMoney(this.constants.MONEY_APPEAL_FEE);
            return { success: false, reason: 'Not enough time' };
        }
        
        // Mark as appealed
        doc.requiresAction = false;
        doc.processed = true;
        doc.processedAction = 'appealed';
        doc.processedCycle = this.state.cycle;
        
        // Heavy drift for appeals
        this.addDrift(this.constants.DRIFT_APPEAL);
        this.state.appealsMade++;
        this.state.actionsTaken++;
        
        return { success: true };
    },
    
    // ============================================
    // DRIFT SYSTEM
    // ============================================
    addDrift(amount) {
        // Exposure multiplies drift
        const multiplier = 1 + (this.state.exposure * 0.5);
        this.state.drift += amount * multiplier;
    },
    
    calculateCycleEndDrift() {
        // Backlog pressure
        const backlogDrift = this.state.mailbox.length * this.constants.DRIFT_BACKLOG;
        
        // Unprocessed documents with required actions
        let unprocessedCount = 0;
        for (const doc of [...this.state.mailbox, ...this.state.folder]) {
            if (doc.requiresAction && !doc.processed) {
                unprocessedCount++;
            }
        }
        const ignoreDrift = unprocessedCount * this.constants.DRIFT_IGNORE;
        
        this.addDrift(backlogDrift + ignoreDrift);
    },
    
    checkLock() {
        if (!this.state.locked && this.state.drift >= this.constants.LOCK_THRESHOLD) {
            this.state.locked = true;
            this.state.lockCycle = this.state.cycle;
            return true;
        }
        return false;
    },
    
    // ============================================
    // CYCLE MANAGEMENT
    // ============================================
    endCycle() {
        // Calculate end-of-cycle drift
        this.calculateCycleEndDrift();
        
        // Check for lock
        this.checkLock();
        
        // Check for game over (LOCK + 2 cycles)
        if (this.state.locked && this.state.cycle >= this.state.lockCycle + 2) {
            this.triggerGameOver();
            return { gameOver: true };
        }
        
        // Calculate income/expenses
        const cycleResult = this.processCycleFinances();
        
        // Update academic progress (automatic small gain for being enrolled)
        if (this.state.cycle <= 12) {
            this.state.academicProgress += 2; // Year 1
        } else if (this.state.cycle >= 16) {
            this.state.academicProgress += 2; // Year 2
        }
        
        // Cap academic progress
        this.state.academicProgress = Math.min(100, this.state.academicProgress);
        
        // Advance cycle
        this.state.cycle++;
        this.state.timeLeft = this.state.timeMax;
        
        // Check if reached max cycles
        if (this.state.cycle > this.state.maxCycles) {
            this.triggerGameOver();
            return { gameOver: true, cycleResult };
        }
        
        return { gameOver: false, cycleResult };
    },
    
    processCycleFinances() {
        const result = {
            income: 0,
            expenses: 0,
            details: []
        };
        
        // Living cost
        this.state.money -= this.constants.MONEY_LIVING_COST;
        result.expenses += this.constants.MONEY_LIVING_COST;
        result.details.push({ type: 'expense', label: 'Living costs', amount: this.constants.MONEY_LIVING_COST });
        
        // Work income (if work permit valid - simplified, assume valid unless suspended)
        const isSummer = this.state.cycle >= 13 && this.state.cycle <= 15;
        const workSuspended = this.state.cycle >= 21; // Suspended in final stretch
        
        if (!workSuspended) {
            const workIncome = isSummer ? this.constants.MONEY_WORK_SUMMER : this.constants.MONEY_WORK_NORMAL;
            this.state.money += workIncome;
            result.income += workIncome;
            result.details.push({ type: 'income', label: isSummer ? 'Summer work' : 'Part-time work', amount: workIncome });
        }
        
        return result;
    },
    
    // ============================================
    // ACADEMIC ACTIONS
    // ============================================
    attendClass() {
        const timeCost = 20;
        if (!this.spendTime(timeCost)) {
            return { success: false, reason: 'Not enough time' };
        }
        
        this.state.academicProgress = Math.min(100, this.state.academicProgress + 8);
        this.state.exposure += 0.01; // Small exposure for participating
        
        return { success: true, progress: this.state.academicProgress };
    },
    
    study() {
        const timeCost = 15;
        if (!this.spendTime(timeCost)) {
            return { success: false, reason: 'Not enough time' };
        }
        
        this.state.academicProgress = Math.min(100, this.state.academicProgress + 5);
        
        return { success: true, progress: this.state.academicProgress };
    },
    
    // ============================================
    // GAME OVER
    // ============================================
    triggerGameOver() {
        this.state.gameOver = true;
        
        // Determine ending type based on cycle
        if (this.state.cycle <= 16) {
            this.state.endingType = 'bad';
        } else if (this.state.cycle <= 20) {
            this.state.endingType = 'medium';
        } else {
            this.state.endingType = 'best';
        }
    },
    
    getEndingData() {
        const academicStatus = this.getAcademicStatus();
        const cycleDescription = this.getCycleDescription();
        
        return {
            cycle: this.state.cycle,
            endingType: this.state.endingType,
            academicProgress: this.state.academicProgress,
            academicStatus: academicStatus,
            money: this.state.money,
            documentsProcessed: this.state.processedDocuments.length + this.state.actionsTaken,
            appeals: this.state.appealsMade,
            discrepancies: this.state.discrepanciesFound,
            drift: this.state.drift,
            cycleDescription: cycleDescription,
            epitaph: this.getEpitaph()
        };
    },
    
    getAcademicStatus() {
        if (this.state.academicProgress >= 100) {
            return 'COMPLETED';
        } else if (this.state.academicProgress >= 75) {
            return `${this.state.academicProgress}% - Nearly Complete`;
        } else if (this.state.academicProgress >= 50) {
            return `${this.state.academicProgress}% - In Progress`;
        } else {
            return `${this.state.academicProgress}% - Early Stage`;
        }
    },
    
    getCycleDescription() {
        const cycle = this.state.cycle;
        if (cycle <= 6) return 'Year 1, Semester 1';
        if (cycle <= 12) return 'Year 1, Semester 2';
        if (cycle <= 15) return 'Summer Period';
        if (cycle <= 20) return 'Year 2, Semester 1';
        return 'Year 2, Semester 2';
    },
    
    getEpitaph() {
        const progress = this.state.academicProgress;
        const cycle = this.state.cycle;
        
        if (progress >= 100 && cycle >= 23) {
            return 'The graduation ceremony is in two weeks. You will not attend.';
        } else if (progress >= 95) {
            return 'You were weeks away from completing your degree. It did not matter.';
        } else if (progress >= 75) {
            return 'You were on track to complete your studies. It did not matter.';
        } else if (cycle <= 15 && progress >= 40) {
            return 'You completed your first year. You were not permitted to begin your second.';
        } else if (progress >= 50) {
            return 'You were making progress. It was not enough.';
        } else {
            return 'Your studies were interrupted. The system continued without you.';
        }
    },
    
    // ============================================
    // STATE GETTERS
    // ============================================
    getState() {
        return { ...this.state };
    },
    
    getVisibleState() {
        // Return only what player should see
        return {
            cycle: this.state.cycle,
            maxCycles: this.state.maxCycles,
            timeLeft: this.state.timeLeft,
            timeMax: this.state.timeMax,
            money: this.state.money,
            academicProgress: this.state.academicProgress,
            mailboxCount: this.state.mailbox.length,
            folderCount: this.state.folder.length,
            folderMax: this.constants.FOLDER_MAX,
            deskSlot1Occupied: this.state.deskSlot1 !== null,
            deskSlot2Occupied: this.state.deskSlot2 !== null,
        };
    },
    
    // For debugging
    getDebugState() {
        return {
            drift: this.state.drift.toFixed(3),
            exposure: this.state.exposure.toFixed(3),
            locked: this.state.locked,
            lockCycle: this.state.lockCycle,
        };
    }
};

// Export for use in other files
window.Engine = Engine;
