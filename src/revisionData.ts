export interface RevisionNote {
  id: string;
  courseCode: string;
  courseTitle: string;
  topic: string;
  lecturer: string;
  level: string;
  content: string;
  highYieldPoints: string[];
  lectureSummary?: string;
  mnemonic?: string;
}

export interface PastExamQuestion {
  id: string;
  courseCode: string;
  year: string;
  question: string;
  modelAnswer: string;
  clinicalPearls: string[];
}

export interface MockExam {
  id: string;
  title: string;
  timeLimit: number; // minutes
  questions: {
    id: string;
    questionText: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }[];
}

export interface DrugClassification {
  class: string;
  subclass: string;
  drugs: string[];
  mechanism: string;
  monitoring: string;
  adverseEffects: string;
}

export interface OSCEStation {
  id: string;
  title: string;
  scenario: string;
  pharmacistTasks: string[];
  scoringRubric: string[];
  sampleVivaResponse: string;
}

export const REVISION_NOTES: RevisionNote[] = [
  {
    id: 'note-1',
    courseCode: 'PHR 501',
    courseTitle: 'Advanced Clinical Pharmacotherapy',
    topic: 'Cardiology: Acute Coronary Syndrome (ACS)',
    lecturer: 'Prof. Sarah Lin, PharmD',
    level: 'Final Year (Level 500)',
    content: 'Acute Coronary Syndrome represents a spectrum of clinical conditions including ST-elevation myocardial infarction (STEMI), non-ST-elevation myocardial infarction (NSTEMI), and unstable angina. Prompt diagnosis relies on 12-lead ECG and cardiac biomarkers (specifically high-sensitivity Troponin I and T).\n\n**Immediate Pharmacotherapy Management (MONA-GAP-BA):**\n- **M**orphine (for refractory ischemic pain)\n- **O**xygen (if SaO2 < 90%)\n- **N**itroglycerin (SL or IV for coronary vasodilation; contraindicated if SBP < 90 mmHg or PDE-5 inhibitors used recently)\n- **A**spirin (162–325 mg chewed immediately)\n- **G**P IIb/IIIa inhibitors (e.g., Eptifibatide for high-risk PCI)\n- **A**nticoagulant (e.g., Unfractionated Heparin or Enoxaparin)\n- **P**2Y12 inhibitor (e.g., Ticagrelor 180 mg loading dose or Prasugrel 60 mg loading dose; Prasugrel contraindicated in patients with prior stroke/TIA)\n- **B**eta-blocker (initiated within 24 hours unless signs of heart failure or cardiogenic shock are present)\n- **A**CE inhibitor / ARB (initiated within 24 hours, especially if LVEF < 40%)',
    highYieldPoints: [
      'Chewed aspirin is absorbed 3x faster than swallowed whole.',
      'Prasugrel is strictly contraindicated in patients with a history of stroke or transient ischemic attack (TIA).',
      'Nitroglycerin is contraindicated within 24 hours of sildenafil or vardenafil, or 48 hours of tadalafil.',
      'High-dose statins (Atorvastatin 80mg or Rosuvastatin 40mg) must be started prior to PCI regardless of baseline LDL.'
    ],
    lectureSummary: 'This lecture covered the emergency pharmacology of Myocardial Infarction. In NSTEMI/STEMI, antiplatelets form the bedrock of immediate stabilization. Prasugrel offers superior efficacy over Clopidogrel but has higher bleeding risks. High-potency statins must be started immediately for plaque-stabilization effects.',
    mnemonic: 'MONA-GAP-BA: Morphine, Oxygen, Nitroglycerin, Aspirin, GP IIb/IIIa inhibitors, Anticoagulant, P2Y12 inhibitor, Beta-blocker, ACE inhibitor.'
  },
  {
    id: 'note-2',
    courseCode: 'PHR 501',
    courseTitle: 'Advanced Clinical Pharmacotherapy',
    topic: 'Oncology: Chemotherapy-Induced Nausea and Vomiting (CINV)',
    lecturer: 'Dr. Michael Cho, PhD',
    level: 'Final Year (Level 500)',
    content: 'Chemotherapy-Induced Nausea and Vomiting (CINV) is classified into Acute (within 24 hours), Delayed (24–120 hours), and Anticipatory (psychological conditioning prior to chemo). High-emetogenic chemotherapy (HEC, e.g., Cisplatin) has an emetogenic risk > 90% and requires a 4-drug prophylactic regimen.\n\n**Standard HEC Prophylactic Regimen (ASCO guidelines):**\n1. **NK1 Receptor Antagonist:** Aprepitant (PO), Fosaprepitant (IV), or Rolapitant.\n2. **5-HT3 Receptor Antagonist:** Ondansetron, Granisetron, or Palonosetron (preferred for delayed phase prevention).\n3. **Corticosteroid:** Dexamethasone.\n4. **Atypical Antipsychotic:** Olanzapine 5-10 mg.',
    highYieldPoints: [
      'Cisplatin is the prototype high-emetogenic chemotherapy agent (HEC).',
      'Palonosetron is a second-generation 5-HT3 antagonist with a long half-life (40 hours) and unique receptor internalization properties.',
      'NK1 receptor antagonists block Substance P binding at the NK1 receptor in the vomiting center.',
      'Dexamethasone doses must be adjusted down when used with Aprepitant due to CYP3A4 inhibition by Aprepitant.'
    ],
    lectureSummary: 'Oncology pharmacology focus on CINV management. Cisplatin causes both acute serotonin-mediated emesis and delayed substance P-mediated emesis. Modern guideline dictates a synergistic 4-drug prophylaxis to avoid anticipatory and breakthrough emesis.',
    mnemonic: 'CINV Quad: NK1-Antagonist, 5-HT3-Antagonist, Corticosteroid (Dexamethasone), and Olanzapine.'
  },
  {
    id: 'note-3',
    courseCode: 'PHR 502',
    courseTitle: 'Pharmacy Practice & Law',
    topic: 'Controlled Substances Scheduling & Forensic Dispensing',
    lecturer: 'Sarah Jenkins, JD, RPh',
    level: 'Final Year (Level 500)',
    content: 'Medicines are classified into Schedules based on their abuse potential and medical utility under Controlled Substances legislation. Dispensing requires precise documentation.\n\n**Key Scheduling Criteria:**\n- **Schedule I:** High abuse potential, no currently accepted medical use (e.g., Heroin, LSD).\n- **Schedule II:** High abuse potential, accepted medical use, high psychological/physical dependence (e.g., Oxycodone, Fentanyl, Methylphenidate). Cannot be refilled; requires written/electronic prescriptions with rigid security features.\n- **Schedule III:** Lower abuse potential than S-II (e.g., Suboxone, Testosterone, Codeine/Acetaminophen combinations). Can be refilled up to 5 times within 6 months.\n- **Schedule IV:** Low abuse potential (e.g., Benzodiazepines, Zolpidem, Phenobarbital). Refills limited to 5 times within 6 months.\n- **Schedule V:** Lowest abuse potential (e.g., Cough syrups with codeine, Pregabalin, Lomotil). Can sometimes be sold OTC depending on local state laws.',
    highYieldPoints: [
      'Schedule II prescription transfers between pharmacies are prohibited.',
      'Emergency oral Schedule II prescriptions can only be dispensed for immediate emergency treatment; a written cover prescription must be delivered within 7 days.',
      'Double-custody inventory logs must be updated and kept for at least 2–5 years according to international narcotic acts.'
    ],
    lectureSummary: 'Forensic pharmacy lecture covering the legal frameworks of dispensing controlled drugs. S-II drugs have severe restrictions: no refills, strict 222 forms for order transfers, and perpetual inventory requirements.',
    mnemonic: 'Benzos are IV, Opioids are mostly II, Combos of Codeine are III, Pregabalin is V.'
  },
  {
    id: 'note-4',
    courseCode: 'PHR 503',
    courseTitle: 'Applied Biopharmaceutics & Pharmacokinetics',
    topic: 'Therapeutic Drug Monitoring (TDM) of Aminoglycosides',
    lecturer: 'Dr. Arthur Pendelton, PharmD',
    level: 'Final Year (Level 500)',
    content: 'Aminoglycosides (Gentamicin, Tobramycin, Amikacin) exhibit concentration-dependent killing and a significant post-antibiotic effect (PAE). However, they are associated with narrow therapeutic index toxicities: nephrotoxicity (reversible) and ototoxicity (irreversible).\n\n**Extended-Interval Dosing (Hartford Nomogram):**\n- Relies on high doses (e.g., Gentamicin 5–7 mg/kg) given every 24–48 hours.\n- Achieves a high peak (Cmax) to maximize concentration-dependent killing, and allows concentrations to fall near zero before the next dose, minimizing drug accumulation in renal cortex/inner ear cells.\n- Contraindicated in severe renal impairment (CrCl < 30 mL/min), pregnancy, ascites, or severe burns.\n\n**Traditional Dosing:**\n- Lower doses (1.5–2 mg/kg) every 8–12 hours.\n- Gentamicin Target Peak: 5–10 mcg/mL (life-threatening infections).\n- Gentamicin Target Trough: < 2 mcg/mL (to avoid toxicity).',
    highYieldPoints: [
      'Aminoglycoside nephrotoxicity is due to drug accumulation in proximal tubule lysosomes.',
      'Post-Antibiotic Effect (PAE) allows effective bacterial suppression even when serum levels fall below the MIC.',
      'Hartford Nomogram utilizes a single serum concentration drawn 6 to 14 hours after the start of the infusion to determine dosing interval (24, 36, or 48 hours).'
    ],
    lectureSummary: 'Aminoglycoside PK/PD. Extended-interval dosing is safer and more effective due to concentration-dependent killing (Cmax/MIC ratio of 10-12) and PAE. Avoid standard intervals unless patient is excluded from extended interval nomogram.',
    mnemonic: 'AMINOGLYCOSIDE toxicity: OTOTOXICITY (irreversible) & NEPHROTOXICITY (reversible proximal tubular necrosis).'
  }
];

export const PAST_EXAMS: PastExamQuestion[] = [
  {
    id: 'past-1',
    courseCode: 'PHR 501',
    year: '2025 Licensing Board Exam',
    question: 'A 67-year-old male presents with acute decompensated heart failure (ADHF) and fluid overload. He has a history of severe asthma. The intern recommends initiating a loop diuretic and Carvedilol immediately. Evaluate this pharmacotherapy recommendation.',
    modelAnswer: 'The recommendation is partially appropriate but contains a major hazard. While the loop diuretic (e.g., Furosemide) is indicated immediately for active congestion/fluid overload, initiating a non-selective beta-blocker (Carvedilol) during an acute ADHF exacerbation is contraindicated. Beta-blockers should only be started once the patient is hemodynamically stable and dry. Furthermore, Carvedilol is a non-selective beta-antagonist; it blocks beta-2 receptors, which can trigger severe, potentially fatal bronchospasms in patients with severe asthma. A cardio-selective beta-blocker (e.g., Metoprolol Succinate or Bisoprolol) is preferred for heart failure patients with reactive airway disease, and should only be initiated at low doses when the patient is stabilized.',
    clinicalPearls: [
      'Never start or up-titrate beta-blockers in actively decompensated, wet heart failure.',
      'Carvedilol blocks beta-1, beta-2, and alpha-1 receptors.',
      'Cardioselective beta-blockers (B1) are safer in stable COPD/Asthma but still require close monitoring.'
    ]
  },
  {
    id: 'past-2',
    courseCode: 'PHR 503',
    year: '2024 Clinical Clerkship OSCE',
    question: 'Describe the appropriate pharmacokinetic and clinical actions when a patient receiving Vancomycin traditional IV dosing returns a trough level of 24.5 mcg/mL just before their 4th dose.',
    modelAnswer: '1. **Clinical Assessment:** Immediately hold the next dose of Vancomycin. Evaluate the patient\'s serum creatinine (SCr), urine output, and clinical stability to check for acute kidney injury (AKI).\n2. **Pharmacokinetic Interpretation:** A trough level of 24.5 mcg/mL is dangerously high. The standard target trough for serious systemic infections (MRSA bacteremia, osteomyelitis, meningitis) is 15–20 mcg/mL. Levels > 20 mcg/mL significantly increase the risk of nephrotoxicity.\n3. **Calculation Action:** Calculate the patient\'s actual renal elimination rate. If SCr has risen significantly, re-estimate CrCl. Do not restart Vancomycin until the drug levels fall below 15 mcg/mL, and then resume at an extended interval (e.g., Q24h instead of Q12h) or a reduced dose.\n4. **Modern Standard Transition:** If possible, transition the patient to AUC/MIC-guided dosing (targeting AUC24/MIC between 400 and 600 using Bayesian software or two-point pharmacokinetic equations) to optimize efficacy and reduce nephrotoxicity.',
    clinicalPearls: [
      'Vancomycin trough-based monitoring is increasingly replaced by AUC/MIC monitoring.',
      'Nephrotoxicity risk multiplies when troughs exceed 20 mcg/mL or AUC exceeds 600.',
      'Vancomycin is cleared primarily by glomerular filtration.'
    ]
  }
];

export const REVISION_MCQS = [
  {
    id: 'mcq-1',
    courseCode: 'PHR 501',
    questionText: 'Which of the following medications is a direct oral anticoagulant (DOAC) that specifically inhibits Factor Xa?',
    options: [
      'Dabigatran etexilate',
      'Apixaban',
      'Bivalirudin',
      'Fondaparinux'
    ],
    correctOptionIndex: 1,
    explanation: 'Apixaban (Eliquis) and Rivaroxaban (Xarelto) are direct oral Factor Xa inhibitors (hence the "xa" in their generic names). Dabigatran is a direct thrombin (Factor IIa) inhibitor. Bivalirudin is an IV direct thrombin inhibitor. Fondaparinux is an injectable, indirect Factor Xa inhibitor acting via antithrombin.'
  },
  {
    id: 'mcq-2',
    courseCode: 'PHR 501',
    questionText: 'A patient presents to the ER with severe lithium toxicity (level 4.1 mEq/L) and neurological impairment. Which is the treatment of choice?',
    options: [
      'Activated charcoal administration',
      'Intravenous sodium bicarbonate',
      'Hemodialysis',
      'Oral polystyrene sulfonate'
    ],
    correctOptionIndex: 2,
    explanation: 'Lithium is a monovalent cation that does NOT bind to activated charcoal. For severe toxicity (levels > 4.0 mEq/L, or > 2.5 mEq/L with severe neurologic symptoms), hemodialysis is the definitive treatment of choice because lithium is easily dialyzable due to its small size, low volume of distribution, and lack of protein binding.'
  },
  {
    id: 'mcq-3',
    courseCode: 'PHR 504',
    questionText: 'What is the primary toxicological mechanism of organophosphate poisoning (e.g., Sarin, Malathion)?',
    options: [
      'Reversible blockade of nicotinic receptors',
      'Irreversible inhibition of acetylcholinesterase, leading to cholinergic crisis',
      'Inhibition of norepinephrine reuptake at synaptic terminals',
      'Activation of GABA-A chloride channels'
    ],
    correctOptionIndex: 1,
    explanation: 'Organophosphates irreversibly inhibit acetylcholinesterase, leading to an accumulation of acetylcholine at both nicotinic and muscarinic receptors. This triggers a cholinergic crisis characterized by the SLUDGEM mnemonic (Salivation, Lacrimation, Urination, Defecation, GI distress, Emesis, Miosis) and muscle fasciculations.'
  }
];

export const DRUG_CHARTS: DrugClassification[] = [
  {
    class: 'Antihypertensives',
    subclass: 'ACE Inhibitors (ACEIs)',
    drugs: ['Lisinopril', 'Enalapril', 'Ramipril', 'Captopril'],
    mechanism: 'Inhibits Angiotensin-Converting Enzyme, reducing Angiotensin II synthesis (vasoconstrictor) and preventing breakdown of Bradykinin (vasodilator).',
    monitoring: 'Serum Potassium, Serum Creatinine, Blood Pressure (hold if SCr increases >30% from baseline).',
    adverseEffects: 'Dry cough (bradykinin), Angioedema (life-threatening), Hyperkalemia, acute kidney injury.'
  },
  {
    class: 'Antidiabetics',
    subclass: 'SGLT2 Inhibitors',
    drugs: ['Empagliflozin', 'Dapagliflozin', 'Canagliflozin'],
    mechanism: 'Inhibits Sodium-Glucose Cotransporter 2 in proximal convoluted tubules, promoting glucose excretion (glucosuria) in urine.',
    monitoring: 'Renal function (eGFR), Blood pressure, signs of urinary tract infection, serum electrolytes.',
    adverseEffects: 'Genital mycotic infections, UTIs, euglycemic diabetic ketoacidosis (DKA), volume depletion/hypotension.'
  },
  {
    class: 'Antilipidemics',
    subclass: 'HMG-CoA Reductase Inhibitors (Statins)',
    drugs: ['Atorvastatin', 'Rosuvastatin', 'Simvastatin', 'Pravastatin'],
    mechanism: 'Inhibits HMG-CoA reductase, the rate-limiting enzyme in cholesterol biosynthesis, upregulating LDL receptors on hepatocytes.',
    monitoring: 'Baseline Lipid Panel, LFTs (transaminases if symptoms of liver injury), CK (if muscle pain occurs).',
    adverseEffects: 'Myalgia, Myopathy, Rhabdomyolysis, new-onset diabetes, mild transaminase elevation.'
  },
  {
    class: 'Antidiabetics',
    subclass: 'GLP-1 Receptor Agonists',
    drugs: ['Semaglutide', 'Liraglutide', 'Dulaglutide'],
    mechanism: 'Mimics Incretin hormone GLP-1, enhancing glucose-dependent insulin secretion, suppressing glucagon secretion, and slowing gastric emptying to promote satiety.',
    monitoring: 'HbA1c, renal function (SCr/eGFR), signs of severe abdominal pain (pancreatitis), thyroid lumps.',
    adverseEffects: 'Nausea, vomiting, diarrhea, gastroparesis, acute pancreatitis, risk of thyroid C-cell tumors (contraindicated in MEN 2 / MTC).'
  },
  {
    class: 'Cardiovascular',
    subclass: 'Beta-Adrenergic Antagonists (Beta-Blockers)',
    drugs: ['Metoprolol', 'Carvedilol', 'Atenolol', 'Propranolol'],
    mechanism: 'Selectively or non-selectively blocks Beta-1 receptors (decreases heart rate/cardiac output) and/or Beta-2 receptors (bronchoconstriction; Propranolol), and Alpha-1 (Carvedilol).',
    monitoring: 'Heart rate (hold if HR < 60 bpm), Blood Pressure, Blood glucose (can mask hypoglycemia symptoms in diabetics).',
    adverseEffects: 'Bradycardia, hypotension, bronchospasm (in asthma/COPD), fatigue, sexual dysfunction, depression.'
  },
  {
    class: 'Anticoagulants',
    subclass: 'Direct Oral Anticoagulants (DOACs)',
    drugs: ['Apixaban', 'Rivaroxaban', 'Dabigatran etexilate'],
    mechanism: 'Directly inhibits free and clot-bound Factor Xa (Apixaban, Rivaroxaban) or directly inhibits free and bound Thrombin/Factor IIa (Dabigatran) to block fibrin formation.',
    monitoring: 'Baseline PT/INR, aPTT, renal function (eGFR/CrCl - crucial for dose adjustments), hemoglobin/hematocrit.',
    adverseEffects: 'Major hemorrhage, GI bleeding, epistaxis, hematoma. Reversed by Andexanet Alfa (Xa inhibitors) or Idarucizumab (Dabigatran).'
  },
  {
    class: 'Gastrointestinal',
    subclass: 'Proton Pump Inhibitors (PPIs)',
    drugs: ['Omeprazole', 'Pantoprazole', 'Esomeprazole', 'Lansoprazole'],
    mechanism: 'Irreversibly binds and inhibits the H+/K+-ATPase pump system (proton pump) in parietal cells, blocking gastric acid secretion.',
    monitoring: 'Magnesium levels (long-term use >1 year), bone density (osteoporosis risk), Vitamin B12 levels, renal function.',
    adverseEffects: 'Headache, diarrhea, increased risk of C. difficile-associated diarrhea, hypomagnesemia, osteoporosis/fractures, acute interstitial nephritis.'
  },
  {
    class: 'Cardiovascular',
    subclass: 'Calcium Channel Blockers (CCBs)',
    drugs: ['Amlodipine', 'Nifedipine', 'Diltiazem', 'Verapamil'],
    mechanism: 'Blocks L-type calcium channels in vascular smooth muscle (Dihydropyridines: Amlodipine) causing vasodilation, or in cardiac myocytes/nodes (Non-dihydropyridines: Verapamil, Diltiazem) causing negative inotropy/chronotropy.',
    monitoring: 'Blood pressure, Heart rate (for non-DHPs, hold if HR < 60), lower extremity peripheral edema.',
    adverseEffects: 'Peripheral edema (Dihydropyridines), gingival hyperplasia, constipation (especially Verapamil), bradycardia, heart block (Non-DHPs).'
  }
];

export const MNEMONICS = [
  {
    concept: 'Atropine Overdose / Anticholinergic Toxicity',
    phrase: 'Blind as a bat, Mad as a hatter, Red as a beet, Hot as a hare, Dry as a bone, Bowel and bladder lose their tone.',
    explanation: 'Mydriasis (blindness), delirium/hallucinations (mad), cutaneous vasodilation (red), hyperthermia (hot), anhydrosis (dry), urinary retention and constipation.'
  },
  {
    concept: 'Organophosphate / Cholinergic Crisis',
    phrase: 'DUMBELS or SLUDGEM',
    explanation: 'Diarrhea, Urination, Miosis, Bronchospasm, Emesis, Lacrimation, Salivation. Characterizes extreme acetylcholine overstimulation.'
  },
  {
    concept: 'Therapeutic Drugs with Narrow Therapeutic Index',
    phrase: 'Warning! The Queen\'s Physician Demands Lithium Cases Regularly.',
    explanation: 'W = Warfarin, T = Theophylline, Q = Quinidine, P = Phenytoin, D = Digoxin, L = Lithium, C = Carbamazepine, R = Rifampin/Remedies.'
  },
  {
    concept: 'Beta-Blocker Selectivity',
    phrase: 'BEAM (Cardioselective Beta-1 Blockers)',
    explanation: 'B = Bisoprolol, E = Esmolol, A = Atenolol, M = Metoprolol. These selectively block Beta-1 (Heart) and are safer for reactive airway diseases compared to non-selective agents (Propranolol, Timolol, Nadolol).'
  },
  {
    concept: 'Tuberculosis Pharmacotherapy Regimen',
    phrase: 'RIPE (Active Tuberculosis Treatment)',
    explanation: 'R = Rifampin (orange fluids, CYP inducer), I = Isoniazid (peripheral neuropathy - supplement B6), P = Pyrazinamide (hyperuricemia/gout), E = Ethambutol (optic neuritis/red-green color blindness).'
  },
  {
    concept: 'Corticosteroids Systemic Side Effects',
    phrase: 'CUSHING MEMORY',
    explanation: 'C = Cataracts, U = Ulcers (GI), S = Skin thinning/striae, H = Hypertension/Hirsutism, I = Infections/Immunosuppression, N = Necrosis (avascular of femoral head), G = Glucose elevation (hyperglycemia), M = Myopathy/Osteoporosis.'
  },
  {
    concept: 'Lidocaine Toxicity Symptoms',
    phrase: 'SAMS (Local Anesthetic Toxicity)',
    explanation: 'S = Slurred speech, A = Altered central nervous system (twitching, drowsiness), M = Muscle twitching, S = Seizures / Severe cardiovascular collapse.'
  },
  {
    concept: 'Warfarin Major CYP Interactions',
    phrase: 'FAB-FOUR (Increases INR & Bleeding)',
    explanation: 'F = Fluconazole, A = Amiodarone, B = Bactrim (Trimethoprim-Sulfamethoxazole), M = Metronidazole (hence FOUR: Fluconazole, Amiodarone, Bactrim, Metronidazole). These inhibit CYP2C9, raising active Warfarin levels.'
  }
];

export const OSCE_STATIONS: OSCEStation[] = [
  {
    id: 'osce-1',
    title: 'OSCE Station: Patient Counseling on Warfarin Therapy',
    scenario: 'A 59-year-old female is being discharged from the hospital after a Deep Vein Thrombosis (DVT). She has been prescribed Warfarin 5 mg PO daily. She is anxious and has never taken anticoagulants.',
    pharmacistTasks: [
      'Explain the indication and mechanism of Warfarin simply.',
      'Explain the significance of INR monitoring and target range (2.0–3.0).',
      'Counsel on key adverse effects (bleeding, bruising) and emergency signs.',
      'Discuss crucial drug-food interactions (consistent Vitamin K intake) and avoid NSAIDs.'
    ],
    scoringRubric: [
      'Gained patient rapport and explained Warfarin as a blood thinner safely.',
      'Stated target INR range accurately (2.0 - 3.0 for DVT).',
      'Highlighted consistency in diet (spinach, kale, broccoli) rather than absolute restriction.',
      'Stressed avoiding Aspirin/Ibuprofen/NSAIDs due to high bleeding risk.'
    ],
    sampleVivaResponse: 'Good morning, Mrs. Davis. I see you are starting Warfarin today. This is an important medicine that helps prevent blood clots from forming or growing in your legs. We call it an anticoagulant. Because it thins the blood, the most important side effect is bleeding. Please watch for signs like dark or tarry stools, unusual nosebleeds, or large dark bruises, and let us know immediately. Also, we will monitor a blood test called the INR to make sure your dose is in the perfect safe range of 2 to 3. For your diet, please keep your intake of green leafy vegetables like spinach consistent from day to day because they contain Vitamin K, which interacts with Warfarin. Lastly, avoid taking painkillers like ibuprofen or aspirin without talking to us first, as they increase your risk of stomach bleeding.'
  }
];
