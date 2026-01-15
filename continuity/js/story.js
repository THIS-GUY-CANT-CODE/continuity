/* ============================================
   CONTINUITY - Story Progression
   Defines what happens each cycle
   ============================================ */

const Story = {
    // ============================================
    // CYCLE DEFINITIONS
    // ============================================
    cycles: {
        1: {
            name: 'Arrival',
            period: 'Year 1, Semester 1',
            description: 'Your first day. Everything seems manageable.',
            documents: ['A01', 'A02', 'B01', 'C01', 'E01'],
            academicGain: 0,
            events: [],
            hint: 'Read each document carefully. Confirm your address format.'
        },
        
        2: {
            name: 'Getting Started',
            period: 'Year 1, Semester 1',
            description: 'Time to apply for work authorization.',
            documents: ['B02', 'C02', 'D01', 'E02'],
            academicGain: 5,
            events: [],
            hint: 'Submit your work application. Check your address was registered correctly.'
        },
        
        3: {
            name: 'First Success',
            period: 'Year 1, Semester 1',
            description: 'Your work permit arrives.',
            documents: ['A03', 'D02'],
            academicGain: 5,
            events: ['work_permit_received'],
            hint: 'Good news! Compare your work permit to your application.'
        },
        
        4: {
            name: 'First Cracks',
            period: 'Year 1, Semester 1',
            description: 'Something is wrong with your name.',
            documents: ['A04', 'C03'],
            academicGain: 5,
            events: ['first_discrepancy'],
            hint: 'Cross-reference the name verification with your enrollment.'
        },
        
        5: {
            name: 'Complications',
            period: 'Year 1, Semester 1',
            description: 'Now your address has problems too.',
            documents: ['B03'],
            academicGain: 5,
            events: [],
            hint: 'Compare the address records. They don\'t match.'
        },
        
        6: {
            name: 'End of Semester 1',
            period: 'Year 1, Semester 1',
            description: 'You passed! But corrections created new problems.',
            documents: ['A05', 'B04', 'C04', 'D03'],
            academicGain: 5,
            events: ['semester_complete'],
            hint: 'Renew your work permit before it expires!'
        },
        
        7: {
            name: 'Fresh Start?',
            period: 'Year 1, Semester 2',
            description: 'New semester. Old problems.',
            documents: ['C05', 'D04', 'E03'],
            academicGain: 5,
            events: [],
            hint: 'Pay your balance. Check your renewed permit - notice anything?'
        },
        
        8: {
            name: 'The Review',
            period: 'Year 1, Semester 2',
            description: 'The system is watching.',
            documents: ['A06', 'B05', 'E04'],
            academicGain: 5,
            events: ['status_review'],
            hint: 'A status review. What documents do they need?'
        },
        
        9: {
            name: 'Temporary Relief',
            period: 'Year 1, Semester 2',
            description: 'Review passed. For now.',
            documents: ['A07', 'B06'],
            academicGain: 5,
            events: [],
            hint: 'Check your renewed documents. The names match... do they?'
        },
        
        10: {
            name: 'Routine',
            period: 'Year 1, Semester 2',
            description: 'Normal life. Ticking clock.',
            documents: ['F01'],
            academicGain: 5,
            events: [],
            hint: 'A quiet cycle. Keep making progress.'
        },
        
        11: {
            name: 'Pressure Returns',
            period: 'Year 1, Semester 2',
            description: 'Multiple demands at once.',
            documents: ['F01', 'E03'],
            academicGain: 5,
            events: [],
            hint: 'Too much to do. Prioritize.'
        },
        
        12: {
            name: 'Year 1 Complete!',
            period: 'Year 1, Semester 2',
            description: 'You finished Year 1!',
            documents: ['C06', 'B07'],
            academicGain: 5,
            events: ['year1_complete'],
            hint: 'Congratulations! But what\'s this summer form about?'
        },
        
        13: {
            name: 'Summer Begins',
            period: 'Summer Period',
            description: 'Year 1 certificate. Freedom?',
            documents: ['C07', 'A08', 'D05'],
            academicGain: 0,
            events: ['summer_start'],
            hint: 'Your Year 1 certificate is beautiful. Keep it safe.'
        },
        
        14: {
            name: 'Summer Work',
            period: 'Summer Period',
            description: 'Working hard. Records say too hard.',
            documents: ['D06', 'B08'],
            academicGain: 0,
            events: ['summer_discrepancy'],
            hint: 'Hours discrepancy. But you worked what they said...'
        },
        
        15: {
            name: 'Summer End',
            period: 'Summer Period',
            description: 'Summer concludes. Reviews pending.',
            documents: ['F02'],
            academicGain: 0,
            events: ['first_lock_check'],
            hint: 'Records alignment. What does that mean?'
        },
        
        16: {
            name: 'New Year, New Hope',
            period: 'Year 2, Semester 1',
            description: 'Year 2 begins. Fresh start with old baggage.',
            documents: ['A09', 'C08', 'B09', 'D07', 'E06'],
            academicGain: 5,
            events: ['year2_start'],
            hint: 'Year 2! So much to pay. So many forms.'
        },
        
        17: {
            name: 'Building',
            period: 'Year 2, Semester 1',
            description: 'Momentum. Routine.',
            documents: ['C09'],
            academicGain: 5,
            events: [],
            hint: 'Keep going. You\'re 50% done with your degree.'
        },
        
        18: {
            name: 'Strain',
            period: 'Year 2, Semester 1',
            description: 'Financial pressure.',
            documents: ['E07', 'F01'],
            academicGain: 5,
            events: [],
            hint: 'Payment plan might help.'
        },
        
        19: {
            name: 'The Reckoning Begins',
            period: 'Year 2, Semester 1',
            description: 'Past catches up.',
            documents: ['A10', 'D08'],
            academicGain: 5,
            events: ['alignment_notice'],
            hint: 'Three name variants. Which is you?'
        },
        
        20: {
            name: 'Crossroads',
            period: 'Year 2, Semester 1',
            description: '75% done. Falling apart.',
            documents: ['B10', 'C10'],
            academicGain: 5,
            events: ['address_impossible'],
            hint: 'Three addresses. Pick one. All are wrong.'
        },
        
        21: {
            name: 'The Noose Tightens',
            period: 'Year 2, Semester 2',
            description: 'Work suspended. Waiting.',
            documents: ['D09', 'F02'],
            academicGain: 5,
            events: ['work_suspended'],
            hint: 'Cannot work. Money finite. Almost there.'
        },
        
        22: {
            name: 'The Decision',
            period: 'Year 2, Semester 2',
            description: 'Final review. Almost graduated.',
            documents: ['A11', 'C11', 'E08'],
            academicGain: 5,
            events: ['final_review'],
            hint: 'Graduation in 4 weeks. Final review pending.'
        },
        
        23: {
            name: 'The Last Normal Day',
            period: 'Year 2, Semester 2',
            description: 'Your transcript. Beautiful. Useless.',
            documents: ['C12'],
            academicGain: 5,
            events: ['transcript_received'],
            hint: 'Your complete academic record. B+. 2:1 Honours.'
        },
        
        24: {
            name: 'Removal',
            period: 'Year 2, Semester 2',
            description: 'Processing concluded.',
            documents: ['A12', 'F03'],
            academicGain: 0,
            events: ['game_end'],
            hint: ''
        }
    },
    
    // ============================================
    // METHODS
    // ============================================
    
    // Get cycle info
    getCycle(cycleNum) {
        return this.cycles[cycleNum] || null;
    },
    
    // Get documents for a cycle
    getDocumentsForCycle(cycleNum) {
        const cycle = this.cycles[cycleNum];
        if (!cycle) return [];
        
        const docs = [];
        for (const docId of cycle.documents) {
            const doc = Documents.getDocument(docId);
            if (doc) {
                // Apply any state-based modifications
                this.applyDocumentModifications(doc, cycleNum);
                docs.push(doc);
            }
        }
        return docs;
    },
    
    // Modify documents based on game state
    applyDocumentModifications(doc, cycle) {
        const state = Engine.state;
        
        // Apply name variant based on game progression
        if (cycle >= 5 && doc.fields) {
            for (const key in doc.fields) {
                if (doc.fields[key] === 'YOUR NAME') {
                    // Name gets progressively more wrong
                    if (cycle >= 12) {
                        doc.fields[key] = 'YOUR NAEM';
                    } else if (cycle >= 5) {
                        doc.fields[key] = 'YOUR NANE';
                    }
                }
            }
        }
        
        // Apply chosen address format in B02
        if (doc.id === 'B02' && state.chosenAddressFormat) {
            // Always shows Format B regardless of choice (first trap)
            doc.fields['Address'] = '14 Northfield Ln., 3B';
        }
        
        // Make reference numbers unique per game
        if (doc.reference && doc.reference.includes('XXXX')) {
            doc.reference = doc.reference.replace('XXXX', String(Math.floor(Math.random() * 9000) + 1000));
        }
    },
    
    // Get period description
    getPeriod(cycleNum) {
        if (cycleNum <= 6) return 'Year 1, Semester 1';
        if (cycleNum <= 12) return 'Year 1, Semester 2';
        if (cycleNum <= 15) return 'Summer Period';
        if (cycleNum <= 20) return 'Year 2, Semester 1';
        return 'Year 2, Semester 2';
    },
    
    // Get story event
    getEvents(cycleNum) {
        const cycle = this.cycles[cycleNum];
        return cycle ? cycle.events : [];
    },
    
    // Check if this cycle is a lock check point
    isLockCheckCycle(cycleNum) {
        return [15, 19, 21].includes(cycleNum);
    },
    
    // Get cycle summary for end-of-cycle screen
    getCycleSummary(cycleNum) {
        const cycle = this.cycles[cycleNum];
        if (!cycle) return {};
        
        return {
            name: cycle.name,
            period: cycle.period,
            description: cycle.description,
            documentsReceived: cycle.documents.length,
            academicGain: cycle.academicGain
        };
    },
    
    // Get hint for current cycle
    getHint(cycleNum) {
        const cycle = this.cycles[cycleNum];
        return cycle ? cycle.hint : '';
    },
    
    // Check for ending conditions
    checkEndingConditions(state) {
        // Locked + 2 cycles = removal
        if (state.locked && state.cycle >= state.lockCycle + 2) {
            return {
                ended: true,
                type: this.getEndingType(state.cycle),
                reason: 'lock'
            };
        }
        
        // Reached cycle 24
        if (state.cycle >= 24) {
            return {
                ended: true,
                type: 'best',
                reason: 'max_cycles'
            };
        }
        
        return { ended: false };
    },
    
    // Get ending type based on when removed
    getEndingType(cycle) {
        if (cycle <= 16) return 'bad';
        if (cycle <= 20) return 'medium';
        return 'best';
    },
    
    // Get ending description
    getEndingDescription(type, academicProgress) {
        switch (type) {
            case 'bad':
                return {
                    title: 'REMOVED - YEAR 1',
                    subtitle: 'You completed your first year. You were not permitted to begin your second.',
                };
            case 'medium':
                return {
                    title: 'REMOVED - YEAR 2',
                    subtitle: `You were ${academicProgress}% through your second year.`,
                };
            case 'best':
                if (academicProgress >= 95) {
                    return {
                        title: 'REMOVED - FINAL WEEKS',
                        subtitle: 'The graduation ceremony is in two weeks. You will not attend.',
                    };
                }
                return {
                    title: 'REMOVED - NEAR COMPLETION',
                    subtitle: 'You were close to completing your degree. It did not matter.',
                };
            default:
                return {
                    title: 'REMOVED',
                    subtitle: 'Processing concluded.',
                };
        }
    }
};

// Export
window.Story = Story;
