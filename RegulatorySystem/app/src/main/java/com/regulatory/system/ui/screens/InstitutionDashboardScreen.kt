package com.regulatory.system.ui.screens

import android.widget.Toast
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.ui.viewinterop.AndroidView
import android.webkit.WebView
import android.webkit.WebViewClient

import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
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
import com.regulatory.system.model.InstitutionReport
import com.regulatory.system.model.CreateAppealRequest
import com.regulatory.system.model.ChatRequest
import com.regulatory.system.model.ChatMessage
import com.regulatory.system.utils.UserSession
import kotlinx.coroutines.launch

import androidx.compose.foundation.text.selection.SelectionContainer

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun InstitutionDashboardScreen(onLogout: () -> Unit) {
    var selectedTab by remember { mutableStateOf(0) }
    
    Scaffold(
        topBar = {
            TopAppBar(
                title = { 
                    Column {
                        Text(
                            if(selectedTab == 0) "My Assessment" else "Regulator Bot",
                            style = MaterialTheme.typography.titleLarge,
                            fontWeight = androidx.compose.ui.text.font.FontWeight.Bold
                        )
                        Text(UserSession.institutionId ?: "", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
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
                    icon = { Icon(Icons.Default.Info, null) },
                    label = { Text("Report") },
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
                    icon = { Icon(Icons.Default.Email, null) },
                    label = { Text("Chatbot") },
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
             if (selectedTab == 0) MyReportTab() else ChatTab()
        }
    }
}

@Composable
fun MyReportTab() {
    var report by remember { mutableStateOf<InstitutionReport?>(null) }
    var isLoading by remember { mutableStateOf(true) }
    var error by remember { mutableStateOf("") }
    var showAppealDialog by remember { mutableStateOf(false) }
    
    val instId = UserSession.institutionId ?: return Text("Error: No Institution ID")
    
    LaunchedEffect(Unit) {
        try {
            report = RetrofitClient.apiService.getReport("Bearer ${UserSession.token}", instId)
        } catch(e: Exception) { error = e.message ?: "Failed" } 
        finally { isLoading = false }
    }
    
    if (showAppealDialog) {
        AppealDialog(onDismiss = { showAppealDialog = false })
    }

    Box(modifier = Modifier.fillMaxSize()) {
        if(isLoading) CircularProgressIndicator(modifier = Modifier.align(Alignment.Center))
        else if(error.isNotEmpty()) Text("Error: $error", modifier = Modifier.align(Alignment.Center), color = MaterialTheme.colorScheme.error)
        else if (report != null) {
            Column(modifier = Modifier.padding(16.dp).verticalScroll(rememberScrollState())) {
                // Status Badge
                val badgeColor = when(report!!.decision) {
                    "APPROVED" -> MaterialTheme.colorScheme.secondary // Emerald
                    "REJECTED" -> MaterialTheme.colorScheme.error
                    else -> MaterialTheme.colorScheme.tertiary // Gold
                }
                
                Card(
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                    modifier = Modifier.fillMaxWidth(),
                    border = androidx.compose.foundation.BorderStroke(2.dp, badgeColor)
                ) {
                    Column(modifier = Modifier.padding(24.dp).fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally) {
                        Icon(
                            if(report!!.decision == "APPROVED") Icons.Default.CheckCircle else Icons.Default.Warning, 
                            contentDescription = null, 
                            tint = badgeColor,
                            modifier = Modifier.size(48.dp)
                        )
                        Spacer(modifier = Modifier.height(16.dp))
                        Text(report!!.decision, style = MaterialTheme.typography.headlineMedium, color = MaterialTheme.colorScheme.onSurface, fontWeight = androidx.compose.ui.text.font.FontWeight.Bold)
                        Text("Compliance Status", style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
                
                if (report!!.decision != "APPROVED") {
                    Spacer(modifier = Modifier.height(16.dp))
                    Button(
                        onClick = { showAppealDialog = true },
                        colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.tertiary),
                        modifier = Modifier.fillMaxWidth(),
                        shape = MaterialTheme.shapes.medium
                    ) {
                        Icon(Icons.Default.Warning, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(modifier = Modifier.width(8.dp))
                        Text("Request Re-verification (Appeal)")
                    }
                }

                Spacer(modifier = Modifier.height(24.dp))
                
                // Explanations
                if (report!!.explanation.weaknesses.isNotEmpty()) {
                    Text("Weaknesses & Issues", style = MaterialTheme.typography.titleMedium, color = MaterialTheme.colorScheme.error, fontWeight = androidx.compose.ui.text.font.FontWeight.Bold)
                    report!!.explanation.weaknesses.forEach { Text("• $it", modifier = Modifier.padding(start=8.dp, top=4.dp), color = MaterialTheme.colorScheme.onSurface) }
                    Spacer(modifier = Modifier.height(16.dp))
                }
                if (report!!.explanation.required_actions.isNotEmpty()) {
                    Text("Required Actions", style = MaterialTheme.typography.titleMedium, color = MaterialTheme.colorScheme.primary, fontWeight = androidx.compose.ui.text.font.FontWeight.Bold)
                    report!!.explanation.required_actions.forEach { Text("-> $it", modifier = Modifier.padding(start=8.dp, top=4.dp), color = MaterialTheme.colorScheme.onSurface) }
                }

                Spacer(modifier = Modifier.height(24.dp))
                
                Text("Decision Logic Graph", style = MaterialTheme.typography.titleMedium, color = MaterialTheme.colorScheme.primary, fontWeight = androidx.compose.ui.text.font.FontWeight.Bold)
                Spacer(modifier = Modifier.height(8.dp))
                
                // WebView for React Flow Graph
                val serverIp = LocalContext.current.getString(com.regulatory.system.R.string.server_ip)
                val encodedToken = java.net.URLEncoder.encode(UserSession.token ?: "", "UTF-8")
                val graphUrl = "http://${serverIp}:5173/graph-view?id=${instId}&token=${encodedToken}"
                
                Box(modifier = Modifier
                    .fillMaxWidth()
                    .height(500.dp)
                    .background(MaterialTheme.colorScheme.outline)
                    .padding(1.dp) // Border effect
                ) {
                    AndroidView(
                        factory = { context ->
                            WebView(context).apply {
                                settings.javaScriptEnabled = true
                                settings.domStorageEnabled = true
                                webViewClient = WebViewClient() 
                                loadUrl(graphUrl)
                            }
                        },
                        update = { webView ->
                            webView.loadUrl(graphUrl)
                        },
                        modifier = Modifier.fillMaxSize()
                    )
                }
                Spacer(modifier = Modifier.height(48.dp))
            }
        }
    }
}

@Composable
fun AppealDialog(onDismiss: () -> Unit) {
    var text by remember { mutableStateOf("") }
    val scope = rememberCoroutineScope()
    val context = LocalContext.current

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("Submit Appeal") },
        text = {
            Column {
                Text("Explain why you believe this assessment is incorrect or what changes you have made.")
                Spacer(modifier = Modifier.height(8.dp))
                OutlinedTextField(value = text, onValueChange = { text = it }, modifier = Modifier.fillMaxWidth(), minLines = 3)
            }
        },
        confirmButton = {
            Button(onClick = {
                scope.launch {
                    try {
                        RetrofitClient.apiService.createAppeal("Bearer ${UserSession.token}", CreateAppealRequest(text))
                        Toast.makeText(context, "Appeal Submitted", Toast.LENGTH_SHORT).show()
                        onDismiss()
                    } catch(e: Exception) { Toast.makeText(context, "Failed to Submit", Toast.LENGTH_SHORT).show() }
                }
            }) { Text("Submit") }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) { Text("Cancel") }
        }
    )
}

@Composable
fun ChatTab() {
    // Collect from Repository
    val messages by com.regulatory.system.data.ChatRepository.messages.collectAsState()
    val isGenerating by com.regulatory.system.data.ChatRepository.isGenerating.collectAsState()
    
    var inputText by remember { mutableStateOf("") }
    val listState = androidx.compose.foundation.lazy.rememberLazyListState()
    
    // Auto-scroll
    LaunchedEffect(messages.size) {
        if(messages.isNotEmpty()) listState.animateScrollToItem(messages.size - 1)
    }
    
    Column(modifier = Modifier.fillMaxSize().padding(16.dp)) {
        LazyColumn(
            state = listState,
            modifier = Modifier.weight(1f).fillMaxWidth(),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            items(messages) { msg ->
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = if(msg.isUser) Arrangement.End else Arrangement.Start) {
                    Card(
                        colors = CardDefaults.cardColors(containerColor = if(msg.isUser) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.surfaceVariant),
                        modifier = Modifier.widthIn(max = 300.dp),
                        shape = MaterialTheme.shapes.medium
                    ) {
                        SelectionContainer {
                            Text(
                                text = msg.text, 
                                modifier = Modifier.padding(12.dp), 
                                color = if(msg.isUser) MaterialTheme.colorScheme.onPrimary else MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                }
            }
            if (isGenerating && messages.lastOrNull()?.isUser == true) { // Just in case bot msg hasn't appeared yet
                 item { LinearProgressIndicator(modifier = Modifier.fillMaxWidth()) }
            }
        }
        
        Spacer(modifier = Modifier.height(8.dp))
        
        Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
            OutlinedTextField(
                value = inputText, 
                onValueChange = { inputText = it },
                modifier = Modifier.weight(1f),
                placeholder = { Text(if(isGenerating) "AI is thinking..." else "Ask about regulations...") },
                shape = MaterialTheme.shapes.large,
                enabled = !isGenerating,
                colors = OutlinedTextFieldDefaults.colors(
                    focusedBorderColor = MaterialTheme.colorScheme.primary,
                    unfocusedBorderColor = MaterialTheme.colorScheme.outline
                )
            )
            Spacer(modifier = Modifier.width(8.dp))
            Button(
                onClick = {
                    if(inputText.isNotBlank()) {
                        com.regulatory.system.data.ChatRepository.sendMessage(inputText)
                         inputText = ""
                    }
                },
                contentPadding = PaddingValues(0.dp),
                modifier = Modifier.size(50.dp),
                enabled = !isGenerating && inputText.isNotBlank(),
                shape = MaterialTheme.shapes.large
            ) { 
                if (isGenerating) {
                    CircularProgressIndicator(modifier = Modifier.size(24.dp), color = MaterialTheme.colorScheme.onSurface)
                } else {
                    Icon(Icons.Default.Send, contentDescription = "Send") 
                }
            }
        }
    }
}
