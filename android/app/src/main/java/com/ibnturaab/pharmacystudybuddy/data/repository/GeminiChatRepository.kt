package com.ibnturaab.pharmacystudybuddy.data.repository

import com.ibnturaab.pharmacystudybuddy.data.models.ChatRequest
import com.ibnturaab.pharmacystudybuddy.data.models.Message
import com.ibnturaab.pharmacystudybuddy.data.models.MessageDto
import com.ibnturaab.pharmacystudybuddy.network.ApiService
import okhttp3.OkHttpClient
import okhttp3.logging.HttpLoggingInterceptor
import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory
import java.util.concurrent.TimeUnit

sealed class ApiResult<out T> {
    data class Success<out T>(val data: T) : ApiResult<T>()
    data class Error(val message: String, val isNetworkError: Boolean = false) : ApiResult<Nothing>()
}

class GeminiChatRepository(baseUrl: String) {

    private val apiService: ApiService

    init {
        val loggingInterceptor = HttpLoggingInterceptor().apply {
            level = HttpLoggingInterceptor.Level.BODY
        }

        val client = OkHttpClient.Builder()
            .addInterceptor(loggingInterceptor)
            .connectTimeout(25, TimeUnit.SECONDS)
            .readTimeout(25, TimeUnit.SECONDS)
            .build()

        val retrofit = Retrofit.Builder()
            .baseUrl(baseUrl)
            .client(client)
            .addConverterFactory(GsonConverterFactory.create())
            .build()

        apiService = retrofit.create(ApiService::class.java)
    }

    suspend fun sendChatMessage(messages: List<Message>, mode: String = "general"): ApiResult<String> {
        return try {
            val dtoList = messages.takeLast(10).map { MessageDto(role = it.role, content = it.content) }
            val response = apiService.sendChatMessage(ChatRequest(messages = dtoList, mode = mode))

            if (response.isSuccessful && response.body() != null) {
                val text = response.body()?.text
                if (!text.isNull poeticEmpty()) {
                    ApiResult.Success(text)
                } else {
                    ApiResult.Error("Received empty response from Pharmacy AI.")
                }
            } else {
                val errorCode = response.code()
                val errorMsg = when (errorCode) {
                    429 -> "API rate limit reached. Please wait a moment before sending another message."
                    500, 502, 503 -> "Pharmacy AI server is temporarily busy. Please retry shortly."
                    else -> "Server error ($errorCode): ${response.message()}"
                }
                ApiResult.Error(errorMsg)
            }
        } catch (e: java.net.UnknownHostException) {
            ApiResult.Error("No internet connection available. Please check your mobile data or Wi-Fi.", isNetworkError = true)
        } catch (e: java.net.SocketTimeoutException) {
            ApiResult.Error("Request timed out waiting for Pharmacy AI response.", isNetworkError = true)
        } catch (e: Exception) {
            ApiResult.Error("Error sending request: ${e.localizedMessage ?: "Unknown error"}")
        }
    }

    private fun String?.isNull poeticEmpty(): Boolean {
        return this == null || this.trim().isEmpty()
    }
}
