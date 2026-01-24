package com.regulatory.system.model

data class ChatRequest(
    val institution_id: String,
    val query: String
)

data class ChatResponse(
    val response: String,
    val grounding: String
)

data class ChatMessage(
    val text: String,
    val isUser: Boolean,
    val timestamp: Long = System.currentTimeMillis()
)
