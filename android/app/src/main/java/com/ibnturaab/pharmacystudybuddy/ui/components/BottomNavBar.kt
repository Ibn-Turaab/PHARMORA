package com.ibnturaab.pharmacystudybuddy.ui.components

import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.vector.ImageVector
import com.ibnturaab.pharmacystudybuddy.ui.theme.Teal700

enum class Screen(val route: String, val label: String, val icon: ImageVector) {
    CHAT("chat", "Study Chat", Icons.Default.Chat),
    REVISION("revision", "Revision Hub", Icons.Default.MenuBook),
    CALCULATOR("calculator", "Calculators", Icons.Default.Calculate),
    COMPARISON("comparison", "Drug Matrix", Icons.Default.CompareArrows),
    READER("reader", "Doc Reader", Icons.Default.Article)
}

@Composable
fun BottomNavBar(
    currentRoute: String,
    onNavigate: (Screen) -> Unit
) {
    NavigationBar(
        containerColor = MaterialTheme.colorScheme.surface,
        contentColor = Teal700
    ) {
        Screen.values().forEach { screen ->
            val selected = currentRoute == screen.route
            NavigationBarItem(
                selected = selected,
                onClick = { onNavigate(screen) },
                icon = { Icon(screen.icon, contentDescription = screen.label) },
                label = { Text(screen.label) },
                colors = NavigationBarItemDefaults.colors(
                    selectedIconColor = Teal700,
                    selectedTextColor = Teal700,
                    indicatorColor = MaterialTheme.colorScheme.primaryContainer
                )
            )
        }
    }
}
