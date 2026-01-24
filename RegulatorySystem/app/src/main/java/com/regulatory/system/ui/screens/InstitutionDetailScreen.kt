package com.regulatory.system.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.ui.viewinterop.AndroidView
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.compose.foundation.background
import androidx.compose.material3.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.Warning
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import com.regulatory.system.api.RetrofitClient
import com.regulatory.system.model.InstitutionReport
import com.regulatory.system.utils.UserSession
import kotlinx.coroutines.launch

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun InstitutionDetailScreen(institutionId: String, onBack: () -> Unit) {
    var report by remember { mutableStateOf<InstitutionReport?>(null) }
    var isLoading by remember { mutableStateOf(true) }
    
    var errorMessage by remember { mutableStateOf<String?>(null) }
    
    LaunchedEffect(institutionId) {
        try {
            report = RetrofitClient.apiService.getReport("Bearer ${UserSession.token}", institutionId)
        } catch(e: Exception) {
            errorMessage = e.message
        } finally { isLoading = false }
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text(institutionId) },
                navigationIcon = {
                    IconButton(onClick = onBack) { Icon(Icons.Default.ArrowBack, contentDescription = "Back") }
                },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = MaterialTheme.colorScheme.primaryContainer)
            )
        }
    ) { padding ->
        Box(modifier = Modifier.padding(padding).fillMaxSize()) {
            if(isLoading) CircularProgressIndicator(modifier = Modifier.align(Alignment.Center))
            else if (errorMessage != null) {
                 Column(modifier = Modifier.align(Alignment.Center).padding(16.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                     Icon(Icons.Default.Warning, contentDescription = "Error", tint = Color.Red, modifier = Modifier.size(48.dp))
                     Spacer(modifier = Modifier.height(8.dp))
                     Text("Error Loading Report", style = MaterialTheme.typography.titleMedium)
                     Text(errorMessage!!, color = Color.Gray, style = MaterialTheme.typography.bodySmall)
                 }
            }
            else if (report == null) Text("No Data (Null Response)", modifier = Modifier.align(Alignment.Center))
            else {
                Column(modifier = Modifier.padding(16.dp).verticalScroll(rememberScrollState())) {
                    // Status Badge
                    Card(
                        colors = CardDefaults.cardColors(containerColor = 
                            if(report!!.decision == "APPROVED") Color(0xFFE8F5E9) 
                            else if (report!!.decision == "REJECTED") Color(0xFFFFEBEE)
                            else Color(0xFFFFF8E1)
                        ),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(modifier = Modifier.padding(24.dp).fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally) {
                            Text(report!!.decision, style = MaterialTheme.typography.headlineMedium, color = Color.Black)
                            Text("Compliance Status", style = MaterialTheme.typography.labelMedium, color = Color.Gray)
                        }
                    }
                    
                    Spacer(modifier = Modifier.height(24.dp))
                    
                    if (report!!.explanation.weaknesses.isNotEmpty()) {
                        Text("Weaknesses & Issues", style = MaterialTheme.typography.titleMedium, color = Color.Red)
                        report!!.explanation.weaknesses.forEach { 
                            Text("• $it", modifier = Modifier.padding(start = 8.dp, bottom = 4.dp)) 
                        }
                        Spacer(modifier = Modifier.height(16.dp))
                    }

                    if (report!!.explanation.required_actions.isNotEmpty()) {
                         Text("Required Actions", style = MaterialTheme.typography.titleMedium, color = Color(0xFFE65100)) // Orange
                         report!!.explanation.required_actions.forEach {
                             Text("-> $it", modifier = Modifier.padding(start = 8.dp, bottom = 4.dp))
                         }
                         Spacer(modifier = Modifier.height(16.dp))
                    }

                    if (report!!.explanation.strengths.isNotEmpty()) {
                        Text("Key Strengths", style = MaterialTheme.typography.titleMedium, color = Color(0xFF2E7D32)) // Green
                        report!!.explanation.strengths.forEach { 
                            Text("✓ $it", modifier = Modifier.padding(start = 8.dp, bottom = 4.dp)) 
                        }
                    }

                    Spacer(modifier = Modifier.height(24.dp))
                    
                    Text("Decision Logic Graph", style = MaterialTheme.typography.titleMedium, color = MaterialTheme.colorScheme.primary)
                    Spacer(modifier = Modifier.height(8.dp))
                    
                    // WebView for React Flow Graph
                    val serverIp = LocalContext.current.getString(com.regulatory.system.R.string.server_ip)
                    val encodedToken = java.net.URLEncoder.encode(UserSession.token ?: "", "UTF-8")
                    val graphUrl = "http://${serverIp}:5173/graph-view?id=${institutionId}&token=${encodedToken}"
                    
                    Box(modifier = Modifier
                        .fillMaxWidth()
                        .height(500.dp)
                        .background(Color.Black)
                        .padding(1.dp) // Border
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
}
