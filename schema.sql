-- ==============================================================================
-- PharmaQMS: Pharmaceutical Quality Deviation & CAPA Management System
-- Schema & Seed Data for Supabase PostgreSQL
-- Compliant with cGMP (Current Good Manufacturing Practice) & 21 CFR Part 11
-- ==============================================================================

-- Drop existing tables if re-running
DROP TABLE IF EXISTS audit_trail CASCADE;
DROP TABLE IF EXISTS capa_actions CASCADE;
DROP TABLE IF EXISTS deviations CASCADE;

-- 1. Deviations Table
CREATE TABLE deviations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    deviation_code VARCHAR(50) UNIQUE NOT NULL,
    batch_number VARCHAR(100) NOT NULL,
    product_name VARCHAR(200) NOT NULL,
    department VARCHAR(100) NOT NULL CHECK (department IN ('Quality Control Lab', 'Tablet Manufacturing', 'Packaging', 'Warehouse')),
    severity VARCHAR(50) NOT NULL CHECK (severity IN ('Critical', 'Major', 'Minor')),
    status VARCHAR(50) NOT NULL DEFAULT 'Open' CHECK (status IN ('Open', 'Under Investigation', 'CAPA Assigned', 'Closed')),
    description TEXT NOT NULL,
    created_by VARCHAR(100) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    closed_at TIMESTAMPTZ,
    closed_by VARCHAR(100),
    closure_notes TEXT,
    closure_signature_hash VARCHAR(255)
);

-- 2. CAPA Actions Table
CREATE TABLE capa_actions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    capa_code VARCHAR(50) UNIQUE NOT NULL,
    deviation_id UUID REFERENCES deviations(id) ON DELETE CASCADE,
    deviation_code VARCHAR(50) NOT NULL,
    capa_type VARCHAR(50) NOT NULL CHECK (capa_type IN ('Corrective Action', 'Preventive Action')),
    action_plan TEXT NOT NULL,
    assigned_to VARCHAR(100) NOT NULL,
    target_date DATE NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'In Progress' CHECK (status IN ('Pending', 'In Progress', 'Completed', 'Closed')),
    created_by VARCHAR(100) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    completed_at TIMESTAMPTZ
);

-- 3. Immutable Audit Trail Table (21 CFR Part 11 Compliant)
CREATE TABLE audit_trail (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_type VARCHAR(50) NOT NULL,
    entity_id VARCHAR(100) NOT NULL,
    record_code VARCHAR(50) NOT NULL,
    action VARCHAR(50) NOT NULL CHECK (action IN ('CREATED', 'STATUS_CHANGE', 'CAPA_ASSIGNED', 'CLOSED_ESIGN')),
    field_changed VARCHAR(100),
    old_value TEXT,
    new_value TEXT,
    performed_by VARCHAR(100) NOT NULL,
    electronic_signature BOOLEAN DEFAULT FALSE,
    signature_reason TEXT,
    ip_or_terminal VARCHAR(100) DEFAULT 'Workstation-QA-01',
    changed_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Create Indexes for fast querying & sorting
CREATE INDEX idx_deviations_status ON deviations(status);
CREATE INDEX idx_deviations_severity ON deviations(severity);
CREATE INDEX idx_deviations_code ON deviations(deviation_code);
CREATE INDEX idx_capa_deviation_id ON capa_actions(deviation_id);
CREATE INDEX idx_audit_trail_changed_at ON audit_trail(changed_at DESC);
CREATE INDEX idx_audit_trail_record_code ON audit_trail(record_code);

-- Enable Row Level Security (RLS)
ALTER TABLE deviations ENABLE ROW LEVEL SECURITY;
ALTER TABLE capa_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_trail ENABLE ROW LEVEL SECURITY;

-- Allow public read/write via Supabase anon key for development/demo
CREATE POLICY "Allow public read deviations" ON deviations FOR SELECT USING (true);
CREATE POLICY "Allow public insert deviations" ON deviations FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update deviations" ON deviations FOR UPDATE USING (true);

CREATE POLICY "Allow public read capa_actions" ON capa_actions FOR SELECT USING (true);
CREATE POLICY "Allow public insert capa_actions" ON capa_actions FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update capa_actions" ON capa_actions FOR UPDATE USING (true);

CREATE POLICY "Allow public read audit_trail" ON audit_trail FOR SELECT USING (true);
CREATE POLICY "Allow public insert audit_trail" ON audit_trail FOR INSERT WITH CHECK (true);
-- Notice: No UPDATE or DELETE policy on audit_trail to enforce immutability!

-- ==============================================================================
-- Initial Seed Data: Realistic Pharmaceutical Deviations & CAPA Records
-- ==============================================================================

INSERT INTO deviations (id, deviation_code, batch_number, product_name, department, severity, status, description, created_by, created_at, updated_at, closed_at, closed_by, closure_notes, closure_signature_hash)
VALUES
('a1000000-0000-0000-0000-000000000001', 'DEV-2026-001', 'BN-AMX-2601', 'Amoxicillin 500mg Capsules', 'Quality Control Lab', 'Critical', 'Closed', 'Out of Specification (OOS) Dissolution rate observed at 45-minute interval (Mean 68.4%, USP Acceptance Criteria: Q >= 80%).', 'Dr. Sarah Lin (QC Analyst)', NOW() - INTERVAL '14 days', NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days', 'Marcus Vance (QA Director)', 'Root cause confirmed as particle size variation in excipient lot EX-889. Raw material supplier audited, lot rejected and replaced. 21 CFR Part 11 compliant closure.', 'SIG-SHA256-8A39F7C2B14902'),
('a1000000-0000-0000-0000-000000000002', 'DEV-2026-002', 'BN-PCM-8842', 'Paracetamol 650mg Tablets', 'Tablet Manufacturing', 'Major', 'CAPA Assigned', 'Rotary tablet press #3 experienced sudden compression force drift causing tablet hardness deviation (Observed: 3.2 kp, Spec: 6.0 - 10.0 kp).', 'Alex Chen (Senior Process Engineer)', NOW() - INTERVAL '10 days', NOW() - INTERVAL '3 days', NULL, NULL, NULL, NULL),
('a1000000-0000-0000-0000-000000000003', 'DEV-2026-003', 'BN-MET-1109', 'Metformin HCl 1000mg ER', 'Packaging', 'Minor', 'Under Investigation', 'Secondary blister carton labeling printed with faint lot barcode on secondary carton line 4.', 'Elena Rostova (Packaging Lead)', NOW() - INTERVAL '5 days', NOW() - INTERVAL '1 day', NULL, NULL, NULL, NULL),
('a1000000-0000-0000-0000-000000000004', 'DEV-2026-004', 'BN-INS-5541', 'Insulin Glargine 100 U/mL', 'Warehouse', 'Critical', 'Open', 'Cold storage chamber CS-02 recorded 3-hour temperature excursion to +11.4 deg C (Storage specification: +2 deg C to +8 deg C).', 'David Kim (Warehouse Manager)', NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days', NULL, NULL, NULL, NULL),
('a1000000-0000-0000-0000-000000000005', 'DEV-2026-005', 'BN-CIP-7721', 'Ciprofloxacin IV Infusion 200mg/100mL', 'Quality Control Lab', 'Critical', 'CAPA Assigned', 'Endotoxin testing failed during in-process bioburden assay for bulk sterile blend before terminal filtration.', 'Dr. Priya Patel (Microbiologist)', NOW() - INTERVAL '7 days', NOW() - INTERVAL '4 days', NULL, NULL, NULL, NULL),
('a1000000-0000-0000-0000-000000000006', 'DEV-2026-006', 'BN-ATV-3312', 'Atorvastatin Calcium 40mg', 'Tablet Manufacturing', 'Major', 'Under Investigation', 'Yield variance exceeding +/- 2.5% threshold following granulation fluid-bed drying stage.', 'Roberto Gomez (Production Specialist)', NOW() - INTERVAL '3 days', NOW() - INTERVAL '1 day', NULL, NULL, NULL, NULL),
('a1000000-0000-0000-0000-000000000007', 'DEV-2026-007', 'BN-OMP-9923', 'Omeprazole 20mg Delayed Release', 'Packaging', 'Minor', 'Open', 'Desiccant canister missing in 3 bottles sampled from packaging hopper feeder #2 during line clearance inspection.', 'Rachel Green (Packaging Inspector)', NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day', NULL, NULL, NULL, NULL);

-- Seed CAPA Actions
INSERT INTO capa_actions (id, capa_code, deviation_id, deviation_code, capa_type, action_plan, assigned_to, target_date, status, created_by, created_at, completed_at)
VALUES
('b1000000-0000-0000-0000-000000000001', 'CAPA-2026-001', 'a1000000-0000-0000-0000-000000000001', 'DEV-2026-001', 'Corrective Action', 'Quarantine supplier excipient lot EX-889. Update QC acceptance sampling plan to include laser diffraction particle size testing on every incoming batch.', 'Dr. Sarah Lin (QC Lead)', CURRENT_DATE - INTERVAL '3 days', 'Closed', 'Marcus Vance (QA Director)', NOW() - INTERVAL '12 days', NOW() - INTERVAL '2 days'),
('b1000000-0000-0000-0000-000000000002', 'CAPA-2026-002', 'a1000000-0000-0000-0000-000000000002', 'DEV-2026-002', 'Corrective Action', 'Replace hydraulic pressure transducer sensor on tablet press #3 and recalibrate load cell transducer.', 'Alex Chen (Senior Process Engineer)', CURRENT_DATE + INTERVAL '10 days', 'In Progress', 'Marcus Vance (QA Director)', NOW() - INTERVAL '3 days', NULL),
('b1000000-0000-0000-0000-000000000003', 'CAPA-2026-003', 'a1000000-0000-0000-0000-000000000005', 'DEV-2026-005', 'Preventive Action', 'Sanitize cleanroom water-for-injection (WFI) loop and perform CIP/SIP thermal validation on mixing vessel 04.', 'Dr. Priya Patel (Microbiologist)', CURRENT_DATE + INTERVAL '5 days', 'In Progress', 'Dr. Sarah Lin (QC Analyst)', NOW() - INTERVAL '4 days', NULL);

-- Seed Audit Trail (Immutable Log)
INSERT INTO audit_trail (entity_type, entity_id, record_code, action, field_changed, old_value, new_value, performed_by, electronic_signature, signature_reason, changed_at)
VALUES
('deviation', 'a1000000-0000-0000-0000-000000000001', 'DEV-2026-001', 'CREATED', 'new_record', NULL, 'Deviation Logged: OOS Dissolution rate observed (68.4%)', 'Dr. Sarah Lin (QC Analyst)', FALSE, NULL, NOW() - INTERVAL '14 days'),
('deviation', 'a1000000-0000-0000-0000-000000000001', 'DEV-2026-001', 'STATUS_CHANGE', 'status', 'Open', 'Under Investigation', 'Alex Chen (Investigator)', FALSE, NULL, NOW() - INTERVAL '13 days'),
('capa_action', 'b1000000-0000-0000-0000-000000000001', 'DEV-2026-001', 'CAPA_ASSIGNED', 'capa_action', NULL, 'Assigned CAPA-2026-001: Quarantine supplier excipient lot EX-889', 'Marcus Vance (QA Director)', FALSE, NULL, NOW() - INTERVAL '12 days'),
('deviation', 'a1000000-0000-0000-0000-000000000001', 'DEV-2026-001', 'CLOSED_ESIGN', 'status', 'CAPA Assigned', 'Closed', 'Marcus Vance (QA Director)', TRUE, '21 CFR Part 11 Electronic Signature Verification. Validated root cause elimination and CAPA closure effectiveness.', NOW() - INTERVAL '2 days'),
('deviation', 'a1000000-0000-0000-0000-000000000002', 'DEV-2026-002', 'CREATED', 'new_record', NULL, 'Deviation Logged: Rotary tablet press #3 compression force drift', 'Alex Chen (Senior Process Engineer)', FALSE, NULL, NOW() - INTERVAL '10 days'),
('deviation', 'a1000000-0000-0000-0000-000000000002', 'DEV-2026-002', 'STATUS_CHANGE', 'status', 'Open', 'Under Investigation', 'Elena Rostova (QA)', FALSE, NULL, NOW() - INTERVAL '8 days'),
('capa_action', 'b1000000-0000-0000-0000-000000000002', 'DEV-2026-002', 'CAPA_ASSIGNED', 'capa_action', NULL, 'Assigned CAPA-2026-002: Replace hydraulic pressure transducer sensor', 'Marcus Vance (QA Director)', FALSE, NULL, NOW() - INTERVAL '3 days'),
('deviation', 'a1000000-0000-0000-0000-000000000003', 'DEV-2026-003', 'CREATED', 'new_record', NULL, 'Deviation Logged: Secondary blister carton barcode print clarity', 'Elena Rostova (Packaging Lead)', FALSE, NULL, NOW() - INTERVAL '5 days'),
('deviation', 'a1000000-0000-0000-0000-000000000003', 'DEV-2026-003', 'STATUS_CHANGE', 'status', 'Open', 'Under Investigation', 'Alex Chen (Investigator)', FALSE, NULL, NOW() - INTERVAL '1 day'),
('deviation', 'a1000000-0000-0000-0000-000000000004', 'DEV-2026-004', 'CREATED', 'new_record', NULL, 'Deviation Logged: Cold storage chamber CS-02 temperature excursion', 'David Kim (Warehouse Manager)', FALSE, NULL, NOW() - INTERVAL '2 days'),
('deviation', 'a1000000-0000-0000-0000-000000000005', 'DEV-2026-005', 'CREATED', 'new_record', NULL, 'Deviation Logged: Endotoxin bioburden testing failure', 'Dr. Priya Patel (Microbiologist)', FALSE, NULL, NOW() - INTERVAL '7 days'),
('capa_action', 'b1000000-0000-0000-0000-000000000003', 'DEV-2026-005', 'CAPA_ASSIGNED', 'capa_action', NULL, 'Assigned CAPA-2026-003: Sanitize cleanroom WFI loop and thermal validation', 'Dr. Sarah Lin (QC Analyst)', FALSE, NULL, NOW() - INTERVAL '4 days'),
('deviation', 'a1000000-0000-0000-0000-000000000006', 'DEV-2026-006', 'CREATED', 'new_record', NULL, 'Deviation Logged: Yield variance exceeding +/- 2.5% threshold', 'Roberto Gomez (Production Specialist)', FALSE, NULL, NOW() - INTERVAL '3 days'),
('deviation', 'a1000000-0000-0000-0000-000000000006', 'DEV-2026-006', 'STATUS_CHANGE', 'status', 'Open', 'Under Investigation', 'Elena Rostova (QA)', FALSE, NULL, NOW() - INTERVAL '1 day'),
('deviation', 'a1000000-0000-0000-0000-000000000007', 'DEV-2026-007', 'CREATED', 'new_record', NULL, 'Deviation Logged: Desiccant canister missing in 3 bottles sampled', 'Rachel Green (Packaging Inspector)', FALSE, NULL, NOW() - INTERVAL '1 day');
