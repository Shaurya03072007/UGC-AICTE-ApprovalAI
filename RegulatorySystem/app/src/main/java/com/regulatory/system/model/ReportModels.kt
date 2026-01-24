package com.regulatory.system.model

data class InstitutionReport(
    val institution_id: String,
    val decision: String, // APPROVED, REJECTED
    val explanation: ExplanationData
)

data class ExplanationData(
    val strengths: List<String>,
    val weaknesses: List<String>,
    val required_actions: List<String>,
    val logic_trace: List<String>
)
