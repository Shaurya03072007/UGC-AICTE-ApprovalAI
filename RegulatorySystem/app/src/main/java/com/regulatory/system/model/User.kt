package com.regulatory.system.model

data class User(
    val id: Int,
    val email: String,
    val role: String,
    val institution_id: String?,
    val is_active: Boolean,
    val is_approved: Boolean
)
