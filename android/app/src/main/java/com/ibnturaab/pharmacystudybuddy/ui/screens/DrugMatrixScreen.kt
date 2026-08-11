package com.ibnturaab.pharmacystudybuddy.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ibnturaab.pharmacystudybuddy.ui.theme.Teal100
import com.ibnturaab.pharmacystudybuddy.ui.theme.Teal800
import com.ibnturaab.pharmacystudybuddy.ui.viewmodel.MainViewModel

@Composable
fun DrugMatrixScreen(viewModel: MainViewModel) {
    val comparisons = viewModel.drugComparisons

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            Text(
                text = "Drug Comparison Matrix",
                fontSize = 20.sp,
                fontWeight = FontWeight.Bold,
                color = Teal800
            )
            Text(
                text = "Clinical head-to-head therapeutic analysis & key differentiators.",
                fontSize = 12.sp,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }

        items(comparisons) { comp ->
            Card(
                elevation = CardDefaults.cardElevation(2.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Text(
                        text = comp.title,
                        fontWeight = FontWeight.Bold,
                        fontSize = 16.sp,
                        color = Teal800
                    )

                    comp.drugs.forEach { drug ->
                        Surface(
                            color = Teal100.copy(alpha = 0.5f),
                            shape = MaterialTheme.shapes.medium,
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Column(modifier = Modifier.padding(12.dp)) {
                                Text(
                                    text = drug.name,
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 15.sp,
                                    color = Teal800
                                )
                                Text(
                                    text = "Class: ${drug.drugClass}",
                                    fontWeight = FontWeight.SemiBold,
                                    fontSize = 12.sp
                                )
                                Spacer(modifier = Modifier.height(4.dp))
                                Text("Mechanism: ${drug.mechanism}", fontSize = 12.sp)
                                Text("Advantages: ${drug.advantages}", fontSize = 12.sp)
                                Text("Disadvantages: ${drug.disadvantages}", fontSize = 12.sp)
                                Text("Side Effects: ${drug.sideEffects}", fontSize = 12.sp)
                            }
                        }
                    }
                }
            }
        }
    }
}
