package com.ibnturaab.pharmacystudybuddy

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.viewModels
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.ibnturaab.pharmacystudybuddy.ui.components.*
import com.ibnturaab.pharmacystudybuddy.ui.screens.*
import com.ibnturaab.pharmacystudybuddy.ui.theme.PharmacyStudyBuddyTheme
import com.ibnturaab.pharmacystudybuddy.ui.viewmodel.MainViewModel

class MainActivity : ComponentActivity() {

    private val viewModel: MainViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        // Install Android 12+ Splash Screen
        installSplashScreen()

        super.onCreate(savedInstanceState)

        setContent {
            PharmacyStudyBuddyTheme {
                val navController = rememberNavController()
                val isOnline by viewModel.isOnline.collectAsState()
                val navBackStackEntry by navController.currentBackStackEntryAsState()
                val currentRoute = navBackStackEntry?.destination?.route ?: Screen.CHAT.route

                // Window size / orientation responsiveness
                val configuration = androidx.compose.ui.platform.LocalConfiguration.current
                val isExpandedScreen = configuration.screenWidthDp >= 600

                Scaffold(
                    topBar = {
                        AppTopBar(isOnline = isOnline)
                    },
                    bottomBar = {
                        if (!isExpandedScreen) {
                            BottomNavBar(
                                currentRoute = currentRoute,
                                onNavigate = { screen ->
                                    navController.navigate(screen.route) {
                                        popUpTo(Screen.CHAT.route) { saveState = true }
                                        launchSingleTop = true
                                        restoreState = true
                                    }
                                }
                            )
                        }
                    }
                ) { innerPadding ->
                    Row(
                        modifier = Modifier
                            .fillMaxSize()
                            .padding(innerPadding)
                    ) {
                        if (isExpandedScreen) {
                            SideNavRail(
                                currentRoute = currentRoute,
                                onNavigate = { screen ->
                                    navController.navigate(screen.route) {
                                        popUpTo(Screen.CHAT.route) { saveState = true }
                                        launchSingleTop = true
                                        restoreState = true
                                    }
                                }
                            )
                        }

                        Column(modifier = Modifier.weight(1f)) {
                            if (!isOnline) {
                                OfflineBanner()
                            }

                            NavHost(
                                navController = navController,
                                startDestination = Screen.CHAT.route,
                                modifier = Modifier.fillMaxSize()
                            ) {
                                composable(Screen.CHAT.route) {
                                    ChatScreen(viewModel = viewModel)
                                }
                                composable(Screen.REVISION.route) {
                                    RevisionHubScreen(viewModel = viewModel)
                                }
                                composable(Screen.CALCULATOR.route) {
                                    CalculatorScreen(viewModel = viewModel)
                                }
                                composable(Screen.COMPARISON.route) {
                                    DrugMatrixScreen(viewModel = viewModel)
                                }
                                composable(Screen.READER.route) {
                                    DocReaderScreen(viewModel = viewModel)
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
