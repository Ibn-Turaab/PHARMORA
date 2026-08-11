import { DrugProfile } from '../types';

export interface BrandMapping {
  brandName: string;
  genericName: string;
  drugClass: string;
}

export interface PopularSearch {
  label: string;
  query: string;
  type: 'generic' | 'brand' | 'class';
}

// Brand Name to Generic Medicine Mappings
export const classNamesBrandMappings: BrandMapping[] = [
  { brandName: 'Augmentin', genericName: 'Amoxicillin / Clavulanic Acid', drugClass: 'Penicillin Antibiotic / Beta-Lactamase Inhibitor' },
  { brandName: 'Amoxil', genericName: 'Amoxicillin', drugClass: 'Aminopenicillin Antibiotic' },
  { brandName: 'Panadol', genericName: 'Paracetamol', drugClass: 'Non-Opioid Analgesic & Antipyretic' },
  { brandName: 'Tylenol', genericName: 'Paracetamol', drugClass: 'Non-Opioid Analgesic & Antipyretic' },
  { brandName: 'Calpol', genericName: 'Paracetamol', drugClass: 'Non-Opioid Analgesic & Antipyretic' },
  { brandName: 'Glucophage', genericName: 'Metformin', drugClass: 'Biguanide Antidiabetic' },
  { brandName: 'Norvasc', genericName: 'Amlodipine', drugClass: 'Dihydropyridine Calcium Channel Blocker' },
  { brandName: 'Zestril', genericName: 'Lisinopril', drugClass: 'Angiotensin-Converting Enzyme (ACE) Inhibitor' },
  { brandName: 'Prinivil', genericName: 'Lisinopril', drugClass: 'Angiotensin-Converting Enzyme (ACE) Inhibitor' },
  { brandName: 'Prilosec', genericName: 'Omeprazole', drugClass: 'Proton Pump Inhibitor (PPI)' },
  { brandName: 'Losec', genericName: 'Omeprazole', drugClass: 'Proton Pump Inhibitor (PPI)' },
  { brandName: 'Lipitor', genericName: 'Atorvastatin', drugClass: 'HMG-CoA Reductase Inhibitor (Statin)' },
  { brandName: 'Cipro', genericName: 'Ciprofloxacin', drugClass: 'Fluoroquinolone Antibiotic' },
  { brandName: 'Advil', genericName: 'Ibuprofen', drugClass: 'Nonsteroidal Anti-inflammatory Drug (NSAID)' },
  { brandName: 'Motrin', genericName: 'Ibuprofen', drugClass: 'Nonsteroidal Anti-inflammatory Drug (NSAID)' },
  { brandName: 'Coartem', genericName: 'Artemether / Lumefantrine', drugClass: 'Artemisinin-based Combination Therapy (ACT)' },
  { brandName: 'Ventolin', genericName: 'Salbutamol / Albuterol', drugClass: 'Short-Acting Beta-2 Agonist (SABA)' },
  { brandName: 'Lasix', genericName: 'Furosemide', drugClass: 'Loop Diuretic' },
  { brandName: 'Plavix', genericName: 'Clopidogrel', drugClass: 'Antiplatelet Agent (P2Y12 Inhibitor)' },
  { brandName: 'Crestor', genericName: 'Rosuvastatin', drugClass: 'HMG-CoA Reductase Inhibitor (Statin)' }
];

// Popular search suggestions for quick clicks
export const POPULAR_SEARCHES: PopularSearch[] = [
  { label: 'Amoxicillin', query: 'Amoxicillin', type: 'generic' },
  { label: 'Paracetamol', query: 'Paracetamol', type: 'generic' },
  { label: 'Metformin', query: 'Metformin', type: 'generic' },
  { label: 'Amlodipine', query: 'Amlodipine', type: 'generic' },
  { label: 'Augmentin', query: 'Augmentin', type: 'brand' },
  { label: 'Glucophage', query: 'Glucophage', type: 'brand' },
  { label: 'Panadol', query: 'Panadol', type: 'brand' },
  { label: 'Penicillins', query: 'Penicillins', type: 'class' },
  { label: 'Beta Blockers', query: 'Beta Blockers', type: 'class' },
  { label: 'ACE Inhibitors', query: 'ACE Inhibitors', type: 'class' },
  { label: 'Statins', query: 'Statins', type: 'class' }
];

// Verified Pre-Indexed Drug Records (Local Formulary Engine)
export const VERIFIED_DRUG_DATABASE: Record<string, DrugProfile> = {
  'amoxicillin': {
    id: 'drug-amoxicillin',
    genericName: 'Amoxicillin',
    brandNames: ['Amoxil', 'Moxatag', 'Trimox', 'Augmentin (with Clavulanic Acid)'],
    drugClass: 'Aminopenicillin (Moderate-spectrum Beta-lactam Antibiotic)',
    therapeuticClass: 'Anti-infective / Antibacterial Agent',
    mechanismOfAction: 'Inhibits bacterial cell wall synthesis by binding to penicillin-binding proteins (PBPs), preventing cross-linking of peptidoglycan chains during active bacterial cell multiplication, resulting in cell lysis and autolysis.',
    indications: [
      'Acute bacterial otitis media and acute bacterial sinusitis',
      'Community-acquired pneumonia (CAP)',
      'Streptococcal pharyngitis / tonsillitis',
      'Uncomplicated urinary tract infections (Escherichia coli, Proteus mirabilis)',
      'Helicobacter pylori eradication (as part of triple therapy regimen)',
      'Dental prophylaxis against bacterial endocarditis'
    ],
    dosageForms: ['Oral Capsules (250mg, 500mg)', 'Oral Tablets (500mg, 875mg)', 'Extended-Release Tablets (775mg)', 'Chewable Tablets (125mg, 250mg)', 'Oral Powder for Reconstitution Suspension (125mg/5mL, 250mg/5mL, 400mg/5mL)'],
    routesOfAdministration: ['Oral (PO)'],
    commonAdverseEffects: [
      'Nausea and vomiting',
      'Diarrhea and loose stools',
      'Abdominal discomfort / dyspepsia',
      'Mild morbilliform skin rash (maculopapular rash)',
      'Oral candidiasis (thrush) or vaginal candidiasis'
    ],
    seriousAdverseEffects: [
      'Severe Anaphylaxis / Type I Hypersensitivity (bronchospasm, angioedema, urticaria)',
      'Clostridioides difficile-associated diarrhea (pseudomembranous colitis)',
      'Stevens-Johnson Syndrome (SJS) and Toxic Epidermal Necrolysis (TEN)',
      'Drug Reaction with Eosinophilia and Systemic Symptoms (DRESS)',
      'Acute Interstitial Nephritis and cholestatic jaundice'
    ],
    contraindications: [
      'History of serious hypersensitivity or anaphylaxis to amoxicillin or any penicillin class antibiotic',
      'History of severe liver dysfunction or cholestatic jaundice associated with amoxicillin/clavulanate therapy'
    ],
    precautionsAndWarnings: [
      'Cross-hypersensitivity: Caution in patients with known cephalosporin or carbapenem allergy (approx. 1-3% cross-reactivity).',
      'Infectious Mononucleosis: High incidence (up to 90%) of non-allergic erythematous rash if administered during Epstein-Barr virus (EBV) infection.',
      'Renal Impairment: Dose adjustment required when Glomerular Filtration Rate (GFR) < 30 mL/min.',
      'Superinfections: Prolonged use may result in fungal or bacterial overgrowth.'
    ],
    drugInteractions: [
      'Allopurinol: Significantly increases risk of allergic skin rash.',
      'Probenecid: Decreases renal tubular secretion of amoxicillin, raising serum concentration and half-life.',
      'Warfarin / Oral Anticoagulants: May prolong Prothrombin Time (PT/INR) by altering intestinal microbial flora.',
      'Oral Typhoid Vaccine (Ty21a): Antibiotic diminishes live bacterial vaccine efficacy (space by 24h+).'
    ],
    foodInteractions: ['Can be taken with or without food. Taking with meals reduces gastrointestinal upset.'],
    pharmacokinetics: {
      absorption: 'Rapidly and well absorbed from GI tract (approx. 74-92% bioavailability); stable in gastric acid.',
      distribution: 'Widely distributed into body tissues and fluids (bile, middle ear, pleural fluid); low CNS penetration unless meninges inflamed.',
      metabolism: 'Partially metabolized in the liver to inactive penicilloic acid (approx. 10-25%).',
      excretion: 'Excreted predominantly unchanged in urine via glomerular filtration and tubular secretion (approx. 60-80% within 6-8 hours).',
      halfLife: 'Elimination half-life: 1.0 - 1.5 hours in adults with normal renal function (extended to 7-20 hours in end-stage renal disease).'
    },
    monitoringParameters: [
      'Renal function tests (BUN, Serum Creatinine) in long-term therapy or elderly patients',
      'Complete Blood Count (CBC) and hepatic profile during prolonged course (>14 days)',
      'Signs of severe hypersensitivity, skin eruptions, or persistent watery diarrhea'
    ],
    patientCounselingPoints: [
      'Complete the entire prescribed course of antibiotics even if feeling completely recovered.',
      'Reconstituted oral suspension must be stored in refrigerator and shaken well before each dose. Discard unused portion after 14 days.',
      'May be taken with food, milk, or juice to prevent stomach upset.',
      'Report severe watery diarrhea, skin rash, difficulty breathing, or facial swelling immediately.'
    ],
    storageInformation: 'Capsules and dry powder for suspension: Store at room temperature (20°C - 25°C / 68°F - 77°F). Reconstituted oral suspension: Refrigerate between 2°C - 8°C (36°F - 46°F); stable for 14 days.',
    clinicalPearls: [
      'Clinical Pearl: Amoxicillin has superior oral bioavailability (75-90%) and lower GI side-effect rates compared to oral Ampicillin (30-50%).',
      'Exam Tip: Amoxicillin is the 1st-line drug of choice for Acute Otitis Media in pediatric patients (high-dose regimen 80-90 mg/kg/day).',
      '⚠️ Warning: Always rule out Infectious Mononucleosis before prescribing Amoxicillin to avoid "Ampicillin rash".'
    ],
    quickRevisionSummary: 'Amoxicillin is an oral aminopenicillin that works by inhibiting bacterial cell wall synthesis. It is first-line for acute otitis media, bacterial sinusitis, and streptococcal pharyngitis. Acid-stable with 80%+ bioavailability. Major warnings include penicillin allergy/anaphylaxis, mononucleosis rash, and renal dose adjustment.'
  },

  'paracetamol': {
    id: 'drug-paracetamol',
    genericName: 'Paracetamol (Acetaminophen)',
    brandNames: ['Panadol', 'Tylenol', 'Calpol', 'Ofirmev (IV)', 'Febridol', 'Tempra'],
    drugClass: 'Non-Opioid Analgesic and Antipyretic Agent',
    therapeuticClass: 'Central Analgesic & Antipyretic',
    mechanismOfAction: 'Inhibits central prostaglandin synthesis via selective inhibition of cyclooxygenase-3 (COX-3 / central COX enzymes) and activation of descending serotoninergic inhibitory pathways. Modulates endogenous cannabinoid system (AM404 active metabolite). Lacks peripheral anti-inflammatory action.',
    indications: [
      'Mild to moderate acute pain (headache, toothache, myalgia, dysmenorrhea)',
      'Fever reduction (antipyresis) in pediatric and adult patients',
      'Adjunct to opioid analgesics for moderate to severe pain management',
      'First-line symptomatic relief in osteoarthritis (mild knee/hip osteoarthritic pain)'
    ],
    dosageForms: ['Oral Tablets (500mg, 650mg, 1000mg)', 'Oral Liquid / Syrup (120mg/5mL, 250mg/5mL)', 'Rectal Suppositories (125mg, 250mg, 500mg)', 'Intravenous Infusion Solution (10mg/mL - 1000mg/100mL)'],
    routesOfAdministration: ['Oral (PO)', 'Rectal (PR)', 'Intravenous (IV)'],
    commonAdverseEffects: [
      'Nausea or light indigestion',
      'Mild transient elevation of hepatic transaminases',
      'Rash or mild skin reactions (rare)',
      'Injection site pain or phlebitis (IV administration)'
    ],
    seriousAdverseEffects: [
      'Acute Fatal Hepatic Necrosis / Hepatotoxicity (toxic metabolite N-acetyl-p-benzoquinone imine - NAPQI accumulation)',
      'Severe Cutaneous Adverse Reactions (SCAR) - Acute Generalized Exanthematous Pustulosis (AGEP), SJS/TEN',
      'Renal Tubular Necrosis (chronic supratherapeutic overuse)',
      'Severe Anaphylaxis or angioedema'
    ],
    contraindications: [
      'Severe hepatic impairment or active severe liver disease',
      'Known severe hypersensitivity to paracetamol or acetanilide derivatives'
    ],
    precautionsAndWarnings: [
      'MAXIMUM DAILY DOSE LIMIT: Absolute ceiling of 4,000 mg (4g) per 24 hours in adults. (Lower to 2,000 - 3,000 mg/day in chronic alcoholics, malnutrition, or hepatic impairment).',
      'Hepatotoxicity Hazard: Check over-the-counter multi-ingredient cold/flu combinations to prevent accidental paracetamol double-dosing.',
      'Antidote: N-Acetylcysteine (NAC) is the specific antidote for acute toxicity within 8-10 hours of overdose.'
    ],
    drugInteractions: [
      'Warfarin: Chronic daily high-dose paracetamol (>2g/day) enhances hypoprothrombinemic response/INR.',
      'Chronic Alcohol / Ethanol: Induces CYP2E1 enzyme, increasing NAPQI toxic metabolite generation.',
      'Isoniazid / Rifampicin: CYP2E1 enzyme induction increases hepatotoxicity risk.',
      'Metoclopramide: Accelerates gastric emptying and speeds paracetamol absorption.'
    ],
    foodInteractions: ['Food may slightly delay peak concentration, but does not decrease total bioavailability.'],
    pharmacokinetics: {
      absorption: 'Rapid and near-complete absorption from upper GI tract (bioavailability approx. 85-90%). Peak serum levels in 30-60 mins.',
      distribution: 'Extensively distributed throughout most body tissues; protein binding is minimal (10-25%).',
      metabolism: 'Hepatic metabolism via Glucuronidation (60%) and Sulfation (35%). Minor pathway via CYP2E1 produces toxic metabolite NAPQI, quickly detoxified by Glutathione.',
      excretion: 'Renal excretion of conjugated metabolites (>90% within 24 hours). Less than 5% excreted unchanged.',
      halfLife: 'Elimination half-life: 1.5 - 3.0 hours (extended to 4-8 hours in liver dysfunction or massive overdose).'
    },
    monitoringParameters: [
      'Cumulative 24-hour total daily dose tracking',
      'Liver Function Tests (ALT, AST, Total Bilirubin) in chronic high-dose therapy or overdose suspicion',
      'Serum Acetaminophen Level (Rumack-Matthew Nomogram) in acute overdose cases'
    ],
    patientCounselingPoints: [
      'Do not exceed 4,000 mg (8 x 500mg tablets) in any 24-hour period.',
      'Check all OTC cough, cold, and pain medications for "paracetamol" or "acetaminophen" to avoid accidental overdose.',
      'Avoid heavy alcohol consumption while taking paracetamol.',
      'Keep out of reach of children; use accurate oral dosing syringes for pediatric liquid suspensions.'
    ],
    storageInformation: 'Store tablets, capsules, and syrups at controlled room temperature (15°C - 30°C / 59°F - 86°F). Protect from excessive heat and direct sunlight.',
    clinicalPearls: [
      'Clinical Pearl: Paracetamol lacks anti-inflammatory and antiplatelet activity because it acts centrally rather than peripherally.',
      'Exam Tip: Antidote for Paracetamol toxicity is N-Acetylcysteine (NAC), which replenishes depleted hepatic Glutathione stores.',
      '⚠️ Warning: Paracetamol is the leading cause of acute liver failure in Western countries due to unwitting multi-product ingestion.'
    ],
    quickRevisionSummary: 'Paracetamol is a central non-opioid analgesic/antipyretic acting via central COX inhibition. Max dose is 4g/day (2g/day in liver disease/alcoholism). Main hazard is NAPQI-mediated hepatotoxicity treated with N-acetylcysteine (NAC).'
  },

  'metformin': {
    id: 'drug-metformin',
    genericName: 'Metformin Hydrochloride',
    brandNames: ['Glucophage', 'Fortamet', 'Glumetza', 'Riomet', 'Obimet'],
    drugClass: 'Biguanide Antidiabetic Agent',
    therapeuticClass: 'Antihyperglycemic / Insulin Sensitizer',
    mechanismOfAction: 'Activates adenosine monophosphate-activated protein kinase (AMPK), resulting in: 1) Decreased hepatic gluconeogenesis and glycogenolysis; 2) Increased peripheral insulin sensitivity and muscle glucose uptake; 3) Decreased intestinal absorption of glucose. Does not stimulate insulin secretion (no primary hypoglycemia risk).',
    indications: [
      'First-line pharmacological treatment for Type 2 Diabetes Mellitus (T2DM)',
      'Polycystic Ovary Syndrome (PCOS) - off-label for ovulation induction and insulin resistance reduction',
      'Prevention of Type 2 Diabetes in high-risk prediabetic adults',
      'Antipsychotic-induced weight gain mitigation (off-label)'
    ],
    dosageForms: ['Immediate-Release Oral Tablets (500mg, 850mg, 1000mg)', 'Extended-Release Oral Tablets - XR/ER (500mg, 750mg, 1000mg)', 'Oral Liquid Solution (500mg/5mL)'],
    routesOfAdministration: ['Oral (PO)'],
    commonAdverseEffects: [
      'Diarrhea and loose abdominal stools (most prominent at therapy onset)',
      'Nausea, vomiting, and flatulence',
      'Abdominal bloating and metallic taste in mouth (dysgeusia)',
      'Anorexia and mild weight loss (beneficial in obese T2DM)'
    ],
    seriousAdverseEffects: [
      'Metformin-Associated Lactic Acidosis (MALA) - rare (approx. 3 per 100,000 patient-years) but carries ~50% mortality rate',
      'Vitamin B12 Deficiency & Peripheral Neuropathy (due to competitive inhibition of ileal calcium-dependent B12 absorption)',
      'Severe hypoglycemia (only when combined with sulfonylureas or insulin)'
    ],
    contraindications: [
      'Severe renal impairment (eGFR < 30 mL/min/1.73m²)',
      'Acute or chronic metabolic acidosis, including Diabetic Ketoacidosis (DKA) with or without coma',
      'Acute conditions predisposed to tissue hypoxia or renal hypoperfusion (septic shock, acute MI, decompensated heart failure, severe respiratory failure)'
    ],
    precautionsAndWarnings: [
      'eGFR Monitoring Thresholds: Do not initiate if eGFR 30-45 mL/min/1.73m²; assess risks/benefits if already taking. Discontinue if eGFR falls below 30.',
      'Iodinated Radiocontrast Media: Temporarily withhold Metformin at the time of or prior to iodinated contrast procedures in patients with eGFR 30-60 mL/min or liver disease; re-evaluate eGFR 48 hours post-procedure.',
      'Vitamin B12 Deficiency: Measure Serum Vitamin B12 levels every 2-3 years during long-term maintenance therapy.'
    ],
    drugInteractions: [
      'Iodinated Contrast Dyes: Increases risk of acute renal failure and secondary MALA.',
      'Cimetidine / Dolutegravir / Ranolazine: Competes for Organic Cation Transporter-2 (OCT2), increasing plasma Metformin levels.',
      'Alcohol / Ethanol: Potentiates metformin effect on lactate metabolism, elevating lactic acidosis risk.',
      'Diuretics / NSAIDs / ACE Inhibitors: May impair renal function, predisposing to drug accumulation.'
    ],
    foodInteractions: ['Administer with meals (preferably dinner for ER tablets) to minimize GI side effects and optimize absorption.'],
    pharmacokinetics: {
      absorption: 'Slowly absorbed from small intestine (oral bioavailability 50-60%). Food slightly delays absorption.',
      distribution: 'Negligible plasma protein binding; distributes into erythrocytes. Apparent volume of distribution 654 ± 358 L.',
      metabolism: 'Not metabolized by the liver; excreted completely unchanged by the kidneys.',
      excretion: 'Renal clearance via tubular secretion (approx. 3.5 times greater than creatinine clearance). 90% eliminated within 12 hours.',
      halfLife: 'Plasma elimination half-life: 6.2 hours; biological half-life in blood: ~17.6 hours.'
    },
    monitoringParameters: [
      'Renal function: eGFR and Serum Creatinine at baseline and at least annually (every 3-6 months in renal impairment/elderly)',
      'Glycemic control: Fasting Blood Glucose and Glycated Hemoglobin (HbA1c) every 3-6 months',
      'Complete Blood Count (CBC) and Serum Vitamin B12 levels every 2-3 years'
    ],
    patientCounselingPoints: [
      'Take with meals to reduce stomach upset and diarrhea.',
      'Swallow Extended-Release (XR) tablets whole; do not crush, chew, or split. Ghost tablet shell may appear in stool.',
      'Report symptoms of lactic acidosis immediately: unusual muscle pain, severe stomach discomfort, trouble breathing, dizziness, or extreme fatigue.',
      'Avoid heavy binge drinking while on Metformin.'
    ],
    storageInformation: 'Store at 20°C - 25°C (68°F - 77°F) in tight, light-resistant containers. Avoid excessive heat and moisture.',
    clinicalPearls: [
      'Clinical Pearl: Metformin is weight-neutral or promotes modest weight loss and does NOT cause hypoglycemia when used as monotherapy.',
      'Exam Tip: eGFR threshold cutoff for Metformin contraindication is strictly < 30 mL/min/1.73m².',
      '⚠️ Warning: Hold Metformin prior to intravascular iodinated radiocontrast procedures in patients with compromised kidney function.'
    ],
    quickRevisionSummary: 'Metformin is a 1st-line biguanide antidiabetic that decreases hepatic gluconeogenesis and enhances peripheral insulin sensitivity. Does not cause hypoglycemia or weight gain. Key risks: GI distress (mitigated by taking with food), B12 deficiency, and Lactic Acidosis (contraindicated if eGFR < 30).'
  },

  'amlodipine': {
    id: 'drug-amlodipine',
    genericName: 'Amlodipine Besylate',
    brandNames: ['Norvasc', 'Amlovas', 'Amlodipine/Valsartan (Exforge)', 'Lotrel (with Benazepril)'],
    drugClass: 'Dihydropyridine Calcium Channel Blocker (CCB)',
    therapeuticClass: 'Antihypertensive & Antianginal Agent',
    mechanismOfAction: 'Inhibits transmembrane influx of extracellular calcium ions into vascular smooth muscle cells and cardiac muscle through L-type voltage-gated calcium channels. Produces potent peripheral arterial vasodilation, reducing total peripheral resistance (afterload) and myocardial oxygen demand without depressing cardiac conduction.',
    indications: [
      'Essential Hypertension (monotherapy or combination therapy)',
      'Chronic Stable Angina Pectoris',
      'Vasospastic / Prinzmetal Variant Angina',
      'Angiographically documented Coronary Artery Disease (CAD) without heart failure'
    ],
    dosageForms: ['Oral Tablets (2.5mg, 5mg, 10mg)', 'Oral Suspension (reconstituted or extemporaneous compounding)'],
    routesOfAdministration: ['Oral (PO)'],
    commonAdverseEffects: [
      'Peripheral edema (dependent lower extremity ankle swelling - dose-dependent, up to 10% at 10mg)',
      'Flushing and sensation of warmth',
      'Headache and dizziness secondary to vasodilation',
      'Palpitations and reflex tachycardia (mild)',
      'Gingival hyperplasia (hypertrophic gums with long-term therapy)'
    ],
    seriousAdverseEffects: [
      'Severe Hypotension and syncope',
      'Exacerbation of Angina / Acute Myocardial Infarction upon therapy initiation or dose increase (reflex cardiac stimulation in severe CAD)',
      'Worsening Heart Failure in patients with reduced ejection fraction (HFrEF)'
    ],
    contraindications: [
      'Severe hypotension (systolic BP < 90 mmHg)',
      'Cardiogenic shock or severe aortic stenosis',
      'Known hypersensitivity to dihydropyridine calcium channel blockers'
    ],
    precautionsAndWarnings: [
      'Hepatic Impairment: Extensive hepatic metabolism requires lower starting dose (2.5mg/day) in severe hepatic insufficiency.',
      'Combination with RAS Inhibitors: Adding an ACE inhibitor or ARB reduces amlodipine-induced peripheral ankle edema by dilating post-capillary venules.',
      'Heart Failure: Use with caution in Heart Failure with Reduced Ejection Fraction (HFrEF); safety established in PRAISE trial, but monitor fluid retention.'
    ],
    drugInteractions: [
      'Simvastatin: Amlodipine increases Simvastatin exposure via CYP3A4 inhibition; cap Simvastatin dose at max 20 mg daily.',
      'CYP3A4 Inhibitors (Ketoconazole, Itraconazole, Diltiazem, Clarithromycin): Elevate plasma amlodipine levels.',
      'CYP3A4 Inducers (Rifampicin, St John\'s Wort, Carbamazepine): Reduce amlodipine efficacy.',
      'Tacrolimus / Cyclosporine: Amlodipine increases immunosuppressant trough blood levels.'
    ],
    foodInteractions: ['Grapefruit juice can slightly increase amlodipine bioavailability, though clinical significance is modest compared to other dihydropyridines.'],
    pharmacokinetics: {
      absorption: 'Well absorbed orally with peak plasma concentration at 6-12 hours. Bioavailability approx. 64-90%.',
      distribution: 'High plasma protein binding (93-98%). Large volume of distribution (~21 L/kg).',
      metabolism: 'Extensively converted in the liver to inactive metabolites via CYP3A4 isoenzyme (approx. 90%).',
      excretion: 'Renal elimination: 10% unchanged, 60% as inactive metabolites in urine, 20-25% in feces.',
      halfLife: 'Prolonged elimination half-life: 30 - 50 hours (enables convenient once-daily dosing; extended up to 56h in elderly/hepatic dysfunction).'
    },
    monitoringParameters: [
      'Blood Pressure and Heart Rate baseline and periodically during titration',
      'Peripheral edema assessment in lower limbs/ankles',
      'Liver function tests in severe hepatic impairment'
    ],
    patientCounselingPoints: [
      'Take once daily with or without food, preferably at the same time each day.',
      'Rise slowly from sitting or lying positions to prevent postural dizziness.',
      'Report swelling in feet, ankles, or lower legs to your healthcare provider.',
      'Maintain good dental hygiene and brush regularly to prevent gum swelling (gingival hyperplasia).'
    ],
    storageInformation: 'Store at controlled room temperature 15°C - 30°C (59°F - 86°F) in tight, light-resistant containers.',
    clinicalPearls: [
      'Clinical Pearl: Amlodipine has a long half-life (30-50h), meaning missing a single dose does not cause abrupt rebound hypertension.',
      'Exam Tip: Peripheral edema from Amlodipine is pre-capillary vasodilation; combining with an ACE inhibitor (like Lisinopril) causes post-capillary venodilation and relieves the edema.',
      '⚠️ Warning: Limit Simvastatin dose to 20 mg/day when co-prescribed with Amlodipine due to rhabdomyolysis risk.'
    ],
    quickRevisionSummary: 'Amlodipine is a long-acting dihydropyridine calcium channel blocker that causes arterial vasodilation. Used for hypertension and angina. Key features: 30-50h half-life, dose-dependent peripheral ankle edema (mitigated by ACE inhibitors), and 20mg daily cap on co-administered Simvastatin.'
  }
};
