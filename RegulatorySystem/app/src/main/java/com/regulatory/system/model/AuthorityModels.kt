package com.regulatory.system.model

data class EvaluationQueueItem(
    val institution_id: String,
    val email: String,
    val has_data: Boolean,
    val is_locked: Boolean,
    val locked_by: String?,
    val locked_at: String?
)

data class LockResponse(
    val status: String,
    val institution_id: String?
)

data class OverrideRequest(
    val institution_id: String,
    val year: Int,
    val branch: String,
    val new_status: String,
    val justification: String
)

data class AppealResponse(
    val id: Int,
    val institution_id: String,
    val appeal_text: String,
    val status: String, // PENDING, APPROVED, REJECTED
    val resolver_id: Int?,
    val resolution_notes: String?,
    val timestamp: String
)

data class AppealResolveRequest(
    val status: String,
    val resolution_notes: String
)

data class CreateAppealRequest(
    val appeal_text: String
)
