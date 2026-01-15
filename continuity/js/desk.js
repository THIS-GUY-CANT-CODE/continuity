/* ============================================
   CONTINUITY - Desk Interactions
   Drag & drop, cross-reference, document viewing
   ============================================ */

const Desk = {
    // State
    selectedDocument: null,
    draggedDocument: null,
    draggedFrom: null,
    
    // ============================================
    // INITIALIZATION
    // ============================================
    init() {
        this.setupDragAndDrop();
        this.setupDocumentViewer();
        this.render();
    },
    
    // ============================================
    // DRAG AND DROP
    // ============================================
    setupDragAndDrop() {
        // Desk slots as drop targets
        document.querySelectorAll('.desk-slot').forEach(slot => {
            slot.addEventListener('dragover', (e) => this.onDragOver(e));
            slot.addEventListener('dragleave', (e) => this.onDragLeave(e));
            slot.addEventListener('drop', (e) => this.onDrop(e, 'desk', slot.dataset.slot));
        });
        
        // Mailbox as source and drop target
        const mailbox = document.getElementById('mailbox-documents');
        mailbox.addEventListener('dragover', (e) => this.onDragOver(e));
        mailbox.addEventListener('drop', (e) => this.onDrop(e, 'mailbox'));
        
        // Folder as source and drop target
        const folder = document.getElementById('folder-documents');
        folder.addEventListener('dragover', (e) => this.onDragOver(e));
        folder.addEventListener('drop', (e) => this.onDrop(e, 'folder'));
    },
    
    onDragStart(e, docId, from) {
        this.draggedDocument = docId;
        this.draggedFrom = from;
        e.target.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', docId);
    },
    
    onDragEnd(e) {
        e.target.classList.remove('dragging');
        document.querySelectorAll('.drag-over').forEach(el => {
            el.classList.remove('drag-over');
        });
        this.draggedDocument = null;
        this.draggedFrom = null;
    },
    
    onDragOver(e) {
        e.preventDefault();
        e.currentTarget.classList.add('drag-over');
    },
    
    onDragLeave(e) {
        e.currentTarget.classList.remove('drag-over');
    },
    
    onDrop(e, targetZone, slotNum = null) {
        e.preventDefault();
        e.currentTarget.classList.remove('drag-over');
        
        const docId = e.dataTransfer.getData('text/plain') || this.draggedDocument;
        if (!docId) return;
        
        // Handle the drop based on source and target
        this.moveDocument(docId, this.draggedFrom, targetZone, slotNum);
    },
    
    // ============================================
    // DOCUMENT MOVEMENT
    // ============================================
    moveDocument(docId, from, to, slotNum = null) {
        const state = Engine.state;
        
        // Mailbox to Folder
        if (from === 'mailbox' && to === 'folder') {
            const result = Engine.pickupFromMailbox(docId);
            if (!result.success) {
                UI.showMessage(result.reason, 'error');
                return;
            }
            UI.showMessage('Document added to folder');
        }
        
        // Folder to Desk
        else if (from === 'folder' && to === 'desk' && slotNum) {
            const result = Engine.placeOnDesk(docId, slotNum);
            if (!result.success) {
                UI.showMessage(result.reason, 'error');
                return;
            }
            UI.showMessage('Document placed on desk');
            
            // Auto cross-reference if both slots filled
            if (state.deskSlot1 && state.deskSlot2) {
                setTimeout(() => this.performCrossReference(), 500);
            }
        }
        
        // Desk to Folder
        else if (from === 'desk' && to === 'folder') {
            // Find which slot
            const slot = state.deskSlot1?.id === docId ? 1 : 
                         state.deskSlot2?.id === docId ? 2 : null;
            if (slot) {
                const result = Engine.removeFromDesk(slot);
                if (!result.success) {
                    UI.showMessage(result.reason, 'error');
                    return;
                }
            }
        }
        
        // Re-render
        this.render();
        UI.updateHUD();
    },
    
    // ============================================
    // CROSS-REFERENCE
    // ============================================
    performCrossReference() {
        const result = Engine.crossReference();
        
        if (!result.success) {
            UI.showMessage(result.reason, 'error');
            return;
        }
        
        // Display comparison results
        const resultDiv = document.getElementById('comparison-result');
        resultDiv.classList.remove('hidden');
        
        let html = '<strong>Cross-Reference Results:</strong><br><br>';
        
        if (result.comparisons.length === 0) {
            html += '<em>No common fields to compare.</em>';
        } else {
            for (const comp of result.comparisons) {
                const matchClass = comp.match ? 'match' : 'mismatch';
                const matchText = comp.match ? '✓ MATCH' : '✗ MISMATCH';
                html += `
                    <div style="margin-bottom: 8px;">
                        <strong>${comp.field}:</strong><br>
                        Doc 1: ${comp.value1}<br>
                        Doc 2: ${comp.value2}<br>
                        <span class="${matchClass}">${matchText}</span>
                    </div>
                `;
            }
        }
        
        resultDiv.innerHTML = html;
        
        // Update HUD
        UI.updateHUD();
    },
    
    clearCrossReference() {
        const resultDiv = document.getElementById('comparison-result');
        resultDiv.classList.add('hidden');
        resultDiv.innerHTML = '';
    },
    
    // ============================================
    // DOCUMENT VIEWER
    // ============================================
    setupDocumentViewer() {
        // Close button
        document.getElementById('doc-close').addEventListener('click', () => {
            this.closeDocumentViewer();
        });
        
        // Click outside to close
        document.getElementById('document-viewer').addEventListener('click', (e) => {
            if (e.target.id === 'document-viewer') {
                this.closeDocumentViewer();
            }
        });
    },
    
    openDocumentViewer(docId) {
        // Read the document (costs time)
        const result = Engine.readDocument(docId);
        if (!result.success) {
            UI.showMessage(result.reason, 'error');
            return;
        }
        
        const doc = result.document;
        this.selectedDocument = doc;
        
        // Populate viewer
        document.getElementById('doc-issuer').textContent = doc.issuer || '';
        document.getElementById('doc-title').textContent = doc.title;
        document.getElementById('doc-reference').textContent = `Ref: ${doc.reference || 'N/A'}`;
        document.getElementById('doc-content').textContent = doc.content || '';
        
        // Fields
        const fieldsDiv = document.getElementById('doc-fields');
        if (doc.fields && Object.keys(doc.fields).length > 0) {
            let fieldsHtml = '';
            for (const [key, value] of Object.entries(doc.fields)) {
                fieldsHtml += `
                    <div class="doc-field">
                        <span class="doc-field-label">${key}</span>
                        <span class="doc-field-value">${value}</span>
                    </div>
                `;
            }
            fieldsDiv.innerHTML = fieldsHtml;
            fieldsDiv.style.display = 'block';
        } else {
            fieldsDiv.style.display = 'none';
        }
        
        // Stamps
        const stampsDiv = document.getElementById('doc-stamps');
        if (doc.stamps && doc.stamps.length > 0) {
            let stampsHtml = '';
            for (const stamp of doc.stamps) {
                stampsHtml += `<span class="stamp stamp-${stamp}">${stamp.toUpperCase()}</span>`;
            }
            stampsDiv.innerHTML = stampsHtml;
            stampsDiv.style.display = 'flex';
        } else {
            stampsDiv.style.display = 'none';
        }
        
        // Actions
        const actionsDiv = document.getElementById('doc-actions');
        if (doc.requiresAction && !doc.processed) {
            let actionsHtml = '';
            
            if (doc.actionOptions) {
                for (const option of doc.actionOptions) {
                    // Determine button type
                    let btnClass = 'confirm';
                    if (option.includes('DISPUTE') || option.includes('APPEAL')) {
                        btnClass = 'appeal';
                    } else if (option.includes('DEFER') || option.includes('EXTENSION')) {
                        btnClass = 'defer';
                    }
                    
                    // Check if action has cost
                    let costText = '';
                    if (doc.actionCost) {
                        costText = ` (${doc.actionCost} units)`;
                    }
                    if (option.includes('APPEAL') || option.includes('DISPUTE')) {
                        costText = ' (30 units)';
                    }
                    
                    actionsHtml += `
                        <button class="doc-action-btn ${btnClass}" 
                                data-action="${option}" 
                                data-cost="${doc.actionCost || 0}">
                            ${option}${costText}
                        </button>
                    `;
                }
            }
            
            actionsDiv.innerHTML = actionsHtml;
            actionsDiv.style.display = 'flex';
            
            // Add event listeners
            actionsDiv.querySelectorAll('.doc-action-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    this.handleDocumentAction(doc.id, btn.dataset.action);
                });
            });
        } else {
            actionsDiv.style.display = 'none';
        }
        
        // Show viewer
        document.getElementById('document-viewer').classList.remove('hidden');
        
        // Update HUD
        UI.updateHUD();
    },
    
    closeDocumentViewer() {
        document.getElementById('document-viewer').classList.add('hidden');
        this.selectedDocument = null;
    },
    
    // ============================================
    // DOCUMENT ACTIONS
    // ============================================
    handleDocumentAction(docId, action) {
        let result;
        
        // Determine action type
        if (action.includes('DISPUTE') || action.includes('APPEAL')) {
            result = Engine.appealDocument(docId);
        } else if (action.includes('DEFER') || action.includes('EXTENSION')) {
            result = Engine.deferDocument(docId);
        } else {
            // For address selection, pass the choice
            let choice = null;
            if (action.includes('FORMAT A') || action.includes('USE PREVIOUS') || action.includes('ARCHIVE')) {
                choice = 'A';
            } else if (action.includes('FORMAT B') || action.includes('USE ARCHIVE') || action.includes('SYSTEM')) {
                choice = 'B';
            } else if (action.includes('FORMAT C') || action.includes('USE WORK') || action.includes('REGISTRATION')) {
                choice = 'C';
            }
            result = Engine.confirmDocument(docId, choice);
        }
        
        if (!result.success) {
            UI.showMessage(result.reason, 'error');
            return;
        }
        
        // Show success
        UI.showMessage('Action completed');
        
        // Close viewer and re-render
        this.closeDocumentViewer();
        this.render();
        UI.updateHUD();
    },
    
    // ============================================
    // RENDERING
    // ============================================
    render() {
        this.renderMailbox();
        this.renderFolder();
        this.renderDeskSlots();
    },
    
    renderMailbox() {
        const container = document.getElementById('mailbox-documents');
        const countEl = document.getElementById('mailbox-count');
        const state = Engine.state;
        
        container.innerHTML = '';
        countEl.textContent = state.mailbox.length;
        
        for (const doc of state.mailbox) {
            const card = Documents.createDocumentCard(doc);
            
            // Add drag events
            card.addEventListener('dragstart', (e) => this.onDragStart(e, doc.id, 'mailbox'));
            card.addEventListener('dragend', (e) => this.onDragEnd(e));
            
            // Add click to view
            card.addEventListener('click', () => this.openDocumentViewer(doc.id));
            
            container.appendChild(card);
        }
    },
    
    renderFolder() {
        const container = document.getElementById('folder-documents');
        const countEl = document.getElementById('folder-count');
        const state = Engine.state;
        
        container.innerHTML = '';
        countEl.textContent = `${state.folder.length}/${Engine.constants.FOLDER_MAX}`;
        
        for (const doc of state.folder) {
            const card = Documents.createDocumentCard(doc);
            
            // Add drag events
            card.addEventListener('dragstart', (e) => this.onDragStart(e, doc.id, 'folder'));
            card.addEventListener('dragend', (e) => this.onDragEnd(e));
            
            // Add click to view
            card.addEventListener('click', () => this.openDocumentViewer(doc.id));
            
            container.appendChild(card);
        }
    },
    
    renderDeskSlots() {
        const state = Engine.state;
        
        // Slot 1
        const slot1 = document.getElementById('desk-slot-1');
        slot1.innerHTML = '<span class="slot-label">Document 1</span>';
        slot1.classList.remove('occupied');
        
        if (state.deskSlot1) {
            slot1.classList.add('occupied');
            const card = Documents.createMiniDocumentView(state.deskSlot1);
            card.addEventListener('click', () => this.openDocumentViewer(state.deskSlot1.id));
            card.draggable = true;
            card.addEventListener('dragstart', (e) => this.onDragStart(e, state.deskSlot1.id, 'desk'));
            card.addEventListener('dragend', (e) => this.onDragEnd(e));
            slot1.appendChild(card);
        }
        
        // Slot 2
        const slot2 = document.getElementById('desk-slot-2');
        slot2.innerHTML = '<span class="slot-label">Document 2</span>';
        slot2.classList.remove('occupied');
        
        if (state.deskSlot2) {
            slot2.classList.add('occupied');
            const card = Documents.createMiniDocumentView(state.deskSlot2);
            card.addEventListener('click', () => this.openDocumentViewer(state.deskSlot2.id));
            card.draggable = true;
            card.addEventListener('dragstart', (e) => this.onDragStart(e, state.deskSlot2.id, 'desk'));
            card.addEventListener('dragend', (e) => this.onDragEnd(e));
            slot2.appendChild(card);
        }
        
        // Clear cross-reference if either slot empty
        if (!state.deskSlot1 || !state.deskSlot2) {
            this.clearCrossReference();
        }
    }
};

// Export
window.Desk = Desk;
