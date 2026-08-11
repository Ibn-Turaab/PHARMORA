package com.ibnturaab.pharmacystudybuddy.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ibnturaab.pharmacystudybuddy.ui.theme.Teal100
import com.ibnturaab.pharmacystudybuddy.ui.theme.Teal700
import com.ibnturaab.pharmacystudybuddy.ui.theme.Teal800
import com.ibnturaab.pharmacystudybuddy.ui.viewmodel.MainViewModel

@Composable
fun CalculatorScreen(viewModel: MainViewModel) {
    var selectedCalc by remember { mutableStateOf(0) }
    val calcNames = listOf("Creatinine Clearance (CrCl)", "Body Surface Area (BSA)")

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Text(
            text = "Clinical Calculators",
            fontSize = 20.sp,
            fontWeight = FontWeight.Bold,
            color = Teal800
        )

        SingleChoiceSegmentedButtonRow(modifier = Modifier.fillMaxWidth()) {
            calcNames.forEachIndexed { index, name ->
                SegmentedButton(
                    selected = selectedCalc == index,
                    onClick = { selectedCalc = index },
                    shape = SegmentedButtonDefaults.itemShape(index = index, count = calcNames.size)
                ) {
                    Text(if (index == 0) "CrCl (Cockcroft)" else "BSA (Mosteller)", fontSize = 12.sp)
                }
            }
        }

        if (selectedCalc == 0) {
            CockcroftGaultCalc(viewModel)
        } else {
            BsaCalc(viewModel)
        }
    }
}

@Composable
fun CockcroftGaultCalc(viewModel: MainViewModel) {
    var age by remember { mutableStateOf("65") }
    var weight by remember { mutableStateOf("70") }
    var scr by remember { mutableStateOf("1.2") }
    var isFemale by remember { mutableStateOf(false) }

    val result by viewModel.calculationResult.collectAsState()

    Card(
        elevation = CardDefaults.cardElevation(2.dp),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Text("Cockcroft-Gault Equation", fontWeight = FontWeight.Bold, fontSize = 16.sp, color = Teal800)

            OutlinedTextField(
                value = age,
                onValueChange = { age = it },
                label = { Text("Age (years)") },
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                modifier = Modifier.fillMaxWidth()
            )

            OutlinedTextField(
                value = weight,
                onValueChange = { weight = it },
                label = { Text("Actual Weight (kg)") },
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                modifier = Modifier.fillMaxWidth()
            )

            OutlinedTextField(
                value = scr,
                onValueChange = { scr = it },
                label = { Text("Serum Creatinine (mg/dL)") },
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                modifier = Modifier.fillMaxWidth()
            )

            Row(verticalAlignment = Alignment.CenterVertically) {
                Checkbox(checked = isFemale, onCheckedChange = { isFemale = it })
                Text("Female patient (apply 0.85 factor)", fontSize = 14.sp)
            }

            Button(
                onClick = { viewModel.calculateCockcroftGault(age, weight, scr, isFemale) },
                colors = ButtonDefaults.buttonColors(containerColor = Teal700),
                modifier = Modifier.fillMaxWidth()
            ) {
                Text("Calculate CrCl")
            }

            result?.let { res ->
                Spacer(modifier = Modifier.height(8.dp))
                Surface(
                    color = Teal100,
                    shape = RoundedCornerShape(8.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(12.dp)) {
                        Text(res.title, fontWeight = FontWeight.Bold, fontSize = 13.sp, color = Teal800)
                        Text("${res.primaryValue} ${res.unit}", fontWeight = FontWeight.ExtraBold, fontSize = 24.sp, color = Teal800)
                        Text(res.interpretation, fontSize = 12.sp, fontWeight = FontWeight.Medium)
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(res.clinicalGuidance, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
            }
        }
    }
}

@Composable
fun BsaCalc(viewModel: MainViewModel) {
    var height by remember { mutableStateOf("170") }
    var weight by remember { mutableStateOf("70") }

    val result by viewModel.calculationResult.collectAsState()

    Card(
        elevation = CardDefaults.cardElevation(2.dp),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Text("Body Surface Area (Mosteller)", fontWeight = FontWeight.Bold, fontSize = 16.sp, color = Teal800)

            OutlinedTextField(
                value = height,
                onValueChange = { height = it },
                label = { Text("Height (cm)") },
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                modifier = Modifier.fillMaxWidth()
            )

            OutlinedTextField(
                value = weight,
                onValueChange = { weight = it },
                label = { Text("Weight (kg)") },
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                modifier = Modifier.fillMaxWidth()
            )

            Button(
                onClick = { viewModel.calculateBSA(height, weight) },
                colors = ButtonDefaults.buttonColors(containerColor = Teal700),
                modifier = Modifier.fillMaxWidth()
            ) {
                Text("Calculate BSA")
            }

            result?.let { res ->
                Spacer(modifier = Modifier.height(8.dp))
                Surface(
                    color = Teal100,
                    shape = RoundedCornerShape(8.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(12.dp)) {
                        Text(res.title, fontWeight = FontWeight.Bold, fontSize = 13.sp, color = Teal800)
                        Text("${res.primaryValue} ${res.unit}", fontWeight = FontWeight.ExtraBold, fontSize = 24.sp, color = Teal800)
                        Text(res.interpretation, fontSize = 12.sp)
                    }
                }
            }
        }
    }
}
