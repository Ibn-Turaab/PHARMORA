package com.ibnturaab.pharmacystudybuddy.data.repository

import com.ibnturaab.pharmacystudybuddy.data.models.*

object RevisionDataRepository {

    val revisionNotes = listOf(
        RevisionNote(
            id = "note-1",
            courseCode = "PHR 501",
            courseTitle = "Advanced Clinical Pharmacotherapy",
            topic = "Cardiology: Acute Coronary Syndrome (ACS)",
            lecturer = "Prof. Sarah Lin, PharmD",
            level = "Final Year (Level 500)",
            content = "Acute Coronary Syndrome represents a spectrum of clinical conditions including ST-elevation myocardial infarction (STEMI), non-ST-elevation myocardial infarction (NSTEMI), and unstable angina. Prompt diagnosis relies on 12-lead ECG and cardiac biomarkers (specifically high-sensitivity Troponin I and T).\n\nImmediate Pharmacotherapy Management (MONA-GAP-BA):\n- Morphine (for refractory ischemic pain)\n- Oxygen (if SaO2 < 90%)\n- Nitroglycerin (SL or IV for coronary vasodilation; contraindicated if SBP < 90 mmHg or PDE-5 inhibitors used recently)\n- Aspirin (162-325 mg chewed immediately)\n- GP IIb/IIIa inhibitors (e.g., Eptifibatide for high-risk PCI)\n- Anticoagulant (e.g., Unfractionated Heparin or Enoxaparin)\n- P2Y12 inhibitor (e.g., Ticagrelor 180 mg loading dose or Prasugrel 60 mg loading dose; Prasugrel contraindicated in patients with prior stroke/TIA)\n- Beta-blocker (initiated within 24 hours unless signs of heart failure or cardiogenic shock are present)\n- ACE inhibitor / ARB (initiated within 24 hours, especially if LVEF < 40%)",
            highYieldPoints = listOf(
                "Chewed aspirin is absorbed 3x faster than swallowed whole.",
                "Prasugrel is strictly contraindicated in patients with a history of stroke or transient ischemic attack (TIA).",
                "Nitroglycerin is contraindicated within 24 hours of sildenafil or vardenafil, or 48 hours of tadalafil.",
                "High-dose statins (Atorvastatin 80mg or Rosuvastatin 40mg) must be started prior to PCI regardless of baseline LDL."
            ),
            lectureSummary = "Emergency pharmacology of Myocardial Infarction. In NSTEMI/STEMI, antiplatelets form the bedrock of immediate stabilization.",
            mnemonic = "MONA-GAP-BA: Morphine, Oxygen, Nitroglycerin, Aspirin, GP IIb/IIIa inhibitors, Anticoagulant, P2Y12 inhibitor, Beta-blocker, ACE inhibitor."
        ),
        RevisionNote(
            id = "note-2",
            courseCode = "PHR 501",
            courseTitle = "Advanced Clinical Pharmacotherapy",
            topic = "Oncology: Chemotherapy-Induced Nausea & Vomiting (CINV)",
            lecturer = "Dr. Michael Cho, PhD",
            level = "Final Year (Level 500)",
            content = "Chemotherapy-Induced Nausea and Vomiting (CINV) is classified into Acute (within 24 hours), Delayed (24-120 hours), and Anticipatory. High-emetogenic chemotherapy (HEC, e.g., Cisplatin) has an emetogenic risk > 90% and requires a 4-drug prophylactic regimen.\n\nStandard HEC Prophylactic Regimen (ASCO guidelines):\n1. NK1 Receptor Antagonist: Aprepitant (PO), Fosaprepitant (IV), or Rolapitant.\n2. 5-HT3 Receptor Antagonist: Ondansetron, Granisetron, or Palonosetron (preferred for delayed phase prevention).\n3. Corticosteroid: Dexamethasone.\n4. Atypical Antipsychotic: Olanzapine 5-10 mg.",
            highYieldPoints = listOf(
                "Cisplatin is the prototype high-emetogenic chemotherapy agent (HEC).",
                "Palonosetron is a second-generation 5-HT3 antagonist with a long half-life (40 hours).",
                "Dexamethasone doses must be adjusted down when used with Aprepitant due to CYP3A4 inhibition."
            ),
            lectureSummary = "Oncology pharmacology focus on CINV management. Modern guideline dictates a synergistic 4-drug prophylaxis to avoid anticipatory and breakthrough emesis.",
            mnemonic = "CINV Quad: NK1-Antagonist, 5-HT3-Antagonist, Corticosteroid (Dexamethasone), and Olanzapine."
        ),
        RevisionNote(
            id = "note-3",
            courseCode = "PHR 502",
            courseTitle = "Pharmacy Practice & Law",
            topic = "Controlled Substances Scheduling & Forensic Dispensing",
            lecturer = "Sarah Jenkins, JD, RPh",
            level = "Final Year (Level 500)",
            content = "Medicines are classified into Schedules based on their abuse potential and medical utility under Controlled Substances legislation.\n\nSchedule Criteria:\n- Schedule I: High abuse potential, no accepted medical use (e.g., Heroin, LSD).\n- Schedule II: High abuse potential, accepted medical use (e.g., Oxycodone, Fentanyl, Methylphenidate). Cannot be refilled.\n- Schedule III: Lower abuse potential (e.g., Suboxone, Testosterone, Codeine/Acetaminophen).\n- Schedule IV: Low abuse potential (e.g., Benzodiazepines, Zolpidem).\n- Schedule V: Lowest abuse potential (e.g., Cough syrups with codeine, Pregabalin).",
            highYieldPoints = listOf(
                "Schedule II prescription transfers between pharmacies are prohibited.",
                "Emergency oral Schedule II prescriptions require a written cover prescription delivered within 7 days.",
                "Double-custody inventory logs must be updated and kept for at least 2-5 years."
            ),
            lectureSummary = "Legal requirements for controlled substances dispensing and narcotics inventory audit trails.",
            mnemonic = "Sched I (No Med), Sched II (No Refill), Sched III-IV (Max 5 Refills in 6 mos)."
        )
    )

    val mcqQuestions = listOf(
        MCQQuestion(
            id = "q-1",
            questionText = "A 62-year-old male presenting with STEMI is scheduled for primary PCI. He has a past medical history of an ischemic stroke 2 years ago. Which P2Y12 inhibitor is STRICTLY CONTRAINDICATED in this patient?",
            options = listOf("Clopidogrel", "Prasugrel", "Ticagrelor", "Cangrelor"),
            correctIndex = 1,
            explanation = "Prasugrel is contraindicated in patients with a history of stroke or transient ischemic attack (TIA) due to a significantly increased risk of intracranial hemorrhage observed in the TRITON-TIMI 38 trial."
        ),
        MCQQuestion(
            id = "q-2",
            questionText = "A cancer patient is about to receive Cisplatin-based chemotherapy (HEC). According to clinical guidelines, which 4-drug combination represents the standard antiemetic regimen?",
            options = listOf(
                "Ondansetron + Metoclopramide + Diphenhydramine + Lorazepam",
                "Aprepitant + Ondansetron + Dexamethasone + Olanzapine",
                "Prochlorperazine + Haloperidol + Dexamethasone + Promethazine",
                "Fosaprepitant + Scopolamine + Dexamethasone + Diazepam"
            ),
            correctIndex = 1,
            explanation = "High-emetogenic chemotherapy (HEC) requires a 4-drug combination consisting of an NK1 receptor antagonist (e.g., Aprepitant), a 5-HT3 antagonist (e.g., Ondansetron), Dexamethasone, and Olanzapine."
        ),
        MCQQuestion(
            id = "q-3",
            questionText = "When calculating Creatinine Clearance using the Cockcroft-Gault equation for an obese patient (BMI > 30 kg/m²), which weight descriptor should be used for optimal dose adjustments?",
            options = listOf("Actual Body Weight (ABW)", "Ideal Body Weight (IBW)", "Adjusted Body Weight (AjBW)", "Dry Body Weight"),
            correctIndex = 2,
            explanation = "In obese patients (BMI >= 30 kg/m² or ABW > 130% IBW), using Actual Body Weight overestimates renal clearance, whereas Ideal Body Weight underestimates it. Adjusted Body Weight [IBW + 0.4*(ABW - IBW)] provides the most accurate estimation."
        )
    )

    val osceStations = listOf(
        OSCEStation(
            id = "osce-1",
            title = "Station 1: Warfarin Counseling & INR Elevation",
            scenario = "A 68-year-old female patient on Warfarin 5mg daily presents with routine lab results showing an INR of 6.2 without any active bleeding.",
            tasks = listOf(
                "Assess bleeding history and signs of active hemorrhage or bruising.",
                "Formulate an evidence-based plan to manage elevated INR according to CHEST guidelines.",
                "Provide clear patient education regarding dietary Vitamin K, drug interactions, and warning signs."
            ),
            rubric = listOf(
                "Checked for signs of overt bleeding (epistaxis, hematuria, melena).",
                "Correctly identified that for INR 4.5 - 10.0 without bleeding, routine Vitamin K is NOT recommended; hold 1-2 doses of Warfarin.",
                "Emphasized maintaining consistent green leafy vegetable intake.",
                "Warned against OTC NSAIDs, Aspirin, and herbal supplements (5 G's: Garlic, Ginger, Ginkgo, Ginseng, Green Tea)."
            ),
            sampleViva = "For INR 6.2 with no bleeding, CHEST guidelines recommend holding 1 to 2 Warfarin doses, monitoring INR until it returns to target range (2.0 - 3.0), and resuming at a reduced dose. Routine Vitamin K is withheld to prevent Warfarin resistance."
        )
    )

    val drugClassifications = listOf(
        DrugClassification(
            id = "dc-1",
            className = "Antihypertensives",
            subclass = "ACE Inhibitors (-pril)",
            drugs = listOf("Lisinopril", "Enalapril", "Ramipril", "Captopril"),
            mechanism = "Inhibits Angiotensin-Converting Enzyme (ACE), preventing conversion of Angiotensin I to Angiotensin II, reducing aldosterone secretion.",
            monitoring = "Blood pressure, Serum Creatinine (expect up to 30% rise), Serum Potassium (risk of hyperkalemia).",
            adverseEffects = "Dry cough (bradykinin accumulation), Angioedema, Hyperkalemia, Hypotension, Teratogenicity (contraindicated in pregnancy)."
        ),
        DrugClassification(
            id = "dc-2",
            className = "Antidiabetics",
            subclass = "SGLT2 Inhibitors (-gliflozin)",
            drugs = listOf("Empagliflozin", "Dapagliflozin", "Canagliflozin"),
            mechanism = "Inhibits Sodium-Glucose Cotransporter 2 (SGLT2) in proximal renal tubules, reducing renal glucose reabsorption and promoting glucosuria.",
            monitoring = "eGFR, Blood glucose, Blood pressure, Signs of mycotic genital infections / UTI, Euglycemic DKA.",
            adverseEffects = "Genitourinary fungal infections, Volume depletion/hypotension, Euglycemic Diabetic Ketoacidosis (eDKA), Necrotizing fasciitis of perineum (Fournier gangrene)."
        )
    )

    val drugComparisons = listOf(
        DrugComparison(
            title = "Direct Oral Anticoagulants (DOACs) Comparison Matrix",
            drugs = listOf(
                ComparedDrug(
                    name = "Apixaban (Eliquis)",
                    drugClass = "Direct Factor Xa Inhibitor",
                    mechanism = "Reversibly inhibits free and clot-bound Factor Xa",
                    advantages = "Lowest gastrointestinal bleeding risk among DOACs; twice daily dosing maintains steady anti-Xa levels",
                    disadvantages = "Twice daily compliance required",
                    sideEffects = "Bleeding, hematoma",
                    clinicalUse = "Non-valvular AFib, DVT/PE treatment and prophylaxis"
                ),
                ComparedDrug(
                    name = "Rivaroxaban (Xarelto)",
                    drugClass = "Direct Factor Xa Inhibitor",
                    mechanism = "Reversibly inhibits Factor Xa",
                    advantages = "Once daily dosing with evening meal for AFib",
                    disadvantages = "Must be taken with food (>=15mg dose) for full bioavailability",
                    sideEffects = "Increased GI bleeding risk vs Apixaban",
                    clinicalUse = "AFib, DVT/PE, CAD/PAD vascular protection"
                )
            )
        )
    )
}
