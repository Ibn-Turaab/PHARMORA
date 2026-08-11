package com.ibnturaab.pharmacystudybuddy.data.models

data class CalculationResult(
    val title: String,
    val primaryValue: String,
    val unit: String,
    val interpretation: String,
    val clinicalGuidance: String
)
