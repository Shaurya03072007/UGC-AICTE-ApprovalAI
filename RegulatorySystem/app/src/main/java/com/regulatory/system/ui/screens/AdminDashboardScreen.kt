package com.regulatory.system.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import com.regulatory.system.api.RetrofitClient
import com.regulatory.system.model.User
import com.regulatory.system.model.PendingUser
import com.regulatory.system.model.AuditLog
import com.regulatory.system.model.StatusUpdateRequest
import com.regulatory.system.utils.UserSession
import kotlinx.coroutines.launch

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AdminDashboardScreen(onLogout: () -> Unit) {
    var selectedTab by remember { mutableStateOf(0) }
    val tabs = listOf("Users", "Pending", "Logs", "Create")
    
    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Admin Dashboard", fontWeight = androidx.compose.ui.text.font.FontWeight.Bold) },
                actions = {
                    IconButton(onClick = onLogout) {
                        Icon(Icons.Default.ExitToApp, contentDescription = "Logout", tint = MaterialTheme.colorScheme.error)
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = MaterialTheme.colorScheme.primaryContainer,
                    titleContentColor = MaterialTheme.colorScheme.onPrimaryContainer
                )
            )
        },
        bottomBar = {
            NavigationBar(containerColor = MaterialTheme.colorScheme.surface) {
                tabs.forEachIndexed { index, title ->
                    NavigationBarItem(
                        icon = { 
                            when(index) {
                                0 -> Icon(Icons.Default.Person, contentDescription = null) // Was People (Extended)
                                1 -> Icon(Icons.Default.DateRange, contentDescription = null) // Was PendingActions (Extended)
                                2 -> Icon(Icons.Default.List, contentDescription = null)
                                3 -> Icon(Icons.Default.Add, contentDescription = null)
                                else -> Icon(Icons.Default.Star, contentDescription = null)
                            }
                        },
                        label = { Text(title) },
                        selected = selectedTab == index,
                        onClick = { selectedTab = index },
                        colors = NavigationBarItemDefaults.colors(
                            selectedIconColor = MaterialTheme.colorScheme.primary,
                            selectedTextColor = MaterialTheme.colorScheme.primary,
                            unselectedIconColor = MaterialTheme.colorScheme.onSurfaceVariant,
                            unselectedTextColor = MaterialTheme.colorScheme.onSurfaceVariant,
                            indicatorColor = MaterialTheme.colorScheme.primaryContainer
                        )
                    )
                }
            }
        },
        containerColor = MaterialTheme.colorScheme.background
    ) { padding ->
        Box(modifier = Modifier.padding(padding)) {
            when (selectedTab) {
                0 -> UserListTab()
                1 -> PendingTab()
                2 -> LogsTab()
                3 -> CreateAuthorityTab()
            }
        }
    }
}

// --- TAB 1: USERS ---
@Composable
fun UserListTab() {
    var users by remember { mutableStateOf<List<User>>(emptyList()) }
    val scope = rememberCoroutineScope()
    
    fun refresh() {
        scope.launch {
            try {
                users = RetrofitClient.apiService.getUsers("Bearer ${UserSession.token}")
            } catch (e: Exception) {}
        }
    }
    
    LaunchedEffect(Unit) { refresh() }
    
    LazyColumn(contentPadding = PaddingValues(16.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        item { Text("System Users", style = MaterialTheme.typography.titleLarge, fontWeight = androidx.compose.ui.text.font.FontWeight.Bold, color = MaterialTheme.colorScheme.onBackground) }
        items(users) { user ->
            Card(
                elevation = CardDefaults.cardElevation(4.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                modifier = Modifier.fillMaxWidth()
            ) {
               Column(modifier = Modifier.padding(20.dp).fillMaxWidth()) {
                   Row(horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
                        Text(user.email, style = MaterialTheme.typography.titleMedium, fontWeight = androidx.compose.ui.text.font.FontWeight.Bold)
                        Text(if(user.is_active) "Active" else "Inactive", color = if(user.is_active) MaterialTheme.colorScheme.secondary else MaterialTheme.colorScheme.error, style = MaterialTheme.typography.labelSmall)
                   }
                   Text("Role: ${user.role}", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                   Spacer(modifier = Modifier.height(16.dp))
                   Row {
                       if(user.role != "ADMIN") {
                           Button(
                               onClick = { 
                                   scope.launch {
                                       RetrofitClient.apiService.updateUserStatus("Bearer ${UserSession.token}", user.id, StatusUpdateRequest(!user.is_active))
                                       refresh()
                                   }
                               },
                               modifier = Modifier.weight(1f),
                               colors = ButtonDefaults.buttonColors(containerColor = if(user.is_active) MaterialTheme.colorScheme.error else MaterialTheme.colorScheme.secondary),
                               shape = MaterialTheme.shapes.medium
                           ) { Text(if(user.is_active) "Disable" else "Enable") }
                           Spacer(modifier = Modifier.width(12.dp))
                           Button(
                               onClick = { /* Delete Logic */ },
                               colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.errorContainer, contentColor = MaterialTheme.colorScheme.onErrorContainer),
                               modifier = Modifier.weight(1f),
                               shape = MaterialTheme.shapes.medium
                           ) { Text("Delete") }
                       }
                   }
               }
            }
        }
    }
}

// --- TAB 2: PENDING ---
@Composable
fun PendingTab() {
    var pending by remember { mutableStateOf<List<PendingUser>>(emptyList()) }
    val scope = rememberCoroutineScope()
    
    fun refresh() {
        scope.launch {
            try {
                pending = RetrofitClient.apiService.getPendingApprovals("Bearer ${UserSession.token}")
            } catch (e: Exception) {}
        }
    }
    
    LaunchedEffect(Unit) { refresh() }

    LazyColumn(contentPadding = PaddingValues(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        item { Text("Pending Approvals", style = MaterialTheme.typography.titleLarge) }
        if (pending.isEmpty()) { item { Text("No pending approvals") } }
        
        items(pending) { user ->
            Card {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text("Inst: ${user.institution_id}", style = MaterialTheme.typography.titleMedium)
                    Text(user.email)
                    Button(onClick = {
                        scope.launch {
                            RetrofitClient.apiService.approveUser("Bearer ${UserSession.token}", user.id)
                            refresh()
                        }
                    }, modifier = Modifier.fillMaxWidth().padding(top=8.dp)) {
                        Text("Approve")
                    }
                }
            }
        }
    }
}

// --- TAB 3: LOGS ---
@Composable
fun LogsTab() {
    var logType by remember { mutableStateOf("audit") } // "audit" or "chat"
    var auditLogs by remember { mutableStateOf<List<AuditLog>>(emptyList()) }
    var chatLogs by remember { mutableStateOf<List<com.regulatory.system.model.ChatLog>>(emptyList()) }
    val scope = rememberCoroutineScope()
    
    LaunchedEffect(logType) {
        try {
            if (logType == "audit") {
                auditLogs = RetrofitClient.apiService.getAuditLogs("Bearer ${UserSession.token}")
            } else {
                chatLogs = RetrofitClient.apiService.getChatLogs("Bearer ${UserSession.token}")
            }
        } catch(e: Exception){}
    }
    
    Column {
        // Toggle Buttons
        Row(modifier = Modifier.padding(16.dp).fillMaxWidth().background(MaterialTheme.colorScheme.surfaceVariant, shape = MaterialTheme.shapes.small)) {
            Button(
                onClick = { logType = "audit" },
                colors = ButtonDefaults.buttonColors(containerColor = if(logType=="audit") MaterialTheme.colorScheme.primary else Color.Transparent),
                modifier = Modifier.weight(1f),
                shape = MaterialTheme.shapes.small
            ) { Text("Audit Trail", color = if(logType=="audit") MaterialTheme.colorScheme.onPrimary else MaterialTheme.colorScheme.onSurfaceVariant) }
            
            Button(
                onClick = { logType = "chat" },
                colors = ButtonDefaults.buttonColors(containerColor = if(logType=="chat") MaterialTheme.colorScheme.primary else Color.Transparent),
                modifier = Modifier.weight(1f),
                shape = MaterialTheme.shapes.small
            ) { Text("Chat History", color = if(logType=="chat") MaterialTheme.colorScheme.onPrimary else MaterialTheme.colorScheme.onSurfaceVariant) }
        }

        LazyColumn(contentPadding = PaddingValues(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            if (logType == "audit") {
                items(auditLogs) { log ->
                    Card(
                        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                        elevation = CardDefaults.cardElevation(2.dp)
                    ) {
                        Column(modifier = Modifier.padding(12.dp).fillMaxWidth()) {
                            Text(log.action, color = MaterialTheme.colorScheme.tertiary, fontWeight = androidx.compose.ui.text.font.FontWeight.Bold, style = MaterialTheme.typography.labelLarge)
                            Text("${log.user_email} -> ${log.target?:""}", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurface)
                            if (!log.details.isNullOrEmpty()) {
                                Text(log.details, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }
                            Spacer(modifier = Modifier.height(4.dp))
                            Text(log.timestamp.take(16), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.outline)
                        }
                    }
                }
            } else {
                items(chatLogs) { chat ->
                     Card(
                        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                        elevation = CardDefaults.cardElevation(2.dp)
                     ) {
                        Column(modifier = Modifier.padding(16.dp).fillMaxWidth()) {
                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                Text("Inst: ${chat.institution_id}", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.primary, fontWeight = androidx.compose.ui.text.font.FontWeight.Bold)
                                Text(chat.timestamp.take(16), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.outline)
                            }
                            Spacer(modifier = Modifier.height(8.dp))
                            Text("Q: ${chat.query}", style = MaterialTheme.typography.titleSmall, color = MaterialTheme.colorScheme.onSurface)
                            Spacer(modifier = Modifier.height(4.dp))
                            Text("A: ${chat.response}", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                    }   
                }
            }
        }
    }
}

// --- TAB 4: CREATE ---
@Composable
fun CreateAuthorityTab() {
    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    val scope = rememberCoroutineScope()
    var msg by remember { mutableStateOf("") }
    
    Column(modifier = Modifier.padding(24.dp)) {
        Text("Onboard Authority", style = MaterialTheme.typography.headlineSmall)
        Spacer(modifier = Modifier.height(16.dp))
        OutlinedTextField(value = email, onValueChange = { email = it }, label = { Text("Email") }, modifier = Modifier.fillMaxWidth())
        Spacer(modifier = Modifier.height(8.dp))
        OutlinedTextField(value = password, onValueChange = { password = it }, label = { Text("Password") }, modifier = Modifier.fillMaxWidth())
        Spacer(modifier = Modifier.height(16.dp))
        Button(onClick = {
            scope.launch {
                try {
                    RetrofitClient.apiService.createAuthority("Bearer ${UserSession.token}", email, password)
                    msg = "Created Successfully!"
                    email = ""
                    password = ""
                } catch(e: Exception) { msg = "Error creating user" }
            }
        }, modifier = Modifier.fillMaxWidth()) {
            Text("Create Authority")
        }
        if(msg.isNotEmpty()) Text(msg, color = MaterialTheme.colorScheme.primary, modifier = Modifier.padding(top=16.dp))
    }
}
