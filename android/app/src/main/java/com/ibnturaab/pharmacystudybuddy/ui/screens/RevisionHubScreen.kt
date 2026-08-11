package com.ibnturaab.pharmacystudybuddy.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Book
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Help
import androidx.compose.material.icons.filled.MedicalServices
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ibnturaab.pharmacystudybuddy.data.models.MCQQuestion
import com.ibnturaab.pharmacystudybuddy.data.models.RevisionNote
import com.ibnturaab.pharmacystudybuddy.ui.theme.Emerald500
import com.ibnturaab.pharmacystudybuddy.ui.theme.Teal100
import com.ibnturaab.pharmacystudybuddy.ui.theme.Teal700
import com.ibnturaab.pharmacystudybuddy.ui.theme.Teal800
import com.ibnturaab.pharmacystudybuddy.ui.viewmodel.MainViewModel

@Composable
fun RevisionHubScreen(viewModel: MainViewModel) {
    var selectedTab by remember { mutableStateOf(0) }
    val tabs = listOf("Notes", "MCQ Quiz", "OSCE Stations", "Drug Charts")

    Column(modifier = Modifier.fillMaxSize()) {
        ScrollableTabRow(
            selectedTabIndex = selectedTab,
            containerColor = MaterialTheme.colorScheme.surface,
            contentColor = Teal700
        ) {
            tabs.forEachIndexed { index, title ->
                Tab(
                    selected = selectedTab == index,
                    onClick = { selectedTab = index },
                    text = { Text(title, fontWeight = FontWeight.SemiBold) }
                )
            }
        }

        when (selectedTab) {
            0 -> RevisionNotesList(viewModel.revisionNotes)
            1 -> MCQQuizList(viewModel.mcqQuestions)
            2 -> OSCEStationsList(viewModel.osceStations)
            3 -> DrugChartsList(viewModel.drugClassifications)
        }
    }
}

@Composable
fun RevisionNotesList(notes: List<RevisionNote>) {
    var expandedNoteId by remember { mutableStateOf<String?>(notes.firstOrNull()?.id) }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        items(notes) { note ->
            val isExpanded = expandedNoteId == note.id
            Card(
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .clickable { expandedNoteId = if (isExpanded) null else note.id }
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = "${note.courseCode}: ${note.courseTitle}",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        color = Teal700
                    )
                    Text(
                        text = note.topic,
                        fontSize = 16.sp,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.onSurface
                    )
                    Text(
                        text = "Lecturer: ${note.lecturer}",
                        fontSize = 12.sp,
                        color = Color.Gray
                    )

                    if (isExpanded) {
                        Spacer(modifier = Modifier.height(12.dp))
                        Divider()
                        Spacer(modifier = Modifier.height(12.dp))
                        Text(
                            text = note.content,
                            fontSize = 14.sp,
                            lineHeight = 20.sp
                        )

                        Spacer(modifier = Modifier.height(12.dp))
                        Text(
                            text = "High-Yield Clinical Pearls:",
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Bold,
                            color = Teal800
                        )
                        note.highYieldPoints.forEach { pearl ->
                            Text(
                                text = "• $pearl",
                                fontSize = 12.sp,
                                modifier = Modifier.padding(start = 8.dp, top = 2.dp)
                            )
                        }

                        if (note.mnemonic != null) {
                            Spacer(modifier = Modifier.height(8.dp))
                            Surface(
                                color = Teal100,
                                shape = RoundedCornerShape(8.dp),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Text(
                                    text = "💡 Mnemonic: ${note.mnemonic}",
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.SemiBold,
                                    color = Teal800,
                                    modifier = Modifier.padding(8.dp)
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun MCQQuizList(questions: List<MCQQuestion>) {
    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        items(questions) { q ->
            var selectedOption by remember { mutableStateOf<Int?>(null) }
            Card(
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = q.questionText,
                        fontSize = 15.sp,
                        fontWeight = FontWeight.Bold
                    )
                    Spacer(modifier = Modifier.height(12.dp))

                    q.options.forEachIndexed { index, option ->
                        val isSelected = selectedOption == index
                        val isCorrect = index == q.correctIndex
                        val btnColor = when {
                            selectedOption == null -> MaterialTheme.colorScheme.surfaceVariant
                            isSelected && isCorrect -> Emerald500
                            isSelected && !isCorrect -> MaterialTheme.colorScheme.error
                            isCorrect -> Emerald500.copy(alpha = 0.5f)
                            else -> MaterialTheme.colorScheme.surfaceVariant
                        }

                        Surface(
                            color = btnColor,
                            shape = RoundedCornerShape(8.dp),
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 4.dp)
                                .clickable { selectedOption = index }
                        ) {
                            Text(
                                text = "${('A' + index)}. $option",
                                fontSize = 13.sp,
                                modifier = Modifier.padding(12.dp),
                                color = if (selectedOption != null && (isSelected || isCorrect)) Color.White else MaterialTheme.colorScheme.onSurface
                            )
                        }
                    }

                    if (selectedOption != null) {
                        Spacer(modifier = Modifier.height(8.dp))
                        Text(
                            text = "Explanation: ${q.explanation}",
                            fontSize = 12.sp,
                            color = Teal800,
                            modifier = Modifier.padding(top = 4.dp)
                        )
                    }
                }
            }
        }
    }
}

@Composable
fun OSCEStationsList(stations: List<com.ibnturaab.pharmacystudybuddy.data.models.OSCEStation>) {
    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        items(stations) { st ->
            Card(elevation = CardDefaults.cardElevation(2.dp)) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(st.title, fontWeight = FontWeight.Bold, fontSize = 16.sp, color = Teal800)
                    Spacer(modifier = Modifier.height(4.dp))
                    Text("Scenario: ${st.scenario}", fontSize = 13.sp)
                    Spacer(modifier = Modifier.height(8.dp))
                    Text("Viva Sample Response:", fontWeight = FontWeight.Bold, fontSize = 12.sp)
                    Text(st.sampleViva, fontSize = 12.sp, color = Color.DarkGray)
                }
            }
        }
    }
}

@Composable
fun DrugChartsList(charts: List<com.ibnturaab.pharmacystudybuddy.data.models.DrugClassification>) {
    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        items(charts) { chart ->
            Card(elevation = CardDefaults.cardElevation(2.dp)) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text("${chart.className} - ${chart.subclass}", fontWeight = FontWeight.Bold, fontSize = 16.sp, color = Teal800)
                    Spacer(modifier = Modifier.height(4.dp))
                    Text("Drugs: ${chart.drugs.joinToString(", ")}", fontWeight = FontWeight.SemiBold, fontSize = 13.sp)
                    Spacer(modifier = Modifier.height(4.dp))
                    Text("Mechanism: ${chart.mechanism}", fontSize = 12.sp)
                    Spacer(modifier = Modifier.height(4.dp))
                    Text("Monitoring: ${chart.monitoring}", fontSize = 12.sp, color = Color.DarkGray)
                }
            }
        }
    }
}
