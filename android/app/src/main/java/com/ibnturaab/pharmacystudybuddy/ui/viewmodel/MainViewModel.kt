package com.ibnturaab.pharmacystudybuddy.ui.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.ibnturaab.pharmacystudybuddy.BuildConfig
import com.ibnturaab.pharmacystudybuddy.data.models.*
import com.ibnturaab.pharmacystudybuddy.data.repository.ApiResult
import com.ibnturaab.pharmacystudybuddy.data.repository.GeminiChatRepository
import com.ibnturaab.pharmacystudybuddy.data.repository.RevisionDataRepository
import com.ibnturaab.pharmacystudybuddy.network.NetworkConnectivityObserver
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

class MainViewModel(application: Application) : AndroidViewModel(application) {

    private val connectivityObserver = NetworkConnectivityObserver(application)
    private val chatRepository = GeminiChatRepository(BuildConfig.BASE_API_URL)

    // Online Status
    private val _isOnline = MutableStateFlow(true)
    val isOnline: StateFlow<Boolean> = _isOnline.asStateFlow()

    // Chat Messages
    private val _messages = MutableStateFlow<List<Message>>(emptyList())
    val messages: StateFlow<List<Message>> = _messages.asStateFlow()

    private val _isChatLoading = MutableStateFlow(false)
    val isChatLoading: StateFlow<Boolean> = _isChatLoading.asStateFlow()

    private val _chatErrorMessage = MutableStateFlow<String?>(null)
    val chatErrorMessage: StateFlow<String?> = _chatErrorMessage.asStateFlow()

    // Revision Data
    val revisionNotes = RevisionDataRepository.revisionNotes
    val mcqQuestions = RevisionDataRepository.mcqQuestions
    val osceStations = RevisionDataRepository.osceStations
    val drugClassifications = RevisionDataRepository.drugClassifications
    val drugComparisons = RevisionDataRepository.drugComparisons

    // Calculator State
    private val _calculationResult = MutableStateFlow<CalculationResult?>(null)
    val calculationResult: StateFlow<CalculationResult?> = _calculationResult.asStateFlow()

    init {
        // Observe network state
        viewModelScope.launch {
            connectivityObserver.isOnline.collect { online ->
                _isOnline.value = online
            }
        }

        // Welcome message
        _messages.value = listOf(
            Message(
                id = "welcome",
                role = "assistant",
                content = "Welcome to **Pharmacy Study Buddy**! 🎓\n\nI am your comprehensive AI pharmacy platform, clinical decision support assistant, and study partner. Whether you are preparing for exams, clerkships, or clinical practice, I can help you:\n\n- **Explain complex clinical cases & pharmaceutical sciences**\n- **Formulate therapeutic alternatives** with drug comparisons\n- **Practice OSCE stations** and viva/oral exams\n- **Solve advanced clinical calculations**\n- **Summarize lectures & textbooks**\n\nHow can I help you excel in pharmacy today?"
            )
        )
    }

    fun sendMessage(userText: String, mode: String = "general") {
        if (userText.isBlank()) return

        val userMessage = Message(role = "user", content = userText, mode = mode)
        _messages.value = _messages.value + userMessage
        _isChatLoading.value = true
        _chatErrorMessage.value = null

        viewModelScope.launch {
            when (val result = chatRepository.sendChatMessage(_messages.value, mode = mode)) {
                is ApiResult.Success -> {
                    val aiMsg = Message(role = "assistant", content = result.data, mode = mode)
                    _messages.value = _messages.value + aiMsg
                }
                is ApiResult.Error -> {
                    _chatErrorMessage.value = result.message
                    val errorMsg = Message(
                        role = "assistant",
                        content = "⚠️ **System Notice:** ${result.message}\n\nYou can still access all offline Revision Notes, MCQ Quiz Banks, Drug Charts, and Clinical Calculators locally."
                    )
                    _messages.value = _messages.value + errorMsg
                }
            }
            _isChatLoading.value = false
        }
    }

    fun clearChat() {
        _messages.value = listOf(
            Message(
                id = "welcome",
                role = "assistant",
                content = "Welcome to **Pharmacy Study Buddy**! Chat history has been reset."
            )
        )
    }

    fun calculateCockcroftGault(ageStr: String, weightStr: String, scrStr: String, isFemale: Boolean): CalculationResult {
        val age = ageStr.toDoubleOrNull() ?: 0.0
        val weight = weightStr.toDoubleOrNull() ?: 0.0
        val scr = scrStr.toDoubleOrNull() ?: 1.0

        if (age <= 0 || weight <= 0 || scr <= 0) {
            return CalculationResult("Creatinine Clearance (CrCl)", "0.0", "mL/min", "Invalid parameters", "Please enter valid numeric values for age, weight, and serum creatinine.")
        }

        var crcl = ((140 - age) * weight) / (72 * scr)
        if (isFemale) crcl *= 0.85

        val interp = when {
            crcl >= 90 -> "Normal Renal Function (CrCl >= 90 mL/min)"
            crcl >= 60 -> "Mild Renal Impairment (CrCl 60-89 mL/min)"
            crcl >= 30 -> "Moderate Renal Impairment (CrCl 30-59 mL/min) - Dose adjustments required for renally cleared drugs"
            crcl >= 15 -> "Severe Renal Impairment (CrCl 15-29 mL/min) - Strict dosing precautions"
            else -> "End-Stage Renal Disease (CrCl < 15 mL/min) - Dialysis / Renal Replacement Therapy"
        }

        val result = CalculationResult(
            title = "Cockcroft-Gault Creatinine Clearance",
            primaryValue = String.format("%.1f", crcl),
            unit = "mL/min",
            interpretation = interp,
            clinicalGuidance = "Use for renal dosing adjustments (e.g. Enoxaparin, Vancomycin, DOACs, Aminoglycosides)."
        )
        _calculationResult.value = result
        return result
    }

    fun calculateBSA(heightCmStr: String, weightKgStr: String): CalculationResult {
        val ht = heightCmStr.toDoubleOrNull() ?: 0.0
        val wt = weightKgStr.toDoubleOrNull() ?: 0.0

        if (ht <= 0 || wt <= 0) {
            return CalculationResult("Body Surface Area (BSA)", "0.0", "m²", "Invalid inputs", "Enter valid height and weight.")
        }

        val bsa = Math.sqrt((ht * wt) / 3600.0) // Mosteller formula
        val result = CalculationResult(
            title = "Body Surface Area (Mosteller Formula)",
            primaryValue = String.format("%.2f", bsa),
            unit = "m²",
            interpretation = "Average adult BSA is approximately 1.73 m².",
            clinicalGuidance = "Crucial for dosing chemotherapeutic oncology agents and narrow therapeutic index drugs."
        )
        _calculationResult.value = result
        return result
    }
}
