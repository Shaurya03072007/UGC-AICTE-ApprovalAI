package com.regulatory.system.api

import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.POST
import retrofit2.http.Header
import retrofit2.Call

data class LoginRequest(val username: String, val password: String)
data class LoginResponse(val access_token: String, val token_type: String, val role: String, val institution_id: String?)

interface ApiService {
    @POST("auth/token") 
    suspend fun login(@Body request: retrofit2.http.FieldMap): LoginResponse // Actually backend uses OAuth2PasswordRequestForm usually, let's check backend.
    
    // Wait, FastAPI OAuth2PasswordRequestForm expects form-data, not JSON body usually.
    // Let's check backend/auth/router.py if possible, or assume JSON if I can't.
    // Standard FastAPI /token is FormUrlEncoded.
    
    @POST("auth/token")
    @retrofit2.http.FormUrlEncoded
    suspend fun login(
        @retrofit2.http.Field("username") username: String,
        @retrofit2.http.Field("password") password: String
    ): LoginResponse

    @GET("admin/users")
    suspend fun getUsers(@Header("Authorization") token: String): List<com.regulatory.system.model.User>

    // Pending Approvals
    @GET("auth/pending-approvals")
    suspend fun getPendingApprovals(@Header("Authorization") token: String): List<com.regulatory.system.model.PendingUser>

    @POST("auth/approve/{id}")
    suspend fun approveUser(@Header("Authorization") token: String, @retrofit2.http.Path("id") id: Int): Any

    // User Management
    @retrofit2.http.PUT("admin/users/{id}/status")
    suspend fun updateUserStatus(
        @Header("Authorization") token: String, 
        @retrofit2.http.Path("id") id: Int,
        @Body status: com.regulatory.system.model.StatusUpdateRequest
    ): Any

    @retrofit2.http.DELETE("admin/users/{id}")
    suspend fun deleteUser(@Header("Authorization") token: String, @retrofit2.http.Path("id") id: Int): Any

    // Onboard
    @POST("auth/create-authority")
    suspend fun createAuthority(
        @Header("Authorization") token: String,
        @retrofit2.http.Query("email") email: String,
        @retrofit2.http.Query("password") password: String
    ): Any

    // Logs
    @GET("admin/logs/audit")
    suspend fun getAuditLogs(@Header("Authorization") token: String): List<com.regulatory.system.model.AuditLog>

    @GET("admin/logs/chat")
    suspend fun getChatLogs(@Header("Authorization") token: String): List<com.regulatory.system.model.ChatLog>

    // AUTHORITY ENDPOINTS
    @GET("authority/queue")
    suspend fun getReviewQueue(@Header("Authorization") token: String): List<com.regulatory.system.model.EvaluationQueueItem>

    @POST("authority/lock/{institution_id}")
    suspend fun lockInstitution(
        @Header("Authorization") token: String, 
        @retrofit2.http.Path("institution_id") institutionId: String
    ): com.regulatory.system.model.LockResponse

    @POST("authority/unlock/{institution_id}")
    suspend fun unlockInstitution(
        @Header("Authorization") token: String, 
        @retrofit2.http.Path("institution_id") institutionId: String
    ): com.regulatory.system.model.LockResponse

    @POST("authority/override-status")
    suspend fun overrideStatus(
        @Header("Authorization") token: String,
        @Body request: com.regulatory.system.model.OverrideRequest
    ): Any

    // APPEALS
    @GET("api/appeals")
    suspend fun getAppeals(@Header("Authorization") token: String): List<com.regulatory.system.model.AppealResponse>

    @POST("api/appeals/{id}/resolve")
    suspend fun resolveAppeal(
        @Header("Authorization") token: String,
        @retrofit2.http.Path("id") id: Int,
        @Body request: com.regulatory.system.model.AppealResolveRequest
    ): Any

    @GET("api/institutions/{id}/report")
    suspend fun getReport(
        @Header("Authorization") token: String,
        @retrofit2.http.Path("id") institutionId: String
    ): com.regulatory.system.model.InstitutionReport

    @POST("api/chat/message")
    suspend fun chatMessage(
        @Header("Authorization") token: String,
        @Body request: com.regulatory.system.model.ChatRequest
    ): com.regulatory.system.model.ChatResponse
    
    @retrofit2.http.Streaming
    @POST("api/chat/stream")
    suspend fun chatMessageStream(
        @Header("Authorization") token: String,
        @Body request: com.regulatory.system.model.ChatRequest
    ): okhttp3.ResponseBody
    
    @POST("api/appeals")
    suspend fun createAppeal(
        @Header("Authorization") token: String,
        @Body request: com.regulatory.system.model.CreateAppealRequest
    ): Any
}
