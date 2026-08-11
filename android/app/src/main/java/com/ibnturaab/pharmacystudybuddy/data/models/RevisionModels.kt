package com.ibnturaab.pharmacystudybuddy.data.models

data class RevisionNote(
    val id: String,
    val courseCode: String,
    val courseTitle: String,
    val topic: String,
    val lecturer: String,
    val level: String,
    val content: String,
    val highYieldPoints: List<String>,
    val lectureSummary: String? = null,
    val mnemonic: String? = null
)

data class PastExamQuestion(
    val id: String,
    val courseCode: String,
    val year: String,
    val question: String,
    val modelAnswer: String,
    val clinicalPearls: List<String>
)

data class MCQQuestion(
    val id: String,
    val questionText: String,
    val options: List<String>,
    val correctIndex: Int,
    val explanation: String
)

data class DrugClassification(
    val id: String,
    val className: String,
    val subclass: String,
    val drugs: List<String>,
    val mechanism: String,
    val monitoring: String,
    val adverseEffects: String
)

data class OSCEStation(
    val id: String,
    val title: String,
    val scenario: String,
    val tasks: List<String>,
    val rubric: List<String>,
    val sampleViva: String
)

data class ComparedDrug(
    val name: String,
    val drugClass: String,
    val mechanism: String,
    val advantages: String,
    val disadvantages: String,
    val sideEffects: String,
    val clinicalUse: String
)

data class DrugComparison(
    val title: String,
    val drugs: List<ComparedDrug>
)
