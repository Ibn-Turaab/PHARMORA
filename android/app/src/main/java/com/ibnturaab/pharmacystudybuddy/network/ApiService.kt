package com.ibnturaab.pharmacystudybuddy.network

import com.ibnturaab.pharmacystudybuddy.data.models.ChatRequest
import com.ibnturaab.pharmacystudybuddy.data.models.ChatResponse
import retrofit2.Response
import retrofit2.http.Body
import retrofit2.http.POST

interface ApiService {
    @POST("api/chat")
    suspend fun sendChatMessage(@Body request: ChatRequest): Response<ChatResponse>

    @POST("api/translate-document")
    suspend fun translateDocument(@Body body: Map<String, String>): Response<ChatResponse>
}
