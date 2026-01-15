/* ============================================
   CONTINUITY - Document Definitions
   All 52 documents with their properties
   ============================================ */

const Documents = {
    // ============================================
    // DOCUMENT TEMPLATES
    // ============================================
    templates: {
        // ========== CATEGORY A: Identity & Status ==========
        A01: {
            id: 'A01',
            type: 'identity',
            category: 'A',
            issuer: 'Office of Academic Registration',
            title: 'ENROLLMENT CONFIRMATION',
            reference: 'ENR-2024-00847',
            content: 'This document confirms your enrollment in the academic program as specified below.',
            fields: {
                'Name': 'YOUR NAME',
                'Student ID': 'STU-2847-X',
                'Program': 'Engineering',
                'Start Date': 'Cycle 1',
                'Status': 'ACTIVE'
            },
            stamps: ['approved'],
            requiresAction: false,
        },
        
        A02: {
            id: 'A02',
            type: 'identity',
            category: 'A',
            issuer: 'Identity Registration Office',
            title: 'IDENTITY CARD (Copy)',
            reference: 'ID-REG-2847X',
            content: 'Official copy of identity registration.',
            fields: {
                'Name': 'YOUR NAME',
                'Date of Birth': '15.03.1998',
                'ID Number': 'STU-2847-X',
                'Valid Until': 'Cycle 24'
            },
            stamps: ['approved'],
            requiresAction: false,
        },
        
        A03: {
            id: 'A03',
            type: 'identity',
            category: 'A',
            issuer: 'Status Verification Department',
            title: 'STATUS CERTIFICATE',
            reference: 'SVC-2024-0293',
            content: 'This certificate confirms your current status.',
            fields: {
                'Name': 'YOUR NAME',
                'ID': 'STU-2847-X',
                'Status': 'ACTIVE',
                'Valid Until': 'Cycle 12'
            },
            stamps: ['approved'],
            requiresAction: false,
        },
        
        A04: {
            id: 'A04',
            type: 'verification',
            category: 'A',
            issuer: 'Records Verification Unit',
            title: 'NAME VERIFICATION REQUEST',
            reference: 'NVR-2024-0156',
            content: 'A discrepancy has been detected in name records. Please confirm the correct spelling.',
            fields: {
                'Current on File': 'YOUR NAME',
                'System Record': 'YOUR NANE',
                'Discrepancy': 'Spelling variation'
            },
            stamps: ['pending'],
            requiresAction: true,
            actionType: 'name_verify',
            actionOptions: ['CONFIRM CORRECT', 'DISPUTE ERROR'],
        },
        
        A05: {
            id: 'A05',
            type: 'notice',
            category: 'A',
            issuer: 'Records Update Department',
            title: 'IDENTITY UPDATE NOTICE',
            reference: 'IUN-2024-0341',
            content: 'Your identity records have been updated.',
            fields: {
                'Previous': 'YOUR NANE',
                'Updated': 'YOUR NAEM',
                'Type': 'Correction applied'
            },
            stamps: ['approved'],
            requiresAction: false,
        },
        
        A06: {
            id: 'A06',
            type: 'notice',
            category: 'A',
            issuer: 'Status Review Board',
            title: 'STATUS REVIEW NOTICE',
            reference: 'SRN-2024-0089',
            content: 'Your status is scheduled for routine review.',
            fields: {
                'Review Date': 'Cycle 9',
                'Type': 'Periodic assessment',
                'Required': 'Supporting documents'
            },
            stamps: ['pending'],
            requiresAction: true,
            actionType: 'acknowledge',
            actionOptions: ['ACKNOWLEDGE'],
        },
        
        A07: {
            id: 'A07',
            type: 'identity',
            category: 'A',
            issuer: 'Status Verification Department',
            title: 'STATUS CERTIFICATE (Renewed)',
            reference: 'SVC-2024-0584',
            content: 'Your status has been renewed.',
            fields: {
                'Name': 'YOUR NAEM',
                'Status': 'ACTIVE',
                'Valid Until': 'Cycle 15'
            },
            stamps: ['approved'],
            requiresAction: false,
        },
        
        A08: {
            id: 'A08',
            type: 'notice',
            category: 'A',
            issuer: 'Academic Status Office',
            title: 'YEAR 1 COMPLETION STATUS',
            reference: 'Y1C-2024-0172',
            content: 'Year 1 complete. Eligible for Year 2.',
            fields: {
                'Name': 'YOUR NAEM',
                'Year 1': 'COMPLETED',
                'Year 2': 'ELIGIBLE',
                'Status': 'APPROVED'
            },
            stamps: ['approved'],
            requiresAction: false,
        },
        
        A09: {
            id: 'A09',
            type: 'identity',
            category: 'A',
            issuer: 'Office of Academic Registration',
            title: 'YEAR 2 ENROLLMENT CONFIRMATION',
            reference: 'ENR-2024-01293',
            content: 'Enrollment in Year 2 confirmed.',
            fields: {
                'Name': 'YOUR NAEM',
                'Student ID': 'STU-2847-X',
                'Year': '2',
                'Status': 'ACTIVE'
            },
            stamps: ['approved'],
            requiresAction: false,
        },
        
        A10: {
            id: 'A10',
            type: 'notice',
            category: 'A',
            issuer: 'Records Alignment Office',
            title: 'STATUS ALIGNMENT NOTICE',
            reference: 'SAN-2024-0067',
            content: 'Multiple record variants detected. Alignment required.',
            fields: {
                'Records Found': '3 variants',
                'Variants': 'YOUR NAME / YOUR NANE / YOUR NAEM',
                'Status': 'Alignment in progress'
            },
            stamps: ['pending'],
            requiresAction: true,
            actionType: 'clarify',
            actionOptions: ['PROVIDE CLARIFICATION', 'REQUEST EXTENSION'],
        },
        
        A11: {
            id: 'A11',
            type: 'notice',
            category: 'A',
            issuer: 'Final Review Board',
            title: 'FINAL STATUS REVIEW',
            reference: 'FSR-2024-0012',
            content: 'Status under final review.',
            fields: {
                'Type': 'Final determination',
                'Records': 'Identity, Address, Work',
                'Academic': 'Not affected',
                'Status': 'Pending'
            },
            stamps: ['pending'],
            requiresAction: false,
        },
        
        A12: {
            id: 'A12',
            type: 'final',
            category: 'A',
            issuer: 'Status Determination Office',
            title: 'STATUS CONCLUSION NOTICE',
            reference: 'SCN-2024-FINAL',
            content: 'Following review, your status has been concluded.',
            fields: {
                'Determination': 'CONCLUDED',
                'Reason': 'Unable to reconcile records',
                'Effective': 'Immediate'
            },
            stamps: ['void'],
            requiresAction: false,
        },
        
        // ========== CATEGORY B: Address & Residence ==========
        B01: {
            id: 'B01',
            type: 'registration',
            category: 'B',
            issuer: 'Residence Registration Office',
            title: 'ADDRESS REGISTRATION FORM',
            reference: 'ARF-2024-0847',
            content: 'Please confirm your residential address format.',
            fields: {
                'Format A': '14 Northfield Lane, Unit 3B',
                'Format B': '14 Northfield Ln., 3B',
                'Format C': 'Unit 3B, 14 Northfield Lane'
            },
            stamps: ['pending'],
            requiresAction: true,
            actionType: 'address_select',
            actionOptions: ['FORMAT A', 'FORMAT B', 'FORMAT C'],
        },
        
        B02: {
            id: 'B02',
            type: 'confirmation',
            category: 'B',
            issuer: 'Residence Registration Office',
            title: 'RESIDENCE CONFIRMATION',
            reference: 'RC-2024-0293',
            content: 'Your address has been registered.',
            fields: {
                'Address': '14 Northfield Ln., 3B',
                'Registration': 'RES-2024-3B14',
                'Valid Until': 'Cycle 8'
            },
            stamps: ['approved'],
            requiresAction: false,
        },
        
        B03: {
            id: 'B03',
            type: 'verification',
            category: 'B',
            issuer: 'Address Verification Unit',
            title: 'ADDRESS VERIFICATION REQUEST',
            reference: 'AVR-2024-0156',
            content: 'Address discrepancy detected.',
            fields: {
                'Your Registration': '14 Northfield Ln., 3B',
                'Archive Record': 'Unit 3B, 14 Northfield Lane',
                'Discrepancy': 'Format mismatch'
            },
            stamps: ['pending'],
            requiresAction: true,
            actionType: 'address_verify',
            actionOptions: ['CONFIRM REGISTRATION', 'CONFIRM ARCHIVE', 'DISPUTE'],
        },
        
        B04: {
            id: 'B04',
            type: 'notice',
            category: 'B',
            issuer: 'Address Update Department',
            title: 'ADDRESS CORRECTION CONFIRMATION',
            reference: 'ACC-2024-0341',
            content: 'Address record updated.',
            fields: {
                'Previous': '14 Northfield Ln., 3B',
                'Current': 'Northfield Lane 14/3B',
                'Type': 'Format standardization'
            },
            stamps: ['approved'],
            requiresAction: false,
        },
        
        B05: {
            id: 'B05',
            type: 'notice',
            category: 'B',
            issuer: 'Residence Registration Office',
            title: 'RESIDENCE RENEWAL NOTICE',
            reference: 'RRN-2024-0089',
            content: 'Residence registration due for renewal.',
            fields: {
                'Registration': 'RES-2024-3B14',
                'Expiry': 'Cycle 8',
                'Fee': '40 units'
            },
            stamps: ['pending'],
            requiresAction: true,
            actionType: 'renewal',
            actionOptions: ['SUBMIT RENEWAL'],
            actionCost: 40,
        },
        
        B06: {
            id: 'B06',
            type: 'confirmation',
            category: 'B',
            issuer: 'Residence Registration Office',
            title: 'RESIDENCE CERTIFICATE (Year 1)',
            reference: 'RC-2024-0584',
            content: 'Residence renewed.',
            fields: {
                'Address': 'Northfield Lane 14/3B',
                'Valid Until': 'Cycle 15',
                'Status': 'RENEWED'
            },
            stamps: ['approved'],
            requiresAction: false,
        },
        
        B07: {
            id: 'B07',
            type: 'registration',
            category: 'B',
            issuer: 'Change of Circumstance Office',
            title: 'CHANGE OF CIRCUMSTANCE FORM',
            reference: 'COC-2024-0172',
            content: 'Indicate changes for summer period.',
            fields: {
                'Current': 'Northfield Lane 14/3B',
                'Period': 'Cycles 13-15',
                'Options': 'No change / Temporary / Confirm'
            },
            stamps: ['pending'],
            requiresAction: true,
            actionType: 'circumstance',
            actionOptions: ['NO CHANGE', 'TEMPORARY CHANGE', 'CONFIRM CURRENT'],
        },
        
        B08: {
            id: 'B08',
            type: 'verification',
            category: 'B',
            issuer: 'Address Verification Unit',
            title: 'ADDRESS RE-VERIFICATION',
            reference: 'ARV-2024-0098',
            content: 'Summer address verification required.',
            fields: {
                'Registered': 'Northfield Lane 14/3B',
                'Work Record': '14 Northfield Lane, Unit 3B',
                'Discrepancy': 'Format inconsistency'
            },
            stamps: ['pending'],
            requiresAction: true,
            actionType: 'address_verify',
            actionOptions: ['CONFIRM RESIDENCE', 'CONFIRM WORK ADDRESS'],
        },
        
        B09: {
            id: 'B09',
            type: 'registration',
            category: 'B',
            issuer: 'Residence Registration Office',
            title: 'YEAR 2 RESIDENCE REGISTRATION',
            reference: 'Y2RR-2024-0047',
            content: 'Confirm residence for Year 2.',
            fields: {
                'Previous': 'Northfield Lane 14/3B',
                'Archive': 'Unit 3B, 14 Northfield Lane',
                'Work': '14 Northfield Lane, Unit 3B'
            },
            stamps: ['pending'],
            requiresAction: true,
            actionType: 'address_select',
            actionOptions: ['USE PREVIOUS', 'USE ARCHIVE', 'USE WORK'],
        },
        
        B10: {
            id: 'B10',
            type: 'notice',
            category: 'B',
            issuer: 'Final Address Reconciliation Unit',
            title: 'FINAL ADDRESS RECONCILIATION',
            reference: 'FAR-2024-0012',
            content: 'Multiple formats on file. Select one.',
            fields: {
                'Archive': '14 Northfield Ln, 3B',
                'System': 'Unit 3B, 14 Northfield Lane',
                'Registration': 'Northfield Lane 14/3B'
            },
            stamps: ['pending'],
            requiresAction: true,
            actionType: 'address_final',
            actionOptions: ['ARCHIVE', 'SYSTEM', 'REGISTRATION'],
        },
        
        // ========== CATEGORY C: Academic ==========
        C01: {
            id: 'C01',
            type: 'academic',
            category: 'C',
            issuer: 'Academic Affairs Office',
            title: 'ACADEMIC ENROLLMENT LETTER',
            reference: 'AEL-2024-0847',
            content: 'Welcome to the Engineering program.',
            fields: {
                'Program': 'Engineering',
                'Duration': '2 years (24 cycles)',
                'Completion': 'Cycle 24'
            },
            stamps: ['approved'],
            requiresAction: false,
        },
        
        C02: {
            id: 'C02',
            type: 'academic',
            category: 'C',
            issuer: 'Course Registration Office',
            title: 'COURSE REGISTRATION (Sem 1)',
            reference: 'CR-2024-S1-0293',
            content: 'Semester 1 courses confirmed.',
            fields: {
                'Semester': '1',
                'Courses': 'ENG101, ENG102, ENG103',
                'Status': 'REGISTERED'
            },
            stamps: ['approved'],
            requiresAction: false,
        },
        
        C03: {
            id: 'C03',
            type: 'academic',
            category: 'C',
            issuer: 'Academic Progress Office',
            title: 'MID-SEMESTER REPORT',
            reference: 'MSR-2024-0156',
            content: 'Academic progress at mid-semester.',
            fields: {
                'Progress': '15%',
                'Standing': 'Good',
                'Status': 'On track'
            },
            stamps: ['approved'],
            requiresAction: false,
        },
        
        C04: {
            id: 'C04',
            type: 'academic',
            category: 'C',
            issuer: 'Academic Results Office',
            title: 'SEMESTER 1 RESULTS',
            reference: 'SR-2024-S1-0341',
            content: 'Semester 1 complete.',
            fields: {
                'ENG101': 'PASS (68%)',
                'ENG102': 'PASS (71%)',
                'ENG103': 'PASS (65%)',
                'Average': '68%',
                'Status': 'PASSED'
            },
            stamps: ['approved'],
            requiresAction: false,
        },
        
        C05: {
            id: 'C05',
            type: 'academic',
            category: 'C',
            issuer: 'Course Registration Office',
            title: 'COURSE REGISTRATION (Sem 2)',
            reference: 'CR-2024-S2-0089',
            content: 'Semester 2 courses confirmed.',
            fields: {
                'Semester': '2',
                'Courses': 'ENG104, ENG105, ENG106',
                'Status': 'REGISTERED'
            },
            stamps: ['approved'],
            requiresAction: false,
        },
        
        C06: {
            id: 'C06',
            type: 'academic',
            category: 'C',
            issuer: 'Academic Results Office',
            title: 'SEMESTER 2 RESULTS',
            reference: 'SR-2024-S2-0584',
            content: 'Semester 2 complete. Year 1 finished.',
            fields: {
                'ENG104': 'PASS (70%)',
                'ENG105': 'PASS (72%)',
                'ENG106': 'PASS (69%)',
                'Year 1 Average': '69%',
                'Year 1 Status': 'COMPLETED'
            },
            stamps: ['approved'],
            requiresAction: false,
        },
        
        C07: {
            id: 'C07',
            type: 'academic',
            category: 'C',
            issuer: 'Academic Certification Office',
            title: 'YEAR 1 COMPLETION CERTIFICATE',
            reference: 'Y1CC-2024-0172',
            content: 'Year 1 of Engineering successfully completed.',
            fields: {
                'Student': 'YOUR NAEM',
                'Program': 'Engineering',
                'Year': '1',
                'Grade': 'B (69%)',
                'Status': 'COMPLETE'
            },
            stamps: ['approved'],
            requiresAction: false,
        },
        
        C08: {
            id: 'C08',
            type: 'academic',
            category: 'C',
            issuer: 'Academic Affairs Office',
            title: 'YEAR 2 ENROLLMENT',
            reference: 'Y2E-2024-0047',
            content: 'Year 2 enrollment confirmed.',
            fields: {
                'Year': '2 (Final)',
                'Start': 'Cycle 16',
                'Completion': 'Cycle 24',
                'Progress': '50%'
            },
            stamps: ['approved'],
            requiresAction: false,
        },
        
        C09: {
            id: 'C09',
            type: 'academic',
            category: 'C',
            issuer: 'Course Registration Office',
            title: 'COURSE REGISTRATION (Y2S1)',
            reference: 'CR-2024-Y2S1-0098',
            content: 'Year 2 Semester 1 courses.',
            fields: {
                'Courses': 'ENG201, ENG202, ENG203',
                'Credits': '50',
                'Status': 'REGISTERED'
            },
            stamps: ['approved'],
            requiresAction: false,
        },
        
        C10: {
            id: 'C10',
            type: 'academic',
            category: 'C',
            issuer: 'Academic Progress Office',
            title: 'YEAR 2 MID-YEAR REPORT',
            reference: 'Y2MR-2024-0067',
            content: 'Progress at Year 2 midpoint.',
            fields: {
                'Overall': '75%',
                'Standing': 'Good',
                'Projected': 'B+ (2:1)'
            },
            stamps: ['approved'],
            requiresAction: false,
        },
        
        C11: {
            id: 'C11',
            type: 'academic',
            category: 'C',
            issuer: 'Academic Completion Office',
            title: 'PROJECTED COMPLETION NOTICE',
            reference: 'PCN-2024-0012',
            content: 'Projected completion details.',
            fields: {
                'Progress': '95%',
                'Completion': 'Cycle 24',
                'Grade': 'B+ (2:1)',
                'Graduation': '2 weeks after'
            },
            stamps: ['approved'],
            requiresAction: false,
        },
        
        C12: {
            id: 'C12',
            type: 'academic',
            category: 'C',
            issuer: 'Office of the Registrar',
            title: 'ACADEMIC TRANSCRIPT (Final)',
            reference: 'AT-2024-FINAL',
            content: 'Official academic record.',
            fields: {
                'Student': 'YOUR NAEM',
                'Program': 'Engineering',
                'Year 1': 'COMPLETE (69%)',
                'Year 2': '95% Complete',
                'Grade': 'B+ (2:1)'
            },
            stamps: ['approved'],
            requiresAction: false,
        },
        
        // ========== CATEGORY D: Work Authorization ==========
        D01: {
            id: 'D01',
            type: 'application',
            category: 'D',
            issuer: 'Work Authorization Office',
            title: 'WORK AUTHORIZATION APPLICATION',
            reference: 'WAA-2024-0293',
            content: 'Application for work permit.',
            fields: {
                'Applicant': 'YOUR NAME',
                'Hours': '20 per week',
                'Status': 'Pending'
            },
            stamps: ['pending'],
            requiresAction: true,
            actionType: 'submit',
            actionOptions: ['SUBMIT APPLICATION'],
        },
        
        D02: {
            id: 'D02',
            type: 'permit',
            category: 'D',
            issuer: 'Work Authorization Office',
            title: 'WORK PERMIT (Provisional)',
            reference: 'WP-2024-0341',
            content: 'Work authorization granted.',
            fields: {
                'Holder': 'YOUR NAME',
                'Hours': '20 per week',
                'Valid From': 'Cycle 3',
                'Valid Until': 'Cycle 6'
            },
            stamps: ['approved'],
            requiresAction: false,
        },
        
        D03: {
            id: 'D03',
            type: 'notice',
            category: 'D',
            issuer: 'Work Authorization Office',
            title: 'WORK PERMIT RENEWAL NOTICE',
            reference: 'WRN-2024-0089',
            content: 'Work permit due for renewal.',
            fields: {
                'Permit': 'WP-2024-0341',
                'Expiry': 'Cycle 6',
                'Fee': '40 units'
            },
            stamps: ['pending'],
            requiresAction: true,
            actionType: 'renewal',
            actionOptions: ['SUBMIT RENEWAL'],
            actionCost: 40,
        },
        
        D04: {
            id: 'D04',
            type: 'permit',
            category: 'D',
            issuer: 'Work Authorization Office',
            title: 'WORK PERMIT (Renewed)',
            reference: 'WP-2024-0584',
            content: 'Work permit renewed.',
            fields: {
                'Holder': 'YOUR NAEM',
                'Hours': '20 per week',
                'Valid From': 'Cycle 7',
                'Valid Until': 'Cycle 12'
            },
            stamps: ['approved'],
            requiresAction: false,
        },
        
        D05: {
            id: 'D05',
            type: 'permit',
            category: 'D',
            issuer: 'Summer Work Unit',
            title: 'SUMMER WORK AUTHORIZATION',
            reference: 'SWA-2024-0172',
            content: 'Full-time summer work approved.',
            fields: {
                'Holder': 'YOUR NAEM',
                'Hours': '35 per week',
                'Period': 'Cycles 13-15',
                'Status': 'APPROVED'
            },
            stamps: ['approved'],
            requiresAction: false,
        },
        
        D06: {
            id: 'D06',
            type: 'notice',
            category: 'D',
            issuer: 'Work Compliance Unit',
            title: 'SUMMER WORK DISCREPANCY',
            reference: 'SWD-2024-0098',
            content: 'Work hours discrepancy detected.',
            fields: {
                'Authorized': '35 per week',
                'Recorded': '40 per week',
                'Discrepancy': '5 hours over'
            },
            stamps: ['pending'],
            requiresAction: true,
            actionType: 'clarify',
            actionOptions: ['DISPUTE RECORDS', 'ACCEPT DISCREPANCY'],
        },
        
        D07: {
            id: 'D07',
            type: 'permit',
            category: 'D',
            issuer: 'Work Authorization Office',
            title: 'WORK PERMIT (Year 2)',
            reference: 'WP-2024-0912',
            content: 'Year 2 work authorization.',
            fields: {
                'Holder': 'YOUR NAEM',
                'Hours': '20 per week',
                'Valid From': 'Cycle 16',
                'Valid Until': 'Cycle 20'
            },
            stamps: ['approved'],
            requiresAction: false,
        },
        
        D08: {
            id: 'D08',
            type: 'notice',
            category: 'D',
            issuer: 'Work History Review Unit',
            title: 'WORK HISTORY REVIEW',
            reference: 'WHR-2024-0067',
            content: 'Work history under review.',
            fields: {
                'Period': 'Cycles 3-19',
                'Focus': 'Summer hours',
                'Status': 'In progress'
            },
            stamps: ['pending'],
            requiresAction: false,
        },
        
        D09: {
            id: 'D09',
            type: 'notice',
            category: 'D',
            issuer: 'Work Authorization Office',
            title: 'WORK AUTHORIZATION SUSPENDED',
            reference: 'WAS-2024-0012',
            content: 'Work authorization suspended.',
            fields: {
                'Previous': 'APPROVED',
                'Current': 'SUSPENDED',
                'Reason': 'Pending review'
            },
            stamps: ['rejected'],
            requiresAction: false,
        },
        
        D10: {
            id: 'D10',
            type: 'notice',
            category: 'D',
            issuer: 'Work Authorization Office',
            title: 'WORK PERMIT STATUS: VOID',
            reference: 'WPV-2024-FINAL',
            content: 'Work permit voided.',
            fields: {
                'Status': 'VOID',
                'Reason': 'Discrepancy unresolved'
            },
            stamps: ['void'],
            requiresAction: false,
        },
        
        // ========== CATEGORY E: Financial ==========
        E01: {
            id: 'E01',
            type: 'financial',
            category: 'E',
            issuer: 'Financial Services Office',
            title: 'FEE SCHEDULE',
            reference: 'FS-2024-0847',
            content: 'Fee schedule for reference.',
            fields: {
                'Appeal Fee': '30 units',
                'Renewal Fees': '40 units',
                'Year 2 Fees': '150 units',
                'Living Costs': '25 per cycle'
            },
            stamps: [],
            requiresAction: false,
        },
        
        E02: {
            id: 'E02',
            type: 'financial',
            category: 'E',
            issuer: 'Payment Processing',
            title: 'PAYMENT CONFIRMATION',
            reference: 'PC-2024-0293',
            content: 'Payment received.',
            fields: {
                'Status': 'PAID',
                'Balance': '0'
            },
            stamps: ['approved'],
            requiresAction: false,
        },
        
        E03: {
            id: 'E03',
            type: 'notice',
            category: 'E',
            issuer: 'Financial Services Office',
            title: 'OUTSTANDING BALANCE NOTICE',
            reference: 'OBN-2024-0089',
            content: 'Balance outstanding.',
            fields: {
                'Amount Due': '50 units',
                'Deadline': 'Cycle 8'
            },
            stamps: ['pending'],
            requiresAction: true,
            actionType: 'payment',
            actionOptions: ['PAY BALANCE'],
            actionCost: 50,
        },
        
        E04: {
            id: 'E04',
            type: 'financial',
            category: 'E',
            issuer: 'Payment Processing',
            title: 'PAYMENT CONFIRMATION (Sem 2)',
            reference: 'PC-2024-0584',
            content: 'Semester 2 fees paid.',
            fields: {
                'Amount': '50 units',
                'Status': 'PAID'
            },
            stamps: ['approved'],
            requiresAction: false,
        },
        
        E05: {
            id: 'E05',
            type: 'financial',
            category: 'E',
            issuer: 'Financial Services Office',
            title: 'YEAR 1 FINAL STATEMENT',
            reference: 'Y1FS-2024-0172',
            content: 'Year 1 financial summary.',
            fields: {
                'Total Paid': 'All fees',
                'Balance': '0',
                'Status': 'CLEAR'
            },
            stamps: ['approved'],
            requiresAction: false,
        },
        
        E06: {
            id: 'E06',
            type: 'notice',
            category: 'E',
            issuer: 'Financial Services Office',
            title: 'YEAR 2 FEE NOTICE',
            reference: 'Y2FN-2024-0047',
            content: 'Year 2 fees due.',
            fields: {
                'Amount': '150 units',
                'Deadline': 'Cycle 16'
            },
            stamps: ['pending'],
            requiresAction: true,
            actionType: 'payment',
            actionOptions: ['PAY FEES'],
            actionCost: 150,
        },
        
        E07: {
            id: 'E07',
            type: 'financial',
            category: 'E',
            issuer: 'Financial Services Office',
            title: 'PAYMENT PLAN ARRANGEMENT',
            reference: 'PPA-2024-0098',
            content: 'Payment plan available.',
            fields: {
                'Total': '150 units',
                'Installments': '3 x 50 units'
            },
            stamps: ['pending'],
            requiresAction: true,
            actionType: 'payment',
            actionOptions: ['ACCEPT PLAN'],
            actionCost: 50,
        },
        
        E08: {
            id: 'E08',
            type: 'financial',
            category: 'E',
            issuer: 'Financial Services Office',
            title: 'FINAL ACCOUNT STATEMENT',
            reference: 'FAS-2024-0012',
            content: 'Final financial statement.',
            fields: {
                'Balance': '0',
                'Status': 'ALL CLEAR'
            },
            stamps: ['approved'],
            requiresAction: false,
        },
        
        // ========== CATEGORY F: System Notices ==========
        F01: {
            id: 'F01',
            type: 'notice',
            category: 'F',
            issuer: 'System Administration',
            title: 'ROUTINE STATUS UPDATE',
            reference: 'RSU-2024-XXXX',
            content: 'Routine system notification.',
            fields: {
                'Type': 'Information only',
                'Action': 'None required'
            },
            stamps: [],
            requiresAction: false,
        },
        
        F02: {
            id: 'F02',
            type: 'notice',
            category: 'F',
            issuer: 'Records Alignment Office',
            title: 'RECORDS ALIGNMENT NOTICE',
            reference: 'RAN-2024-0067',
            content: 'Multiple records under alignment.',
            fields: {
                'Status': 'Alignment in progress',
                'Action': 'None at this time'
            },
            stamps: ['pending'],
            requiresAction: false,
        },
        
        F03: {
            id: 'F03',
            type: 'final',
            category: 'F',
            issuer: 'System Administration',
            title: 'PROCESSING CONCLUDED',
            reference: 'PC-2024-FINAL',
            content: 'Processing concluded. Thank you for your cooperation.',
            fields: {
                'Status': 'CONCLUDED'
            },
            stamps: [],
            requiresAction: false,
        },
    },
    
    // ============================================
    // METHODS
    // ============================================
    
    // Get a fresh copy of a document template
    getDocument(id) {
        const template = this.templates[id];
        if (!template) return null;
        
        // Deep copy
        return JSON.parse(JSON.stringify(template));
    },
    
    // Get all documents for a specific cycle
    getDocumentsForCycle(cycle) {
        // This is defined in story.js
        return [];
    },
    
    // Create document card HTML
    createDocumentCard(doc) {
        const card = document.createElement('div');
        card.className = 'document-card';
        card.dataset.docId = doc.id;
        card.draggable = true;
        
        if (doc.requiresAction && !doc.processed) {
            card.classList.add('requires-action');
        }
        
        card.innerHTML = `
            <div class="doc-card-title">${doc.title}</div>
            <div class="doc-card-type">${doc.issuer}</div>
        `;
        
        return card;
    },
    
    // Create mini document view for desk slots
    createMiniDocumentView(doc) {
        const card = document.createElement('div');
        card.className = 'document-card';
        card.dataset.docId = doc.id;
        
        let fieldsHtml = '';
        if (doc.fields) {
            const entries = Object.entries(doc.fields).slice(0, 4);
            fieldsHtml = entries.map(([k, v]) => `${k}: ${v}`).join('<br>');
        }
        
        card.innerHTML = `
            <div class="doc-card-title">${doc.title}</div>
            <div class="doc-mini-fields">${fieldsHtml}</div>
        `;
        
        return card;
    }
};

// Export
window.Documents = Documents;
