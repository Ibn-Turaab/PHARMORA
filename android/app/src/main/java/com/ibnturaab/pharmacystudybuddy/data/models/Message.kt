package com.ibnturaab.pharmacystudybuddy.data.models

data class Message(
    val id: String = java.util.UUID.randomUUID().toString(),
    val role: String, // "user" or "assistant"
    val content: String,
    val timestamp: String = java.text.SimpleDateFormat("HH:mm", java.util.Locale.getDefault()).format(java.util.Date()),
    val mode: String = "general"
)

data class ChatRequest(
    val messages: List<MessageDto>,
    val mode: String = "general"
)

data class MessageDto(
    val role: String,
    val content: String
)

data class ChatResponse(
    val text: String
)
