package com.regulatory.system.ui.navigation

import androidx.compose.runtime.Composable
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import com.regulatory.system.ui.screens.LoginScreen
import com.regulatory.system.ui.screens.AdminDashboardScreen
import com.regulatory.system.ui.screens.AuthorityDashboardScreen
import com.regulatory.system.ui.screens.InstitutionDetailScreen
import com.regulatory.system.ui.screens.InstitutionDashboardScreen

@Composable
fun AppNavigation() {
    val navController = rememberNavController()

    NavHost(navController = navController, startDestination = "login") {
        composable("login") {
            LoginScreen(
                onLoginSuccess = { role ->
                    // For now, simple logic. Later can check role.
                    if (role == "ADMIN") {
                        navController.navigate("admin_dashboard") {
                            popUpTo("login") { inclusive = true }
                        }
                    } else if (role == "AUTHORITY") {
                        navController.navigate("authority_dashboard") {
                             popUpTo("login") { inclusive = true }
                        }
                    } else {
                        // Institution User
                        navController.navigate("institution_dashboard") {
                             popUpTo("login") { inclusive = true }
                        }
                    }
                }
            )
        }
        composable("admin_dashboard") {
            AdminDashboardScreen(
                onLogout = {
                    com.regulatory.system.utils.UserSession.token = null
                    com.regulatory.system.utils.UserSession.role = null
                    navController.navigate("login") {
                        popUpTo("login") { inclusive = true }
                    }
                }
            )
        }
        composable("institution_dashboard") {
            InstitutionDashboardScreen(
                onLogout = {
                    com.regulatory.system.utils.UserSession.token = null
                    com.regulatory.system.utils.UserSession.role = null
                    navController.navigate("login") {
                        popUpTo("login") { inclusive = true }
                    }
                }
            )
        }
        composable("authority_dashboard") {
            AuthorityDashboardScreen(
                onNavigateToDetail = { id -> navController.navigate("detail/$id") },
                onLogout = {
                    com.regulatory.system.utils.UserSession.token = null
                    com.regulatory.system.utils.UserSession.role = null
                    navController.navigate("login") {
                        popUpTo("login") { inclusive = true }
                    }
                }
            )
        }
        composable("detail/{instId}") { backStackEntry ->
            val instId = backStackEntry.arguments?.getString("instId") ?: ""
            InstitutionDetailScreen(institutionId = instId, onBack = { navController.popBackStack() })
        }
    }
}
