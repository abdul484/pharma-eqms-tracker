/**
 * ==============================================================================
 * PharmaQMS - Pharmaceutical Quality Deviation & CAPA Management System
 * Compliant with cGMP & 21 CFR Part 11 Electronic Records & Signatures
 * ==============================================================================
 */

// 1. Supabase Connection Credentials (as requested)
const SUPABASE_URL = "YOUR_SUPABASE_URL";
const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY";

// Runtime state
let supabaseClient = null;
let isSupabaseLive = false;

// Local In-Memory / LocalStorage GxP Database (Realistic Pharmaceutical Seed)
const SEED_DEVIATIONS = [
  {
    id: 'a1000000-0000-0000-0000-000000000001',
    deviation_code: 'DEV-2026-001',
    batch_number: 'BN-AMX-2601',
    product_name: 'Amoxicillin 500mg Capsules',
    department: 'Quality Control Lab',
    severity: 'Critical',
    status: 'Closed',
    description: 'Out of Specification (OOS) Dissolution rate observed at 45-minute interval (Mean 68.4%, USP Acceptance Criteria: Q >= 80%).',
    created_by: 'Dr. Sarah Lin (QC Analyst)',
    created_at: new Date(Date.now() - 14 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    closed_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    closed_by: 'Marcus Vance (QA Director)',
    closure_notes: 'Root cause confirmed as particle size variation in excipient lot EX-889. Raw material supplier audited, lot rejected and replaced. 21 CFR Part 11 compliant closure.',
    closure_signature_hash: 'SIG-SHA256-8A39F7C2B14902'
  },
  {
    id: 'a1000000-0000-0000-0000-000000000002',
    deviation_code: 'DEV-2026-002',
    batch_number: 'BN-PCM-8842',
    product_name: 'Paracetamol 650mg Tablets',
    department: 'Tablet Manufacturing',
    severity: 'Major',
    status: 'CAPA Assigned',
    description: 'Rotary tablet press #3 experienced sudden compression force drift causing tablet hardness deviation (Observed: 3.2 kp, Spec: 6.0 - 10.0 kp).',
    created_by: 'Alex Chen (Senior Process Engineer)',
    created_at: new Date(Date.now() - 10 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 3 * 86400000).toISOString(),
    closed_at: null,
    closed_by: null,
    closure_notes: null,
    closure_signature_hash: null
  },
  {
    id: 'a1000000-0000-0000-0000-000000000003',
    deviation_code: 'DEV-2026-003',
    batch_number: 'BN-MET-1109',
    product_name: 'Metformin HCl 1000mg ER',
    department: 'Packaging',
    severity: 'Minor',
    status: 'Under Investigation',
    description: 'Secondary blister carton labeling printed with faint lot barcode on secondary carton line 4.',
    created_by: 'Elena Rostova (Packaging Lead)',
    created_at: new Date(Date.now() - 5 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 1 * 86400000).toISOString(),
    closed_at: null,
    closed_by: null,
    closure_notes: null,
    closure_signature_hash: null
  },
  {
    id: 'a1000000-0000-0000-0000-000000000004',
    deviation_code: 'DEV-2026-004',
    batch_number: 'BN-INS-5541',
    product_name: 'Insulin Glargine 100 U/mL',
    department: 'Warehouse',
    severity: 'Critical',
    status: 'Open',
    description: 'Cold storage chamber CS-02 recorded 3-hour temperature excursion to +11.4 deg C (Storage specification: +2 deg C to +8 deg C).',
    created_by: 'David Kim (Warehouse Manager)',
    created_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    closed_at: null,
    closed_by: null,
    closure_notes: null,
    closure_signature_hash: null
  },
  {
    id: 'a1000000-0000-0000-0000-000000000005',
    deviation_code: 'DEV-2026-005',
    batch_number: 'BN-CIP-7721',
    product_name: 'Ciprofloxacin IV Infusion 200mg/100mL',
    department: 'Quality Control Lab',
    severity: 'Critical',
    status: 'CAPA Assigned',
    description: 'Endotoxin testing failed during in-process bioburden assay for bulk sterile blend before terminal filtration.',
    created_by: 'Dr. Priya Patel (Microbiologist)',
    created_at: new Date(Date.now() - 7 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 4 * 86400000).toISOString(),
    closed_at: null,
    closed_by: null,
    closure_notes: null,
    closure_signature_hash: null
  },
  {
    id: 'a1000000-0000-0000-0000-000000000006',
    deviation_code: 'DEV-2026-006',
    batch_number: 'BN-ATV-3312',
    product_name: 'Atorvastatin Calcium 40mg',
    department: 'Tablet Manufacturing',
    severity: 'Major',
    status: 'Under Investigation',
    description: 'Yield variance exceeding +/- 2.5% threshold following granulation fluid-bed drying stage.',
    created_by: 'Roberto Gomez (Production Specialist)',
    created_at: new Date(Date.now() - 3 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 1 * 86400000).toISOString(),
    closed_at: null,
    closed_by: null,
    closure_notes: null,
    closure_signature_hash: null
  },
  {
    id: 'a1000000-0000-0000-0000-000000000007',
    deviation_code: 'DEV-2026-007',
    batch_number: 'BN-OMP-9923',
    product_name: 'Omeprazole 20mg Delayed Release',
    department: 'Packaging',
    severity: 'Minor',
    status: 'Open',
    description: 'Desiccant canister missing in 3 bottles sampled from packaging hopper feeder #2 during line clearance inspection.',
    created_by: 'Rachel Green (Packaging Inspector)',
    created_at: new Date(Date.now() - 1 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 1 * 86400000).toISOString(),
    closed_at: null,
    closed_by: null,
    closure_notes: null,
    closure_signature_hash: null
  }
];

const SEED_CAPAS = [
  {
    id: 'b1000000-0000-0000-0000-000000000001',
    capa_code: 'CAPA-2026-001',
    deviation_id: 'a1000000-0000-0000-0000-000000000001',
    deviation_code: 'DEV-2026-001',
    capa_type: 'Corrective Action',
    action_plan: 'Quarantine supplier excipient lot EX-889. Update QC acceptance sampling plan to include laser diffraction particle size testing on every incoming batch.',
    assigned_to: 'Dr. Sarah Lin (QC Lead)',
    target_date: '2026-11-24',
    status: 'Closed',
    created_by: 'Marcus Vance (QA Director)',
    created_at: new Date(Date.now() - 12 * 86400000).toISOString(),
    completed_at: new Date(Date.now() - 2 * 86400000).toISOString()
  },
  {
    id: 'b1000000-0000-0000-0000-000000000002',
    capa_code: 'CAPA-2026-002',
    deviation_id: 'a1000000-0000-0000-0000-000000000002',
    deviation_code: 'DEV-2026-002',
    capa_type: 'Corrective Action',
    action_plan: 'Replace hydraulic pressure transducer sensor on tablet press #3 and recalibrate load cell transducer.',
    assigned_to: 'Alex Chen (Senior Process Engineer)',
    target_date: '2026-12-07',
    status: 'In Progress',
    created_by: 'Marcus Vance (QA Director)',
    created_at: new Date(Date.now() - 3 * 86400000).toISOString(),
    completed_at: null
  },
  {
    id: 'b1000000-0000-0000-0000-000000000003',
    capa_code: 'CAPA-2026-003',
    deviation_id: 'a1000000-0000-0000-0000-000000000005',
    deviation_code: 'DEV-2026-005',
    capa_type: 'Preventive Action',
    action_plan: 'Sanitize cleanroom water-for-injection (WFI) loop and perform CIP/SIP thermal validation on mixing vessel 04.',
    assigned_to: 'Dr. Priya Patel (Microbiologist)',
    target_date: '2026-12-02',
    status: 'In Progress',
    created_by: 'Dr. Sarah Lin (QC Analyst)',
    created_at: new Date(Date.now() - 4 * 86400000).toISOString(),
    completed_at: null
  }
];

const SEED_AUDIT_TRAIL = [
  {
    id: 'c1000000-0000-0000-0000-000000000001',
    entity_type: 'deviation',
    entity_id: 'a1000000-0000-0000-0000-000000000001',
    record_code: 'DEV-2026-001',
    action: 'CREATED',
    field_changed: 'new_record',
    old_value: null,
    new_value: 'Deviation Logged: OOS Dissolution rate observed (68.4%)',
    performed_by: 'Dr. Sarah Lin (QC Analyst)',
    electronic_signature: false,
    signature_reason: null,
    changed_at: new Date(Date.now() - 14 * 86400000).toISOString()
  },
  {
    id: 'c1000000-0000-0000-0000-000000000002',
    entity_type: 'deviation',
    entity_id: 'a1000000-0000-0000-0000-000000000001',
    record_code: 'DEV-2026-001',
    action: 'STATUS_CHANGE',
    field_changed: 'status',
    old_value: 'Open',
    new_value: 'Under Investigation',
    performed_by: 'Alex Chen (Investigator)',
    electronic_signature: false,
    signature_reason: null,
    changed_at: new Date(Date.now() - 13 * 86400000).toISOString()
  },
  {
    id: 'c1000000-0000-0000-0000-000000000003',
    entity_type: 'capa_action',
    entity_id: 'b1000000-0000-0000-0000-000000000001',
    record_code: 'DEV-2026-001',
    action: 'CAPA_ASSIGNED',
    field_changed: 'capa_action',
    old_value: null,
    new_value: 'Assigned CAPA-2026-001: Quarantine supplier excipient lot EX-889',
    performed_by: 'Marcus Vance (QA Director)',
    electronic_signature: false,
    signature_reason: null,
    changed_at: new Date(Date.now() - 12 * 86400000).toISOString()
  },
  {
    id: 'c1000000-0000-0000-0000-000000000004',
    entity_type: 'deviation',
    entity_id: 'a1000000-0000-0000-0000-000000000001',
    record_code: 'DEV-2026-001',
    action: 'CLOSED_ESIGN',
    field_changed: 'status',
    old_value: 'CAPA Assigned',
    new_value: 'Closed',
    performed_by: 'Marcus Vance (QA Director)',
    electronic_signature: true,
    signature_reason: '21 CFR Part 11 Electronic Signature Verification. Validated root cause elimination and CAPA closure effectiveness.',
    changed_at: new Date(Date.now() - 2 * 86400000).toISOString()
  },
  {
    id: 'c1000000-0000-0000-0000-000000000005',
    entity_type: 'deviation',
    entity_id: 'a1000000-0000-0000-0000-000000000002',
    record_code: 'DEV-2026-002',
    action: 'CREATED',
    field_changed: 'new_record',
    old_value: null,
    new_value: 'Deviation Logged: Rotary tablet press #3 compression force drift',
    performed_by: 'Alex Chen (Senior Process Engineer)',
    electronic_signature: false,
    signature_reason: null,
    changed_at: new Date(Date.now() - 10 * 86400000).toISOString()
  },
  {
    id: 'c1000000-0000-0000-0000-000000000006',
    entity_type: 'deviation',
    entity_id: 'a1000000-0000-0000-0000-000000000002',
    record_code: 'DEV-2026-002',
    action: 'STATUS_CHANGE',
    field_changed: 'status',
    old_value: 'Open',
    new_value: 'Under Investigation',
    performed_by: 'Elena Rostova (QA)',
    electronic_signature: false,
    signature_reason: null,
    changed_at: new Date(Date.now() - 8 * 86400000).toISOString()
  },
  {
    id: 'c1000000-0000-0000-0000-000000000007',
    entity_type: 'capa_action',
    entity_id: 'b1000000-0000-0000-0000-000000000002',
    record_code: 'DEV-2026-002',
    action: 'CAPA_ASSIGNED',
    field_changed: 'capa_action',
    old_value: null,
    new_value: 'Assigned CAPA-2026-002: Replace hydraulic pressure transducer sensor',
    performed_by: 'Marcus Vance (QA Director)',
    electronic_signature: false,
    signature_reason: null,
    changed_at: new Date(Date.now() - 3 * 86400000).toISOString()
  },
  {
    id: 'c1000000-0000-0000-0000-000000000008',
    entity_type: 'deviation',
    entity_id: 'a1000000-0000-0000-0000-000000000003',
    record_code: 'DEV-2026-003',
    action: 'CREATED',
    field_changed: 'new_record',
    old_value: null,
    new_value: 'Deviation Logged: Secondary blister carton barcode print clarity',
    performed_by: 'Elena Rostova (Packaging Lead)',
    electronic_signature: false,
    signature_reason: null,
    changed_at: new Date(Date.now() - 5 * 86400000).toISOString()
  },
  {
    id: 'c1000000-0000-0000-0000-000000000009',
    entity_type: 'deviation',
    entity_id: 'a1000000-0000-0000-0000-000000000003',
    record_code: 'DEV-2026-003',
    action: 'STATUS_CHANGE',
    field_changed: 'status',
    old_value: 'Open',
    new_value: 'Under Investigation',
    performed_by: 'Alex Chen (Investigator)',
    electronic_signature: false,
    signature_reason: null,
    changed_at: new Date(Date.now() - 1 * 86400000).toISOString()
  },
  {
    id: 'c1000000-0000-0000-0000-000000000010',
    entity_type: 'deviation',
    entity_id: 'a1000000-0000-0000-0000-000000000004',
    record_code: 'DEV-2026-004',
    action: 'CREATED',
    field_changed: 'new_record',
    old_value: null,
    new_value: 'Deviation Logged: Cold storage chamber CS-02 temperature excursion',
    performed_by: 'David Kim (Warehouse Manager)',
    electronic_signature: false,
    signature_reason: null,
    changed_at: new Date(Date.now() - 2 * 86400000).toISOString()
  },
  {
    id: 'c1000000-0000-0000-0000-000000000011',
    entity_type: 'deviation',
    entity_id: 'a1000000-0000-0000-0000-000000000005',
    record_code: 'DEV-2026-005',
    action: 'CREATED',
    field_changed: 'new_record',
    old_value: null,
    new_value: 'Deviation Logged: Endotoxin bioburden testing failure',
    performed_by: 'Dr. Priya Patel (Microbiologist)',
    electronic_signature: false,
    signature_reason: null,
    changed_at: new Date(Date.now() - 7 * 86400000).toISOString()
  },
  {
    id: 'c1000000-0000-0000-0000-000000000012',
    entity_type: 'capa_action',
    entity_id: 'b1000000-0000-0000-0000-000000000003',
    record_code: 'DEV-2026-005',
    action: 'CAPA_ASSIGNED',
    field_changed: 'capa_action',
    old_value: null,
    new_value: 'Assigned CAPA-2026-003: Sanitize cleanroom WFI loop and thermal validation',
    performed_by: 'Dr. Sarah Lin (QC Analyst)',
    electronic_signature: false,
    signature_reason: null,
    changed_at: new Date(Date.now() - 4 * 86400000).toISOString()
  },
  {
    id: 'c1000000-0000-0000-0000-000000000013',
    entity_type: 'deviation',
    entity_id: 'a1000000-0000-0000-0000-000000000006',
    record_code: 'DEV-2026-006',
    action: 'CREATED',
    field_changed: 'new_record',
    old_value: null,
    new_value: 'Deviation Logged: Yield variance exceeding +/- 2.5% threshold',
    performed_by: 'Roberto Gomez (Production Specialist)',
    electronic_signature: false,
    signature_reason: null,
    changed_at: new Date(Date.now() - 3 * 86400000).toISOString()
  },
  {
    id: 'c1000000-0000-0000-0000-000000000014',
    entity_type: 'deviation',
    entity_id: 'a1000000-0000-0000-0000-000000000006',
    record_code: 'DEV-2026-006',
    action: 'STATUS_CHANGE',
    field_changed: 'status',
    old_value: 'Open',
    new_value: 'Under Investigation',
    performed_by: 'Elena Rostova (QA)',
    electronic_signature: false,
    signature_reason: null,
    changed_at: new Date(Date.now() - 1 * 86400000).toISOString()
  },
  {
    id: 'c1000000-0000-0000-0000-000000000015',
    entity_type: 'deviation',
    entity_id: 'a1000000-0000-0000-0000-000000000007',
    record_code: 'DEV-2026-007',
    action: 'CREATED',
    field_changed: 'new_record',
    old_value: null,
    new_value: 'Deviation Logged: Desiccant canister missing in 3 bottles sampled',
    performed_by: 'Rachel Green (Packaging Inspector)',
    electronic_signature: false,
    signature_reason: null,
    changed_at: new Date(Date.now() - 1 * 86400000).toISOString()
  }
];

// In-Memory Data Store (kept in sync with localStorage and/or Supabase)
let deviationsData = [];
let capaActionsData = [];
let auditTrailData = [];

// Chart instances
let statusChartInstance = null;
let severityChartInstance = null;

// ==============================================================================
// INITIALIZATION
// ==============================================================================

document.addEventListener('DOMContentLoaded', async () => {
  // 1. Initialize Lucide icons
  if (window.lucide) {
    lucide.createIcons();
  }

  // 2. Start digital clock
  initClock();

  // 3. Setup Character Counter
  const descEl = document.getElementById('devDescInput');
  if (descEl) {
    descEl.addEventListener('input', (e) => {
      const len = e.target.value.length;
      document.getElementById('charCount').textContent = `${len} characters`;
    });
  }

  // 4. Initialize Database Connection (Supabase or Local GxP Cache)
  await initDatabase();

  // 5. Update next auto-generated deviation code
  updateNextDeviationCode();

  // 6. Initial render of charts and tables
  renderDashboard();
  renderWorkflowTable();
  renderAuditTrailTable();

  // 7. Mobile menu toggle
  const mobileToggle = document.getElementById('mobileMenuToggle');
  if (mobileToggle) {
    mobileToggle.addEventListener('click', () => {
      const nav = document.getElementById('navMenu');
      nav.classList.toggle('hidden');
    });
  }

  // 8. Responsive chart re-render with debouncing
  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      const dashboardSec = document.getElementById('section-dashboard');
      if (dashboardSec && !dashboardSec.classList.contains('hidden')) {
        renderDashboard();
      }
    }, 150);
  });
});

// ==============================================================================
// DATABASE LAYER: SUPABASE INTEGRATION WITH RESILIENT LOCAL FALLBACK
// ==============================================================================

async function initDatabase() {
  const customUrl = localStorage.getItem('PHARMA_SUPABASE_URL') || SUPABASE_URL;
  const customKey = localStorage.getItem('PHARMA_SUPABASE_ANON_KEY') || SUPABASE_ANON_KEY;

  const configUrlInput = document.getElementById('configUrlInput');
  const configKeyInput = document.getElementById('configKeyInput');
  if (configUrlInput) configUrlInput.value = customUrl !== 'YOUR_SUPABASE_URL' ? customUrl : '';
  if (configKeyInput) configKeyInput.value = customKey !== 'YOUR_SUPABASE_ANON_KEY' ? customKey : '';

  // Check if credentials are valid URL (not placeholder)
  const isValidUrl = customUrl && customUrl.startsWith('https://') && customUrl.includes('.supabase.co') && customUrl !== 'YOUR_SUPABASE_URL';

  if (isValidUrl && window.supabase) {
    try {
      supabaseClient = window.supabase.createClient(customUrl, customKey);
      
      // Test query to verify connection
      const { data: testData, error: testError } = await supabaseClient
        .from('deviations')
        .select('id')
        .limit(1);

      if (!testError) {
        isSupabaseLive = true;
        updateDbStatusUI(true, 'Supabase Connected');
        await loadDataFromSupabase();
        return;
      } else {
        console.warn('Supabase query error, falling back to local GxP store:', testError.message);
      }
    } catch (err) {
      console.warn('Could not initialize Supabase client:', err);
    }
  }

  // Fallback to Local Persistent GxP Data Store
  isSupabaseLive = false;
  updateDbStatusUI(false, 'Local GxP Store (Demo Mode)');
  loadDataFromLocalStorage();
}

function updateDbStatusUI(isLive, label) {
  const dbStatusPill = document.getElementById('dbStatusPill');
  const dbStatusText = document.getElementById('dbStatusText');
  const sidebarDbStatus = document.getElementById('sidebarDbStatus');

  if (isLive) {
    if (dbStatusPill) {
      dbStatusPill.className = 'flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100 transition-colors';
    }
    if (dbStatusText) dbStatusText.textContent = 'Supabase Live';
    if (sidebarDbStatus) {
      sidebarDbStatus.className = 'inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-emerald-500/20 text-emerald-400 border border-emerald-500/30';
      sidebarDbStatus.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1 animate-pulse"></span>Supabase Live';
    }
  } else {
    if (dbStatusPill) {
      dbStatusPill.className = 'flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100 transition-colors';
    }
    if (dbStatusText) dbStatusText.textContent = 'Demo Mode (Local GxP)';
    if (sidebarDbStatus) {
      sidebarDbStatus.className = 'inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-500/20 text-amber-400 border border-amber-500/30';
      sidebarDbStatus.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-amber-400 mr-1"></span>Demo Mode';
    }
  }
}

async function loadDataFromSupabase() {
  try {
    const [devRes, capaRes, auditRes] = await Promise.all([
      supabaseClient.from('deviations').select('*').order('created_at', { ascending: false }),
      supabaseClient.from('capa_actions').select('*').order('created_at', { ascending: false }),
      supabaseClient.from('audit_trail').select('*').order('changed_at', { ascending: false })
    ]);

    if (devRes.data && devRes.data.length > 0) {
      deviationsData = devRes.data;
    } else {
      deviationsData = [...SEED_DEVIATIONS];
    }

    if (capaRes.data && capaRes.data.length > 0) {
      capaActionsData = capaRes.data;
    } else {
      capaActionsData = [...SEED_CAPAS];
    }

    if (auditRes.data && auditRes.data.length > 0) {
      auditTrailData = auditRes.data;
    } else {
      auditTrailData = [...SEED_AUDIT_TRAIL];
    }
  } catch (e) {
    console.error('Error fetching Supabase data, falling back to local store:', e);
    loadDataFromLocalStorage();
  }
}

function loadDataFromLocalStorage() {
  const savedDev = localStorage.getItem('PHARMA_DEVIATIONS');
  const savedCapa = localStorage.getItem('PHARMA_CAPAS');
  const savedAudit = localStorage.getItem('PHARMA_AUDIT');

  deviationsData = savedDev ? JSON.parse(savedDev) : [...SEED_DEVIATIONS];
  capaActionsData = savedCapa ? JSON.parse(savedCapa) : [...SEED_CAPAS];
  auditTrailData = savedAudit ? JSON.parse(savedAudit) : [...SEED_AUDIT_TRAIL];

  persistLocalStorage();
}

function persistLocalStorage() {
  localStorage.setItem('PHARMA_DEVIATIONS', JSON.stringify(deviationsData));
  localStorage.setItem('PHARMA_CAPAS', JSON.stringify(capaActionsData));
  localStorage.setItem('PHARMA_AUDIT', JSON.stringify(auditTrailData));
}

async function refreshAllData() {
  showToast('Refreshing pharmaceutical records...', 'info');
  if (isSupabaseLive && supabaseClient) {
    await loadDataFromSupabase();
  } else {
    loadDataFromLocalStorage();
  }
  updateNextDeviationCode();
  renderDashboard();
  renderWorkflowTable();
  renderAuditTrailTable();
  showToast('Records refreshed successfully.', 'success');
}

// ==============================================================================
// TAB NAVIGATION SYSTEM
// ==============================================================================

function switchTab(tabId) {
  // Hide all sections
  document.querySelectorAll('.tab-section').forEach(sec => sec.classList.add('hidden'));

  // Reset active classes on nav items
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.remove('bg-sky-600', 'text-white', 'shadow-sm');
    item.classList.add('text-slate-300', 'hover:bg-slate-800', 'hover:text-white');
  });

  // Activate selected section
  const targetSection = document.getElementById(`section-${tabId}`);
  if (targetSection) {
    targetSection.classList.remove('hidden');
  }

  // Activate nav button
  const targetNav = document.getElementById(`nav-${tabId}`);
  if (targetNav) {
    targetNav.classList.remove('text-slate-300', 'hover:bg-slate-800', 'hover:text-white');
    targetNav.classList.add('bg-sky-600', 'text-white', 'shadow-sm');
  }

  // Update header title and subtitle
  const titleEl = document.getElementById('pageTitle');
  const subEl = document.getElementById('pageSubtitle');

  switch (tabId) {
    case 'dashboard':
      titleEl.textContent = 'Executive Dashboard';
      subEl.textContent = 'Real-time GxP non-conformance metrics and CAPA status';
      renderDashboard();
      break;
    case 'log-deviation':
      titleEl.textContent = 'Log New Deviation';
      subEl.textContent = 'cGMP non-conformance intake and initial severity assessment (Form SOP-QA-042-F01)';
      updateNextDeviationCode();
      break;
    case 'workflow':
      titleEl.textContent = 'Deviation & CAPA Workflow';
      subEl.textContent = 'Active investigation pipelines, CAPA assignments, and 21 CFR Part 11 sign-off';
      renderWorkflowTable();
      break;
    case 'audit-trail':
      titleEl.textContent = 'Immutable Audit Trail';
      subEl.textContent = '21 CFR Part 11.10(e) compliant computer-generated chronological audit trail';
      renderAuditTrailTable();
      break;
  }

  // Refresh icons
  if (window.lucide) {
    lucide.createIcons();
  }

  // Close mobile nav if open
  const navMenu = document.getElementById('navMenu');
  if (window.innerWidth < 1024 && navMenu && !navMenu.classList.contains('hidden')) {
    navMenu.classList.add('hidden');
  }
}

// ==============================================================================
// TAB 1: EXECUTIVE DASHBOARD & CHART.JS CHARTS
// ==============================================================================

function renderDashboard() {
  const total = deviationsData.length;
  const openCount = deviationsData.filter(d => d.status === 'Open').length;
  const underInvestigationCount = deviationsData.filter(d => d.status === 'Under Investigation').length;
  const capaAssignedCount = deviationsData.filter(d => d.status === 'CAPA Assigned').length;
  const closedCount = deviationsData.filter(d => d.status === 'Closed').length;

  const criticalCount = deviationsData.filter(d => d.severity === 'Critical').length;
  const majorCount = deviationsData.filter(d => d.severity === 'Major').length;
  const minorCount = deviationsData.filter(d => d.severity === 'Minor').length;

  const closedCapasCount = capaActionsData.filter(c => c.status === 'Closed').length;

  // Update KPI Cards
  document.getElementById('kpiTotalDeviations').textContent = total;
  document.getElementById('kpiOpenDeviations').textContent = openCount;
  document.getElementById('kpiCriticalIssues').textContent = criticalCount;
  document.getElementById('kpiClosedCapas').textContent = closedCapasCount;

  // Update pending badge in sidebar
  const pendingTotal = openCount + underInvestigationCount + capaAssignedCount;
  const badgeWorkflowPending = document.getElementById('badgeWorkflowPending');
  if (badgeWorkflowPending) {
    badgeWorkflowPending.textContent = pendingTotal;
  }

  // Update Status breakdown legend numbers
  document.getElementById('legendStatusOpen').textContent = openCount;
  document.getElementById('legendStatusInvestigation').textContent = underInvestigationCount;
  document.getElementById('legendStatusCapa').textContent = capaAssignedCount;
  document.getElementById('legendStatusClosed').textContent = closedCount;

  // Update Severity breakdown legend numbers
  document.getElementById('legendSeverityCritical').textContent = criticalCount;
  document.getElementById('legendSeverityMajor').textContent = majorCount;
  document.getElementById('legendSeverityMinor').textContent = minorCount;

  // Render Live Chart.js Charts
  renderStatusChart(openCount, underInvestigationCount, capaAssignedCount, closedCount);
  renderSeverityChart(criticalCount, majorCount, minorCount);

  // Render Department Progress bars
  renderDepartmentBreakdown();
}

function renderStatusChart(openCount, investigationCount, capaCount, closedCount) {
  const canvas = document.getElementById('statusChart');
  if (!canvas) return;

  if (statusChartInstance) {
    statusChartInstance.destroy();
  }

  const ctx = canvas.getContext('2d');
  statusChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Open', 'Under Investigation', 'CAPA Assigned', 'Closed'],
      datasets: [{
        data: [openCount, investigationCount, capaCount, closedCount],
        backgroundColor: [
          '#64748b', // Open (Slate)
          '#6366f1', // Under Investigation (Indigo)
          '#f59e0b', // CAPA Assigned (Amber)
          '#10b981'  // Closed (Emerald)
        ],
        hoverBackgroundColor: [
          '#475569',
          '#4f46e5',
          '#d97706',
          '#059669'
        ],
        borderWidth: 2,
        borderColor: '#ffffff',
        hoverOffset: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '72%',
      plugins: {
        legend: {
          display: true,
          position: 'bottom',
          labels: {
            boxWidth: 12,
            padding: 15,
            font: {
              family: 'Inter',
              size: 11,
              weight: '500'
            },
            color: '#475569'
          }
        },
        tooltip: {
          backgroundColor: '#0f172a',
          titleFont: { family: 'Inter', size: 12, weight: 'bold' },
          bodyFont: { family: 'Inter', size: 12 },
          padding: 10,
          cornerRadius: 8,
          callbacks: {
            label: function(context) {
              const total = context.dataset.data.reduce((a, b) => a + b, 0);
              const val = context.parsed;
              const pct = total > 0 ? ((val / total) * 100).toFixed(1) : 0;
              return ` ${context.label}: ${val} (${pct}%)`;
            }
          }
        }
      }
    }
  });
}

function renderSeverityChart(criticalCount, majorCount, minorCount) {
  const canvas = document.getElementById('severityChart');
  if (!canvas) return;

  if (severityChartInstance) {
    severityChartInstance.destroy();
  }

  const ctx = canvas.getContext('2d');
  severityChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Critical', 'Major', 'Minor'],
      datasets: [{
        label: 'Deviations by Severity',
        data: [criticalCount, majorCount, minorCount],
        backgroundColor: [
          'rgba(225, 29, 72, 0.85)', // Critical (Rose)
          'rgba(245, 158, 11, 0.85)', // Major (Amber)
          'rgba(2, 132, 199, 0.85)'   // Minor (Sky)
        ],
        borderColor: [
          '#e11d48',
          '#f59e0b',
          '#0284c7'
        ],
        borderWidth: 1.5,
        borderRadius: 8,
        barThickness: 36
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          backgroundColor: '#0f172a',
          titleFont: { family: 'Inter', size: 12, weight: 'bold' },
          bodyFont: { family: 'Inter', size: 12 },
          padding: 10,
          cornerRadius: 8,
          callbacks: {
            label: function(context) {
              return ` Non-conformances: ${context.parsed.y}`;
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            stepSize: 1,
            color: '#64748b',
            font: { family: 'Inter', size: 11 }
          },
          grid: {
            color: '#f1f5f9'
          }
        },
        x: {
          ticks: {
            color: '#334155',
            font: { family: 'Inter', size: 11, weight: '600' }
          },
          grid: {
            display: false
          }
        }
      }
    }
  });
}

function renderDepartmentBreakdown() {
  const container = document.getElementById('departmentBreakdownContainer');
  if (!container) return;

  const departments = [
    { name: 'Quality Control Lab', icon: 'flask-conical', color: 'sky' },
    { name: 'Tablet Manufacturing', icon: 'cog', color: 'indigo' },
    { name: 'Packaging', icon: 'package', color: 'amber' },
    { name: 'Warehouse', icon: 'warehouse', color: 'teal' }
  ];

  const total = deviationsData.length || 1;

  container.innerHTML = departments.map(dept => {
    const count = deviationsData.filter(d => d.department === dept.name).length;
    const pct = Math.round((count / total) * 100);
    const criticalInDept = deviationsData.filter(d => d.department === dept.name && d.severity === 'Critical').length;

    return `
      <div class="space-y-1.5 p-2 rounded-xl hover:bg-slate-50 transition">
        <div class="flex items-center justify-between text-xs">
          <span class="font-medium text-slate-800 flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full bg-${dept.color}-500"></span>
            ${dept.name}
            ${criticalInDept > 0 ? `<span class="text-[10px] bg-rose-100 text-rose-700 px-1.5 py-0.2 rounded font-bold">${criticalInDept} Critical</span>` : ''}
          </span>
          <span class="font-mono text-slate-600 font-semibold">${count} <span class="text-slate-400 font-normal">(${pct}%)</span></span>
        </div>
        <div class="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
          <div class="bg-${dept.color}-500 h-full rounded-full transition-all duration-500" style="width: ${pct}%"></div>
        </div>
      </div>
    `;
  }).join('');
}

// ==============================================================================
// TAB 2: LOG NEW DEVIATION
// ==============================================================================

function generateNextDeviationCode() {
  const currentYear = new Date().getFullYear();
  let maxSeq = 0;

  deviationsData.forEach(d => {
    if (d.deviation_code) {
      const match = d.deviation_code.match(/DEV-(\d{4})-(\d+)/);
      if (match) {
        const seq = parseInt(match[2], 10);
        if (!isNaN(seq) && seq > maxSeq) {
          maxSeq = seq;
        }
      }
    }
  });

  const nextSeq = String(maxSeq + 1).padStart(3, '0');
  return `DEV-${currentYear}-${nextSeq}`;
}

function updateNextDeviationCode() {
  const code = generateNextDeviationCode();
  const inputEl = document.getElementById('devCodeInput');
  const previewEl = document.getElementById('nextCodePreview');

  if (inputEl) inputEl.value = code;
  if (previewEl) previewEl.textContent = code;
}

function fillProduct(productName) {
  const input = document.getElementById('devProductInput');
  if (input) {
    input.value = productName;
    input.focus();
  }
}

function resetNewDeviationForm() {
  document.getElementById('newDeviationForm').reset();
  updateNextDeviationCode();
  document.getElementById('charCount').textContent = '0 characters';
  document.getElementById('devCreatedByInput').value = 'Marcus Vance (QA Director)';
}

async function handleNewDeviationSubmit(event) {
  event.preventDefault();

  const btnSubmit = document.getElementById('btnSubmitDeviation');
  btnSubmit.disabled = true;
  btnSubmit.innerHTML = `<i data-lucide="loader-2" class="w-4 h-4 animate-spin"></i><span>Recording GxP Entry...</span>`;

  try {
    const formData = new FormData(event.target);
    const deviationCode = formData.get('deviation_code') || generateNextDeviationCode();
    const batchNumber = formData.get('batch_number').trim();
    const productName = formData.get('product_name').trim();
    const department = formData.get('department');
    const severity = formData.get('severity');
    const description = formData.get('description').trim();
    const createdBy = formData.get('created_by').trim();

    if (!batchNumber || !productName || !department || !severity || !description) {
      showToast('Please fill in all mandatory GxP fields.', 'error');
      btnSubmit.disabled = false;
      btnSubmit.innerHTML = `<i data-lucide="send" class="w-4 h-4"></i><span>Submit Deviation Record</span>`;
      return;
    }

    const newDeviation = {
      id: generateUUID(),
      deviation_code: deviationCode,
      batch_number: batchNumber,
      product_name: productName,
      department: department,
      severity: severity,
      status: 'Open',
      description: description,
      created_by: createdBy,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      closed_at: null,
      closed_by: null,
      closure_notes: null,
      closure_signature_hash: null
    };

    const newAuditEntry = {
      id: generateUUID(),
      entity_type: 'deviation',
      entity_id: newDeviation.id,
      record_code: newDeviation.deviation_code,
      action: 'CREATED',
      field_changed: 'new_record',
      old_value: null,
      new_value: `Deviation Logged (${severity}): ${description.substring(0, 70)}...`,
      performed_by: createdBy,
      electronic_signature: false,
      signature_reason: null,
      changed_at: new Date().toISOString()
    };

    // Live Supabase Insert
    if (isSupabaseLive && supabaseClient) {
      const { error: devError } = await supabaseClient.from('deviations').insert([newDeviation]);
      if (devError) throw devError;

      const { error: auditError } = await supabaseClient.from('audit_trail').insert([newAuditEntry]);
      if (auditError) console.warn('Audit trail insert error in Supabase:', auditError);
    }

    // Update local state
    deviationsData.unshift(newDeviation);
    auditTrailData.unshift(newAuditEntry);
    persistLocalStorage();

    showToast(`Deviation ${deviationCode} successfully registered under cGMP.`, 'success');
    resetNewDeviationForm();

    // Redirect to workflow tab to see the new record
    switchTab('workflow');
  } catch (err) {
    console.error('Error creating deviation:', err);
    showToast(`Error creating deviation: ${err.message || 'Check database connection'}`, 'error');
  } finally {
    btnSubmit.disabled = false;
    btnSubmit.innerHTML = `<i data-lucide="send" class="w-4 h-4"></i><span>Submit Deviation Record</span>`;
    if (window.lucide) lucide.createIcons();
  }
}

// ==============================================================================
// TAB 3: DEVIATION & CAPA WORKFLOW TABLE & ACTIONS
// ==============================================================================

function renderWorkflowTable() {
  const tbody = document.getElementById('workflowTableBody');
  const emptyState = document.getElementById('workflowEmptyState');
  if (!tbody) return;

  const searchTerm = (document.getElementById('workflowSearchInput')?.value || '').toLowerCase().trim();
  const severityFilter = document.getElementById('workflowSeverityFilter')?.value || 'ALL';
  const statusFilter = document.getElementById('workflowStatusFilter')?.value || 'ALL';
  const deptFilter = document.getElementById('workflowDeptFilter')?.value || 'ALL';

  // Apply filters
  const filtered = deviationsData.filter(item => {
    const matchesSearch = !searchTerm ||
      item.deviation_code.toLowerCase().includes(searchTerm) ||
      item.product_name.toLowerCase().includes(searchTerm) ||
      item.batch_number.toLowerCase().includes(searchTerm) ||
      item.description.toLowerCase().includes(searchTerm);

    const matchesSeverity = severityFilter === 'ALL' || item.severity === severityFilter;
    const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;
    const matchesDept = deptFilter === 'ALL' || item.department === deptFilter;

    return matchesSearch && matchesSeverity && matchesStatus && matchesDept;
  });

  document.getElementById('workflowShownCount').textContent = filtered.length;
  document.getElementById('workflowTotalCount').textContent = deviationsData.length;

  if (filtered.length === 0) {
    tbody.innerHTML = '';
    emptyState.classList.remove('hidden');
    return;
  }

  emptyState.classList.add('hidden');

  tbody.innerHTML = filtered.map(item => {
    // Severity styling
    let severityBadge = '';
    if (item.severity === 'Critical') {
      severityBadge = `<span class="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-rose-100 text-rose-800 border border-rose-200">
        <i data-lucide="alert-octagon" class="w-3 h-3 mr-1 text-rose-600"></i>Critical
      </span>`;
    } else if (item.severity === 'Major') {
      severityBadge = `<span class="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
        <i data-lucide="alert-triangle" class="w-3 h-3 mr-1 text-amber-600"></i>Major
      </span>`;
    } else {
      severityBadge = `<span class="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-sky-100 text-sky-800 border border-sky-200">
        <i data-lucide="info" class="w-3 h-3 mr-1 text-sky-600"></i>Minor
      </span>`;
    }

    // Status styling
    let statusBadge = '';
    if (item.status === 'Open') {
      statusBadge = `<span class="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 text-slate-800 border border-slate-300">
        <span class="w-1.5 h-1.5 rounded-full bg-slate-500 mr-1.5 animate-pulse"></span>Open
      </span>`;
    } else if (item.status === 'Under Investigation') {
      statusBadge = `<span class="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-indigo-100 text-indigo-800 border border-indigo-200">
        <span class="w-1.5 h-1.5 rounded-full bg-indigo-600 mr-1.5 animate-pulse"></span>Under Investigation
      </span>`;
    } else if (item.status === 'CAPA Assigned') {
      statusBadge = `<span class="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-100 text-amber-900 border border-amber-200">
        <span class="w-1.5 h-1.5 rounded-full bg-amber-600 mr-1.5"></span>CAPA Assigned
      </span>`;
    } else if (item.status === 'Closed') {
      statusBadge = `<span class="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
        <i data-lucide="check-check" class="w-3 h-3 mr-1 text-emerald-600"></i>Closed
      </span>`;
    }

    // Check linked CAPA
    const linkedCapa = capaActionsData.find(c => c.deviation_id === item.id || c.deviation_code === item.deviation_code);
    let capaDisplay = '';
    if (linkedCapa) {
      capaDisplay = `
        <div class="space-y-0.5">
          <span class="font-mono font-bold text-sky-700 bg-sky-50 px-1.5 py-0.5 rounded border border-sky-200">${linkedCapa.capa_code}</span>
          <div class="text-[10px] text-slate-500 truncate max-w-[150px]">${linkedCapa.capa_type}</div>
        </div>
      `;
    } else {
      capaDisplay = `<span class="text-slate-400 italic">None assigned</span>`;
    }

    // Action buttons based on status
    let actionButtons = `
      <div class="flex items-center justify-end space-x-1.5">
        <button onclick="openDetailsModal('${item.id}')" class="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition" title="View Full Dossier">
          <i data-lucide="eye" class="w-4 h-4"></i>
        </button>
    `;

    // 1. Advance to Under Investigation
    if (item.status === 'Open') {
      actionButtons += `
        <button onclick="advanceToUnderInvestigation('${item.id}')" class="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 transition" title="Start Investigation">
          <i data-lucide="play" class="w-3 h-3"></i>
          <span>Investigate</span>
        </button>
      `;
    }

    // 2. Assign CAPA
    if (item.status === 'Open' || item.status === 'Under Investigation') {
      actionButtons += `
        <button onclick="openCapaModal('${item.id}')" class="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 transition" title="Assign Corrective/Preventive Action">
          <i data-lucide="clipboard-plus" class="w-3 h-3"></i>
          <span>Assign CAPA</span>
        </button>
      `;
    }

    // 3. Close Deviation with 21 CFR Part 11 Electronic Signature
    if (item.status !== 'Closed') {
      actionButtons += `
        <button onclick="openEsignModal('${item.id}')" class="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition" title="21 CFR Part 11 Electronic Signature Sign-off">
          <i data-lucide="check" class="w-3 h-3"></i>
          <span>Close Deviation</span>
        </button>
      `;
    } else {
      actionButtons += `
        <span class="inline-flex items-center space-x-1 px-2 py-1 text-[11px] text-emerald-700 font-mono font-medium" title="Signed under 21 CFR Part 11">
          <i data-lucide="lock" class="w-3 h-3 text-emerald-600"></i>
          <span>Signed</span>
        </span>
      `;
    }

    actionButtons += `</div>`;

    const formattedDate = formatDate(item.created_at);

    return `
      <tr class="hover:bg-slate-50/80 transition-colors">
        <td class="py-2.5 px-3">
          <div class="font-mono font-bold text-slate-900">${item.deviation_code}</div>
          <div class="text-[10px] text-slate-400">${formattedDate}</div>
        </td>
        <td class="py-2.5 px-3">
          <div class="font-semibold text-slate-800">${escapeHtml(item.product_name)}</div>
          <div class="font-mono text-[10px] text-slate-500">Lot: ${escapeHtml(item.batch_number)}</div>
        </td>
        <td class="py-2.5 px-3 text-slate-700">
          <span class="px-2 py-0.5 rounded-md bg-slate-100 text-[10px] whitespace-nowrap">${escapeHtml(item.department)}</span>
        </td>
        <td class="py-2.5 px-2 text-center">${severityBadge}</td>
        <td class="py-2.5 px-2 text-center">${statusBadge}</td>
        <td class="py-2.5 px-3">${capaDisplay}</td>
        <td class="py-2.5 px-3 text-right whitespace-nowrap">${actionButtons}</td>
      </tr>
    `;
  }).join('');

  if (window.lucide) lucide.createIcons();
}

function applyWorkflowFilters() {
  renderWorkflowTable();
}

function resetWorkflowFilters() {
  document.getElementById('workflowSearchInput').value = '';
  document.getElementById('workflowSeverityFilter').value = 'ALL';
  document.getElementById('workflowStatusFilter').value = 'ALL';
  document.getElementById('workflowDeptFilter').value = 'ALL';
  renderWorkflowTable();
}

// Action 1: Advance status from Open -> Under Investigation
async function advanceToUnderInvestigation(id) {
  const deviation = deviationsData.find(d => d.id === id);
  if (!deviation) return;

  const prevStatus = deviation.status;
  const newStatus = 'Under Investigation';
  const timestamp = new Date().toISOString();
  const performedBy = 'Marcus Vance (QA Director)';

  const auditEntry = {
    id: generateUUID(),
    entity_type: 'deviation',
    entity_id: deviation.id,
    record_code: deviation.deviation_code,
    action: 'STATUS_CHANGE',
    field_changed: 'status',
    old_value: prevStatus,
    new_value: newStatus,
    performed_by: performedBy,
    electronic_signature: false,
    signature_reason: 'Investigation phase officially opened following initial risk assessment.',
    changed_at: timestamp
  };

  try {
    if (isSupabaseLive && supabaseClient) {
      await supabaseClient.from('deviations').update({
        status: newStatus,
        updated_at: timestamp
      }).eq('id', id);

      await supabaseClient.from('audit_trail').insert([auditEntry]);
    }

    deviation.status = newStatus;
    deviation.updated_at = timestamp;
    auditTrailData.unshift(auditEntry);
    persistLocalStorage();

    showToast(`${deviation.deviation_code} advanced to 'Under Investigation'.`, 'success');
    renderDashboard();
    renderWorkflowTable();
    renderAuditTrailTable();
  } catch (err) {
    console.error('Error updating status:', err);
    showToast(`Error: ${err.message}`, 'error');
  }
}

// ==============================================================================
// MODAL & ACTION 2: ASSIGN CAPA
// ==============================================================================

function generateNextCapaCode() {
  const currentYear = new Date().getFullYear();
  let maxSeq = 0;

  capaActionsData.forEach(c => {
    if (c.capa_code) {
      const match = c.capa_code.match(/CAPA-(\d{4})-(\d+)/);
      if (match) {
        const seq = parseInt(match[2], 10);
        if (!isNaN(seq) && seq > maxSeq) {
          maxSeq = seq;
        }
      }
    }
  });

  const nextSeq = String(maxSeq + 1).padStart(3, '0');
  return `CAPA-${currentYear}-${nextSeq}`;
}

function openCapaModal(deviationId) {
  const deviation = deviationsData.find(d => d.id === deviationId);
  if (!deviation) return;

  document.getElementById('capaDeviationId').value = deviation.id;
  document.getElementById('capaDeviationCode').value = deviation.deviation_code;
  document.getElementById('capaModalDevCode').textContent = deviation.deviation_code;
  document.getElementById('capaModalProduct').textContent = `${deviation.product_name} (Lot: ${deviation.batch_number})`;

  const nextCode = generateNextCapaCode();
  document.getElementById('capaCodeInput').value = nextCode;

  // Set default target date to 14 days in future
  const targetDateInput = document.getElementById('capaTargetDate');
  const d = new Date();
  d.setDate(d.getDate() + 14);
  targetDateInput.value = d.toISOString().split('T')[0];

  document.getElementById('capaAssignedTo').value = deviation.created_by || 'Alex Chen (Process Lead)';
  document.getElementById('capaActionPlan').value = '';

  const modal = document.getElementById('capaModal');
  modal.classList.remove('hidden');
  if (window.lucide) lucide.createIcons();
}

function closeCapaModal() {
  document.getElementById('capaModal').classList.add('hidden');
}

async function handleCapaSubmit(event) {
  event.preventDefault();

  const devId = document.getElementById('capaDeviationId').value;
  const devCode = document.getElementById('capaDeviationCode').value;
  const capaCode = document.getElementById('capaCodeInput').value;
  const capaType = document.getElementById('capaTypeSelect').value;
  const actionPlan = document.getElementById('capaActionPlan').value.trim();
  const assignedTo = document.getElementById('capaAssignedTo').value.trim();
  const targetDate = document.getElementById('capaTargetDate').value;
  const createdBy = 'Marcus Vance (QA Director)';

  if (!actionPlan || !assignedTo || !targetDate) {
    showToast('Please provide all mandatory CAPA plan details.', 'error');
    return;
  }

  const btnSave = document.getElementById('btnSaveCapa');
  btnSave.disabled = true;
  btnSave.innerHTML = `<i data-lucide="loader-2" class="w-4 h-4 animate-spin"></i><span>Saving CAPA...</span>`;

  const newCapa = {
    id: generateUUID(),
    capa_code: capaCode,
    deviation_id: devId,
    deviation_code: devCode,
    capa_type: capaType,
    action_plan: actionPlan,
    assigned_to: assignedTo,
    target_date: targetDate,
    status: 'In Progress',
    created_by: createdBy,
    created_at: new Date().toISOString(),
    completed_at: null
  };

  const auditEntry = {
    id: generateUUID(),
    entity_type: 'capa_action',
    entity_id: newCapa.id,
    record_code: devCode,
    action: 'CAPA_ASSIGNED',
    field_changed: 'capa_action',
    old_value: null,
    new_value: `Assigned ${capaCode} (${capaType}): ${actionPlan.substring(0, 70)}... [Target: ${targetDate}]`,
    performed_by: createdBy,
    electronic_signature: false,
    signature_reason: null,
    changed_at: new Date().toISOString()
  };

  try {
    if (isSupabaseLive && supabaseClient) {
      const { error: capaError } = await supabaseClient.from('capa_actions').insert([newCapa]);
      if (capaError) throw capaError;

      // Update deviation status to 'CAPA Assigned'
      await supabaseClient.from('deviations').update({
        status: 'CAPA Assigned',
        updated_at: new Date().toISOString()
      }).eq('id', devId);

      await supabaseClient.from('audit_trail').insert([auditEntry]);
    }

    // Update local state
    capaActionsData.unshift(newCapa);
    const deviation = deviationsData.find(d => d.id === devId);
    if (deviation) {
      deviation.status = 'CAPA Assigned';
      deviation.updated_at = new Date().toISOString();
    }
    auditTrailData.unshift(auditEntry);
    persistLocalStorage();

    closeCapaModal();
    showToast(`${capaCode} assigned and linked to ${devCode}.`, 'success');
    renderDashboard();
    renderWorkflowTable();
    renderAuditTrailTable();
  } catch (err) {
    console.error('Error assigning CAPA:', err);
    showToast(`Error assigning CAPA: ${err.message}`, 'error');
  } finally {
    btnSave.disabled = false;
    btnSave.innerHTML = `<i data-lucide="check" class="w-4 h-4"></i><span>Save CAPA & Advance Status</span>`;
    if (window.lucide) lucide.createIcons();
  }
}

// ==============================================================================
// MODAL & ACTION 3: 21 CFR PART 11 ELECTRONIC SIGNATURE CLOSURE
// ==============================================================================

function openEsignModal(deviationId) {
  const deviation = deviationsData.find(d => d.id === deviationId);
  if (!deviation) return;

  document.getElementById('esignDeviationId').value = deviation.id;
  document.getElementById('esignDeviationCode').value = deviation.deviation_code;
  document.getElementById('esignCodeDisplay').textContent = `${deviation.deviation_code} (${deviation.product_name})`;
  document.getElementById('esignPin').value = '';
  document.getElementById('esignErrorText').classList.add('hidden');
  document.getElementById('esignTimestampPreview').textContent = new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC';

  const modal = document.getElementById('esignModal');
  modal.classList.remove('hidden');
  document.getElementById('esignPin').focus();
  if (window.lucide) lucide.createIcons();
}

function closeEsignModal() {
  document.getElementById('esignModal').classList.add('hidden');
}

async function handleEsignSubmit(event) {
  event.preventDefault();

  const devId = document.getElementById('esignDeviationId').value;
  const devCode = document.getElementById('esignDeviationCode').value;
  const reviewerName = document.getElementById('esignReviewerName').value.trim();
  const pin = document.getElementById('esignPin').value.trim();
  const closureNotes = document.getElementById('esignClosureNotes').value.trim();
  const errorText = document.getElementById('esignErrorText');

  // Verify PIN (Default PIN: 1234 as instructed)
  if (pin !== '1234') {
    errorText.textContent = 'Authentication Failed: Invalid 4-Digit Security PIN (Demo PIN is 1234).';
    errorText.classList.remove('hidden');
    return;
  }

  errorText.classList.add('hidden');

  const btnConfirm = document.getElementById('btnConfirmEsign');
  btnConfirm.disabled = true;
  btnConfirm.innerHTML = `<i data-lucide="loader-2" class="w-4 h-4 animate-spin"></i><span>Generating E-Signature...</span>`;

  const deviation = deviationsData.find(d => d.id === devId);
  const prevStatus = deviation ? deviation.status : 'CAPA Assigned';
  const timestamp = new Date().toISOString();
  const signatureHash = 'SIG-SHA256-' + Math.random().toString(36).substring(2, 10).toUpperCase() + '-' + Date.now().toString(36).toUpperCase();

  const auditEntry = {
    id: generateUUID(),
    entity_type: 'deviation',
    entity_id: devId,
    record_code: devCode,
    action: 'CLOSED_ESIGN',
    field_changed: 'status',
    old_value: prevStatus,
    new_value: 'Closed',
    performed_by: reviewerName,
    electronic_signature: true,
    signature_reason: `21 CFR Part 11 Electronic Signature Verified. Justification: ${closureNotes} [Auth-Hash: ${signatureHash}]`,
    changed_at: timestamp
  };

  try {
    if (isSupabaseLive && supabaseClient) {
      await supabaseClient.from('deviations').update({
        status: 'Closed',
        closed_at: timestamp,
        closed_by: reviewerName,
        closure_notes: closureNotes,
        closure_signature_hash: signatureHash,
        updated_at: timestamp
      }).eq('id', devId);

      // Close associated CAPA if needed
      await supabaseClient.from('capa_actions').update({
        status: 'Closed',
        completed_at: timestamp
      }).eq('deviation_id', devId);

      await supabaseClient.from('audit_trail').insert([auditEntry]);
    }

    // Update local state
    if (deviation) {
      deviation.status = 'Closed';
      deviation.closed_at = timestamp;
      deviation.closed_by = reviewerName;
      deviation.closure_notes = closureNotes;
      deviation.closure_signature_hash = signatureHash;
      deviation.updated_at = timestamp;
    }

    // Also close linked CAPAs
    capaActionsData.forEach(c => {
      if (c.deviation_id === devId || c.deviation_code === devCode) {
        c.status = 'Closed';
        c.completed_at = timestamp;
      }
    });

    auditTrailData.unshift(auditEntry);
    persistLocalStorage();

    closeEsignModal();
    showToast(`21 CFR Part 11 Signature Validated: ${devCode} formally Closed!`, 'success');

    renderDashboard();
    renderWorkflowTable();
    renderAuditTrailTable();
  } catch (err) {
    console.error('Error closing deviation:', err);
    showToast(`Closure error: ${err.message}`, 'error');
  } finally {
    btnConfirm.disabled = false;
    btnConfirm.innerHTML = `<i data-lucide="check" class="w-4 h-4"></i><span>Authorize & Close Deviation</span>`;
    if (window.lucide) lucide.createIcons();
  }
}

// ==============================================================================
// TAB 4: IMMUTABLE AUDIT TRAIL TABLE
// ==============================================================================

function renderAuditTrailTable() {
  const tbody = document.getElementById('auditTableBody');
  const emptyState = document.getElementById('auditEmptyState');
  if (!tbody) return;

  const searchTerm = (document.getElementById('auditSearchInput')?.value || '').toLowerCase().trim();
  const actionFilter = document.getElementById('auditActionFilter')?.value || 'ALL';

  // Sort strictly by changed_at descending
  const sorted = [...auditTrailData].sort((a, b) => new Date(b.changed_at) - new Date(a.changed_at));

  const filtered = sorted.filter(item => {
    const matchesSearch = !searchTerm ||
      item.record_code.toLowerCase().includes(searchTerm) ||
      item.performed_by.toLowerCase().includes(searchTerm) ||
      (item.new_value && item.new_value.toLowerCase().includes(searchTerm)) ||
      (item.signature_reason && item.signature_reason.toLowerCase().includes(searchTerm));

    const matchesAction = actionFilter === 'ALL' || item.action === actionFilter;

    return matchesSearch && matchesAction;
  });

  document.getElementById('auditShownCount').textContent = filtered.length;

  if (filtered.length === 0) {
    tbody.innerHTML = '';
    emptyState.classList.remove('hidden');
    return;
  }

  emptyState.classList.add('hidden');

  tbody.innerHTML = filtered.map(item => {
    // Action badge
    let actionBadge = '';
    if (item.action === 'CREATED') {
      actionBadge = `<span class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-sky-100 text-sky-800 border border-sky-200">
        <i data-lucide="plus-circle" class="w-3 h-3 mr-1"></i>CREATED
      </span>`;
    } else if (item.action === 'STATUS_CHANGE') {
      actionBadge = `<span class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-100 text-indigo-800 border border-indigo-200">
        <i data-lucide="git-commit" class="w-3 h-3 mr-1"></i>STATUS_CHANGE
      </span>`;
    } else if (item.action === 'CAPA_ASSIGNED') {
      actionBadge = `<span class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-200">
        <i data-lucide="clipboard" class="w-3 h-3 mr-1"></i>CAPA_ASSIGNED
      </span>`;
    } else if (item.action === 'CLOSED_ESIGN') {
      actionBadge = `<span class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">
        <i data-lucide="lock" class="w-3 h-3 mr-1 text-emerald-600"></i>CLOSED_ESIGN
      </span>`;
    }

    // 21 CFR Part 11 Electronic Signature badge
    let esignCell = '';
    if (item.electronic_signature) {
      esignCell = `
        <div class="space-y-1">
          <span class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-700 border border-emerald-500/30">
            <i data-lucide="fingerprint" class="w-3 h-3 mr-1 text-emerald-600"></i>21 CFR 11 Verified
          </span>
          <div class="text-[10px] text-slate-500 max-w-xs line-clamp-2" title="${escapeHtml(item.signature_reason || '')}">
            ${escapeHtml(item.signature_reason || '')}
          </div>
        </div>
      `;
    } else {
      esignCell = `<span class="text-slate-400 text-[11px] font-mono">System Audit Log</span>`;
    }

    // Detail text
    let detailText = '';
    if (item.old_value && item.new_value) {
      detailText = `
        <div class="flex items-center space-x-1.5 font-mono text-[11px]">
          <span class="text-slate-500 line-through">${escapeHtml(item.old_value)}</span>
          <i data-lucide="arrow-right" class="w-3 h-3 text-slate-400"></i>
          <span class="text-slate-900 font-bold">${escapeHtml(item.new_value)}</span>
        </div>
      `;
    } else {
      detailText = `<span class="text-slate-800 font-medium">${escapeHtml(item.new_value || '')}</span>`;
    }

    const timestampFormatted = formatDateTime(item.changed_at);

    return `
      <tr class="hover:bg-slate-50/80 transition-colors">
        <td class="py-3 px-4 font-mono text-[11px] text-slate-600 whitespace-nowrap">
          ${timestampFormatted}
        </td>
        <td class="py-3 px-4 font-mono font-bold text-sky-700">
          ${item.record_code}
        </td>
        <td class="py-3 px-4">${actionBadge}</td>
        <td class="py-3 px-4 max-w-md">${detailText}</td>
        <td class="py-3 px-4 text-slate-800 font-semibold">${escapeHtml(item.performed_by)}</td>
        <td class="py-3 px-4">${esignCell}</td>
      </tr>
    `;
  }).join('');

  if (window.lucide) lucide.createIcons();
}

function applyAuditFilters() {
  renderAuditTrailTable();
}

function exportAuditTrailCSV() {
  if (auditTrailData.length === 0) {
    showToast('No audit records to export.', 'error');
    return;
  }

  const sorted = [...auditTrailData].sort((a, b) => new Date(b.changed_at) - new Date(a.changed_at));

  const headers = ['Timestamp_UTC', 'Record_Code', 'Action', 'Field_Changed', 'Old_Value', 'New_Value', 'Performed_By', 'Electronic_Signature_21CFR11', 'Signature_Reason'];
  
  const csvRows = [headers.join(',')];

  sorted.forEach(row => {
    const values = [
      `"${row.changed_at}"`,
      `"${row.record_code}"`,
      `"${row.action}"`,
      `"${row.field_changed || ''}"`,
      `"${(row.old_value || '').replace(/"/g, '""')}"`,
      `"${(row.new_value || '').replace(/"/g, '""')}"`,
      `"${row.performed_by}"`,
      `"${row.electronic_signature ? 'TRUE' : 'FALSE'}"`,
      `"${(row.signature_reason || '').replace(/"/g, '""')}"`
    ];
    csvRows.push(values.join(','));
  });

  const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `PharmaQMS_AuditTrail_${new Date().toISOString().substring(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);

  showToast('GxP Audit Trail CSV downloaded successfully.', 'success');
}

// ==============================================================================
// DETAILS DOSSIER MODAL
// ==============================================================================

function openDetailsModal(id) {
  const deviation = deviationsData.find(d => d.id === id);
  if (!deviation) return;

  document.getElementById('detailsModalTitle').textContent = deviation.deviation_code;
  
  const sevEl = document.getElementById('detailsModalSeverityBadge');
  sevEl.textContent = deviation.severity;
  sevEl.className = `text-xs px-2.5 py-0.5 rounded-full font-semibold ${
    deviation.severity === 'Critical' ? 'bg-rose-100 text-rose-800' :
    deviation.severity === 'Major' ? 'bg-amber-100 text-amber-800' : 'bg-sky-100 text-sky-800'
  }`;

  const statusEl = document.getElementById('detailsModalStatusBadge');
  statusEl.textContent = deviation.status;
  statusEl.className = `text-xs px-2.5 py-0.5 rounded-full font-semibold ${
    deviation.status === 'Closed' ? 'bg-emerald-100 text-emerald-800' :
    deviation.status === 'CAPA Assigned' ? 'bg-amber-100 text-amber-900' :
    deviation.status === 'Under Investigation' ? 'bg-indigo-100 text-indigo-800' : 'bg-slate-100 text-slate-800'
  }`;

  const linkedCapas = capaActionsData.filter(c => c.deviation_id === deviation.id || c.deviation_code === deviation.deviation_code);
  const historyEntries = auditTrailData.filter(a => a.record_code === deviation.deviation_code);

  const bodyEl = document.getElementById('detailsModalBody');
  bodyEl.innerHTML = `
    <!-- Top Details Grid -->
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
      <div>
        <span class="text-slate-400 block text-[10px] uppercase font-semibold">Product Name</span>
        <span class="font-bold text-slate-800">${escapeHtml(deviation.product_name)}</span>
      </div>
      <div>
        <span class="text-slate-400 block text-[10px] uppercase font-semibold">Batch / Lot No.</span>
        <span class="font-mono font-bold text-slate-800">${escapeHtml(deviation.batch_number)}</span>
      </div>
      <div>
        <span class="text-slate-400 block text-[10px] uppercase font-semibold">Department</span>
        <span class="font-semibold text-slate-800">${escapeHtml(deviation.department)}</span>
      </div>
      <div>
        <span class="text-slate-400 block text-[10px] uppercase font-semibold">Initiated By</span>
        <span class="font-semibold text-slate-800">${escapeHtml(deviation.created_by)}</span>
      </div>
    </div>

    <!-- Description -->
    <div>
      <h4 class="font-bold text-slate-900 uppercase tracking-wider text-[11px] mb-1.5">Observation & Factual Narrative</h4>
      <div class="p-3.5 rounded-xl bg-white border border-slate-200 text-slate-800 leading-relaxed">
        ${escapeHtml(deviation.description)}
      </div>
    </div>

    <!-- 21 CFR Part 11 Closure Stamp if closed -->
    ${deviation.status === 'Closed' ? `
      <div class="p-4 rounded-xl cfr-stamp space-y-1">
        <div class="flex items-center justify-between">
          <span class="font-bold text-teal-900 flex items-center gap-1.5">
            <i data-lucide="award" class="w-4 h-4 text-teal-700"></i>
            21 CFR Part 11 Verified Electronic Sign-off
          </span>
          <span class="font-mono text-[10px] bg-teal-100 text-teal-800 px-2 py-0.5 rounded font-bold">${deviation.closure_signature_hash || 'SIG-VALIDATED'}</span>
        </div>
        <p class="text-teal-800 text-[11px] pt-1"><strong>Authorizing Reviewer:</strong> ${escapeHtml(deviation.closed_by || 'QA Reviewer')} on ${formatDateTime(deviation.closed_at)}</p>
        <p class="text-teal-700 text-[11px]"><strong>Closure Justification:</strong> ${escapeHtml(deviation.closure_notes || 'All remediation targets completed.')}</p>
      </div>
    ` : ''}

    <!-- Linked CAPAs -->
    <div>
      <h4 class="font-bold text-slate-900 uppercase tracking-wider text-[11px] mb-1.5 flex items-center justify-between">
        <span>Linked Corrective & Preventive Actions (${linkedCapas.length})</span>
      </h4>
      ${linkedCapas.length === 0 ? `
        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-500 italic">No CAPA assigned to this deviation yet.</div>
      ` : `
        <div class="space-y-2">
          ${linkedCapas.map(capa => `
            <div class="p-3 bg-white border border-slate-200 rounded-xl space-y-1.5">
              <div class="flex items-center justify-between">
                <span class="font-mono font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded border border-sky-200">${capa.capa_code}</span>
                <span class="font-bold text-[10px] px-2 py-0.5 rounded ${capa.status === 'Closed' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">${capa.status}</span>
              </div>
              <p class="text-slate-800 font-medium">${escapeHtml(capa.action_plan)}</p>
              <div class="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                <span>Lead: <strong>${escapeHtml(capa.assigned_to)}</strong></span>
                <span>Target Due: <strong>${capa.target_date}</strong></span>
              </div>
            </div>
          `).join('')}
        </div>
      `}
    </div>

    <!-- Chronological Audit History -->
    <div>
      <h4 class="font-bold text-slate-900 uppercase tracking-wider text-[11px] mb-1.5">Deviation Lifecycle Timeline</h4>
      <div class="space-y-2 border-l-2 border-slate-200 pl-3 ml-1">
        ${historyEntries.map(entry => `
          <div class="relative text-[11px] space-y-0.5">
            <span class="absolute -left-[19px] top-1 w-2.5 h-2.5 rounded-full bg-sky-500 ring-4 ring-white"></span>
            <div class="flex items-center justify-between">
              <span class="font-bold text-slate-800">${entry.action}</span>
              <span class="font-mono text-slate-400 text-[10px]">${formatDateTime(entry.changed_at)}</span>
            </div>
            <div class="text-slate-600">${escapeHtml(entry.new_value || '')}</div>
            <div class="text-[10px] text-slate-400">By: ${escapeHtml(entry.performed_by)}</div>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  document.getElementById('detailsModal').classList.remove('hidden');
  if (window.lucide) lucide.createIcons();
}

function closeDetailsModal() {
  document.getElementById('detailsModal').classList.add('hidden');
}

// ==============================================================================
// SUPABASE CONFIG MODAL
// ==============================================================================

function openConfigModal() {
  document.getElementById('configModal').classList.remove('hidden');
  if (window.lucide) lucide.createIcons();
}

function closeConfigModal() {
  document.getElementById('configModal').classList.add('hidden');
}

async function saveSupabaseConfig() {
  const url = document.getElementById('configUrlInput').value.trim();
  const key = document.getElementById('configKeyInput').value.trim();
  const msgEl = document.getElementById('configStatusMessage');

  if (!url || !key) {
    showToast('Please enter both Supabase URL and Anon Key.', 'error');
    return;
  }

  msgEl.className = 'text-xs font-medium text-sky-600';
  msgEl.textContent = 'Testing connection to Supabase tables...';
  msgEl.classList.remove('hidden');

  try {
    const testClient = window.supabase.createClient(url, key);
    const { data, error } = await testClient.from('deviations').select('id').limit(1);

    if (error) throw error;

    // Save
    localStorage.setItem('PHARMA_SUPABASE_URL', url);
    localStorage.setItem('PHARMA_SUPABASE_ANON_KEY', key);

    supabaseClient = testClient;
    isSupabaseLive = true;
    updateDbStatusUI(true, 'Supabase Connected');

    await loadDataFromSupabase();
    renderDashboard();
    renderWorkflowTable();
    renderAuditTrailTable();

    msgEl.className = 'text-xs font-medium text-emerald-600';
    msgEl.textContent = 'Connection successful! Live PostgreSQL active.';
    showToast('Supabase successfully connected and synced.', 'success');

    setTimeout(() => {
      closeConfigModal();
    }, 1200);
  } catch (err) {
    msgEl.className = 'text-xs font-medium text-rose-600';
    msgEl.textContent = `Connection failed: ${err.message}. Make sure schema.sql has been executed in your Supabase project.`;
  }
}

function loadSchemaInstructions() {
  alert('Execute the provided schema.sql in your Supabase SQL Editor to create tables: deviations, capa_actions, and audit_trail.');
}

// ==============================================================================
// UTILITIES & HELPERS
// ==============================================================================

function initClock() {
  const clockEl = document.getElementById('liveClock');
  const esignClock = document.getElementById('esignTimestampPreview');

  function update() {
    const now = new Date();
    const str = now.toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
    if (clockEl) clockEl.textContent = str;
    if (esignClock) esignClock.textContent = str;
  }

  update();
  setInterval(update, 1000);
}

function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

function formatDate(isoStr) {
  if (!isoStr) return '--';
  try {
    const d = new Date(isoStr);
    return d.toISOString().substring(0, 10);
  } catch {
    return isoStr;
  }
}

function formatDateTime(isoStr) {
  if (!isoStr) return '--';
  try {
    const d = new Date(isoStr);
    return d.toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
  } catch {
    return isoStr;
  }
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  const id = 'toast-' + Date.now();
  toast.id = id;

  let bgClass = 'bg-slate-900 text-white';
  let iconName = 'info';

  if (type === 'success') {
    bgClass = 'bg-emerald-900 text-emerald-100 border border-emerald-700';
    iconName = 'check-circle-2';
  } else if (type === 'error') {
    bgClass = 'bg-rose-900 text-rose-100 border border-rose-700';
    iconName = 'alert-octagon';
  }

  toast.className = `toast ${bgClass} px-4 py-3 rounded-xl shadow-xl flex items-center space-x-2.5 text-xs font-medium max-w-sm`;
  toast.innerHTML = `
    <i data-lucide="${iconName}" class="w-4 h-4 flex-shrink-0"></i>
    <span class="flex-1">${escapeHtml(message)}</span>
    <button onclick="document.getElementById('${id}').remove()" class="text-white/60 hover:text-white transition">
      <i data-lucide="x" class="w-3.5 h-3.5"></i>
    </button>
  `;

  container.appendChild(toast);
  if (window.lucide) lucide.createIcons();

  setTimeout(() => {
    if (document.getElementById(id)) {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(-10px)';
      setTimeout(() => toast.remove(), 300);
    }
  }, 4500);
}
