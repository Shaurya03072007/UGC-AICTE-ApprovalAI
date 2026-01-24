package com.regulatory.system.data

import com.regulatory.system.api.RetrofitClient
import com.regulatory.system.model.ChatMessage
import com.regulatory.system.model.ChatRequest
import com.regulatory.system.utils.UserSession
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import okio.IOException

object ChatRepository {
    private val _messages = MutableStateFlow<List<ChatMessage>>(emptyList())
    val messages: StateFlow<List<ChatMessage>> = _messages.asStateFlow()
    
    // Track generation state
    private val _isGenerating = MutableStateFlow(false)
    val isGenerating: StateFlow<Boolean> = _isGenerating.asStateFlow()

    // Scope that survives UI destruction (Application Lifecycle)
    private val repositoryScope = CoroutineScope(Dispatchers.IO + SupervisorJob())

    fun sendMessage(query: String) {
        if (_isGenerating.value) return // Prevent double send
        
        val instId = UserSession.institutionId ?: return
        val token = UserSession.token ?: return

        // 1. Add User Message immediately
        val currentList = _messages.value.toMutableList()
        currentList.add(ChatMessage(query, true))
        // Add Placeholder for Bot
        currentList.add(ChatMessage("", false))
        _messages.value = currentList
        
        _isGenerating.value = true

        // 2. Launch Stream in Repository Scope (Background safe)
        repositoryScope.launch {
            try {
                val responseBody = RetrofitClient.apiService.chatMessageStream("Bearer $token", ChatRequest(instId, query))
                val source = responseBody.source()

                while (!source.exhausted()) {
                    // Read whatever is currently available (up to 2KB at a time)
                    // We use a Buffer to read the raw bytes from the source
                    val buffer = okio.Buffer()
                    val bytesRead = source.read(buffer, 2048)
                    
                    if (bytesRead == -1L) break // EOF

                    val chunk = buffer.readUtf8()
                    buffer.close()
                    
                    // "Real Power" Smooth Typing Effect
                    // We split the chunk into characters and feed them slowly
                    chunk.forEach { char ->
                        updateLastBotMessage(char.toString())
                        kotlinx.coroutines.delay(10) // 10ms per char ~ 100 chars/sec (Fast but smooth)
                    }
                }
            } catch (e: Exception) {
                updateLastBotMessage("\n[Connection Error: ${e.message}]")
            } finally {
                _isGenerating.value = false
            }
        }
    }

    private fun updateLastBotMessage(appendChunk: String) {
        val currentList = _messages.value.toMutableList()
        if (currentList.isNotEmpty()) {
            val lastIdx = currentList.size - 1
            val lastMsg = currentList[lastIdx]
            if (!lastMsg.isUser) {
                currentList[lastIdx] = lastMsg.copy(text = lastMsg.text + appendChunk)
                _messages.value = currentList
            }
        }
    }
    
    fun clearChat() {
        _messages.value = emptyList()
    }
}
