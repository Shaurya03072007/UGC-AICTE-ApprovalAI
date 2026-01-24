package com.regulatory.system.model

data class PendingUser(
    val id: Int,
    val email: String,
    val institution_id: String?
)

data class AuditLog(
    val id: Int,
    val user_email: String,
    val action: String,
    val target: String?,
    val details: String?,
    val timestamp: String
)

data class ChatLog(
    val id: Int,
    val user_id: Int,
    val institution_id: String?,
    val query: String,
    val response: String,
    val timestamp: String
)

data class StatusUpdateRequest(
    val is_active: Boolean
)
