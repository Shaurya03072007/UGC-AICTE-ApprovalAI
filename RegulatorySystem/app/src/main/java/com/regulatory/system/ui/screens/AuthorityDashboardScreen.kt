package com.regulatory.system.ui.screens

import android.widget.Toast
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
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import com.regulatory.system.api.RetrofitClient
import com.regulatory.system.model.EvaluationQueueItem
import com.regulatory.system.model.AppealResponse
import com.regulatory.system.model.AppealResolveRequest
import com.regulatory.system.model.OverrideRequest
import com.regulatory.system.utils.UserSession
import kotlinx.coroutines.launch

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AuthorityDashboardScreen(onNavigateToDetail: (String) -> Unit, onLogout: () -> Unit) {
    var selectedTab by remember { mutableStateOf(0) }
    
    Scaffold(
        topBar = {
            TopAppBar(
                title = { 
                    Text(
                        if(selectedTab == 0) "Evaluation Queue" else "Appeals Review",
                        style = MaterialTheme.typography.titleLarge,
                        fontWeight = androidx.compose.ui.text.font.FontWeight.Bold
                    ) 
                },
                actions = {
                    IconButton(onClick = onLogout) {
                        Icon(Icons.Default.ExitToApp, contentDescription = "Logout", tint = MaterialTheme.colorScheme.error)
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = MaterialTheme.colorScheme.background,
                    titleContentColor = MaterialTheme.colorScheme.onBackground
                )
            )
        },
        bottomBar = {
             NavigationBar(containerColor = MaterialTheme.colorScheme.surface) {
                NavigationBarItem(
                    icon = { Icon(Icons.Default.List, null) },
                    label = { Text("Queue") },
                    selected = selectedTab == 0,
                    onClick = { selectedTab = 0 },
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = MaterialTheme.colorScheme.primary,
                        selectedTextColor = MaterialTheme.colorScheme.primary,
                        unselectedIconColor = MaterialTheme.colorScheme.onSurfaceVariant,
                        unselectedTextColor = MaterialTheme.colorScheme.onSurfaceVariant,
                        indicatorColor = MaterialTheme.colorScheme.primaryContainer
                    )
                )
                NavigationBarItem(
                    icon = { Icon(Icons.Default.Warning, null) },
                    label = { Text("Appeals") },
                    selected = selectedTab == 1,
                    onClick = { selectedTab = 1 },
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = MaterialTheme.colorScheme.primary,
                        selectedTextColor = MaterialTheme.colorScheme.primary,
                        unselectedIconColor = MaterialTheme.colorScheme.onSurfaceVariant,
                        unselectedTextColor = MaterialTheme.colorScheme.onSurfaceVariant,
                        indicatorColor = MaterialTheme.colorScheme.primaryContainer
                    )
                )
            }
        },
        containerColor = MaterialTheme.colorScheme.background
    ) { padding ->
        Box(modifier = Modifier.padding(padding)) {
             if (selectedTab == 0) QueueTab(onNavigateToDetail) else AppealsTab()
        }
    }
}

@Composable
fun QueueTab(onNavigateToDetail: (String) -> Unit) {
    var queue by remember { mutableStateOf<List<EvaluationQueueItem>>(emptyList()) }
    val scope = rememberCoroutineScope()
    
    fun refresh() {
        scope.launch {
            try { queue = RetrofitClient.apiService.getReviewQueue("Bearer ${UserSession.token}") } 
            catch (e: Exception) {}
        }
    }
    
    LaunchedEffect(Unit) { refresh() }
    
    if (queue.isEmpty()) {
        Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
            Text("No items in queue", color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    } else {
        LazyColumn(contentPadding = PaddingValues(16.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            items(queue) { item ->
                AuthorityCard(item, onRefresh = { refresh() }, onClick = { onNavigateToDetail(item.institution_id) })
            }
        }
    }
}

@Composable
fun AuthorityCard(item: EvaluationQueueItem, onRefresh: () -> Unit, onClick: () -> Unit) {
    val scope = rememberCoroutineScope()
    val context = LocalContext.current
    
    // Status Logic
    val isLocked = item.is_locked
    val containerColor = MaterialTheme.colorScheme.surface
    val borderColor = if(isLocked) MaterialTheme.colorScheme.tertiary else MaterialTheme.colorScheme.outlineVariant

    Card(
        colors = CardDefaults.cardColors(containerColor = containerColor), 
        elevation = CardDefaults.cardElevation(4.dp),
        modifier = Modifier.fillMaxWidth(),
        onClick = onClick,
        border = androidx.compose.foundation.BorderStroke(1.dp, borderColor)
    ) {
        Column(modifier = Modifier.padding(20.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
                Column {
                    Text(
                        text = item.institution_id, 
                        style = MaterialTheme.typography.headlineSmall, 
                        color = MaterialTheme.colorScheme.onSurface,
                        fontWeight = androidx.compose.ui.text.font.FontWeight.Bold
                    )
                    Text(item.email, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }

                if (isLocked) {
                    Icon(Icons.Default.Lock, contentDescription = "Locked", tint = MaterialTheme.colorScheme.tertiary, modifier = Modifier.size(28.dp))
                } else {
                    Icon(Icons.Default.CheckCircle, contentDescription = "Available", tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(28.dp))
                }
            }
            
            Spacer(modifier = Modifier.height(20.dp))
            HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
            Spacer(modifier = Modifier.height(16.dp))

            if (isLocked) {
                 if (item.locked_by != null && item.locked_by.length > 5) { // Simple check
                     Row(verticalAlignment = Alignment.CenterVertically) {
                         Text("STATUS: ", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                         Text("LOCKED BY YOU", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.tertiary, fontWeight = androidx.compose.ui.text.font.FontWeight.Bold)
                     }
                     Spacer(modifier = Modifier.height(12.dp))
                     
                     Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                         Button(
                             onClick = { 
                                 scope.launch {
                                      try {
                                          RetrofitClient.apiService.overrideStatus("Bearer ${UserSession.token}", 
                                              OverrideRequest(item.institution_id, 2025, "CSE", "APPROVED", "Mobile Override"))
                                          Toast.makeText(context, "Overridden to APPROVED", Toast.LENGTH_SHORT).show()
                                      } catch(e: Exception) { Toast.makeText(context, "Failed", Toast.LENGTH_SHORT).show() }
                                 }
                             },
                             colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.secondary),
                             modifier = Modifier.weight(1f),
                             shape = MaterialTheme.shapes.medium
                         ) { Text("Approve") }
                         
                         OutlinedButton(
                             onClick = { 
                                  scope.launch {
                                      try {
                                          RetrofitClient.apiService.unlockInstitution("Bearer ${UserSession.token}", item.institution_id)
                                          onRefresh()
                                      } catch(e: Exception) {}
                                  }
                             },
                             modifier = Modifier.weight(1f),
                             shape = MaterialTheme.shapes.medium,
                             colors = ButtonDefaults.outlinedButtonColors(contentColor = MaterialTheme.colorScheme.onSurface)
                         ) { Text("Release") }
                     }
                 } else {
                     Text("Locked by: ${item.locked_by}", color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.labelSmall)
                 }
            } else {
                 Button(
                     onClick = {
                         scope.launch {
                             try {
                                 val res = RetrofitClient.apiService.lockInstitution("Bearer ${UserSession.token}", item.institution_id)
                                 if (res.status == "locked") onRefresh()
                             } catch(e: Exception) {}
                         }
                     },
                     modifier = Modifier.fillMaxWidth(),
                     shape = MaterialTheme.shapes.medium
                 ) { Text("Start Evaluation") }
            }
        }
    }
}

@Composable
fun AppealsTab() {
    var appeals by remember { mutableStateOf<List<AppealResponse>>(emptyList()) }
    val scope = rememberCoroutineScope()
    val context = LocalContext.current
    
    fun refresh() {
        scope.launch {
            try { appeals = RetrofitClient.apiService.getAppeals("Bearer ${UserSession.token}") } catch(e: Exception){}
        }
    }
    
    LaunchedEffect(Unit) { refresh() }
    
    LazyColumn(contentPadding = PaddingValues(16.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        items(appeals) { appeal ->
             Card(
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface), 
                elevation = CardDefaults.cardElevation(4.dp)
            ) {
                Column(modifier = Modifier.padding(20.dp)) {
                    Row(horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
                        Text(appeal.institution_id, style = MaterialTheme.typography.titleMedium, fontWeight = androidx.compose.ui.text.font.FontWeight.Bold)
                        Text(appeal.status, color = if(appeal.status=="PENDING") MaterialTheme.colorScheme.tertiary else MaterialTheme.colorScheme.onSurfaceVariant, style = MaterialTheme.typography.labelSmall)
                    }
                    Spacer(modifier = Modifier.height(12.dp))
                    Text("Appeal Reason:", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    Text(appeal.appeal_text, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurface)
                    
                    if (appeal.status == "PENDING") {
                        Spacer(modifier = Modifier.height(16.dp))
                        Button(
                            onClick = {
                                scope.launch {
                                    try {
                                        RetrofitClient.apiService.resolveAppeal("Bearer ${UserSession.token}", appeal.id, AppealResolveRequest("REJECTED", "Dismissed via Mobile"))
                                        Toast.makeText(context, "Appeal Rejected", Toast.LENGTH_SHORT).show()
                                        refresh()
                                    } catch(e: Exception) { Toast.makeText(context, "Error", Toast.LENGTH_SHORT).show() }
                                }
                            },
                            colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.error),
                            modifier = Modifier.fillMaxWidth(),
                            shape = MaterialTheme.shapes.medium
                        ) { Text("Reject / Dismiss") }
                    }
                }
            }
        }
    }
}
