package com.ibnturaab.pharmacystudybuddy.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Translate
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ibnturaab.pharmacystudybuddy.ui.theme.Teal700
import com.ibnturaab.pharmacystudybuddy.ui.theme.Teal800
import com.ibnturaab.pharmacystudybuddy.ui.viewmodel.MainViewModel

@Composable
fun DocReaderScreen(viewModel: MainViewModel) {
    var documentText by remember { mutableStateOf("") }
    val isOnline by viewModel.isOnline.collectAsState()

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Text(
            text = "Clinical Document Reader & Translator",
            fontSize = 20.sp,
            fontWeight = FontWeight.Bold,
            color = Teal800
        )
        Text(
            text = "Paste clinical guidelines, case notes, or pharmaceutical literature to generate instant AI summaries or translations.",
            fontSize = 12.sp,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )

        OutlinedTextField(
            value = documentText,
            onValueChange = { documentText = it },
            label = { Text("Paste Clinical Document / Text Here") },
            placeholder = { Text("e.g. Patient case report, drug trial abstract, or study guidelines...") },
            modifier = Modifier
                .fillMaxWidth()
                .height(200.dp),
            maxLines = 10
        )

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Button(
                onClick = {
                    if (documentText.isNotBlank()) {
                        viewModel.sendMessage(
                            "Please summarize the following clinical document and extract high-yield key takeaways for pharmacy students:\n\n$documentText",
                            mode = "document"
                        )
                    }
                },
                enabled = isOnline && documentText.isNotBlank(),
                colors = ButtonDefaults.buttonColors(containerColor = Teal700),
                modifier = Modifier.weight(1f)
            ) {
                Text("Summarize with AI")
            }

            Button(
                onClick = {
                    if (documentText.isNotBlank()) {
                        viewModel.sendMessage(
                            "Please translate the following medical/pharmaceutical document into clear standard English with clinical annotations:\n\n$documentText",
                            mode = "document"
                        )
                    }
                },
                enabled = isOnline && documentText.isNotBlank(),
                colors = ButtonDefaults.buttonColors(containerColor = Teal800),
                modifier = Modifier.weight(1f)
            ) {
                Icon(Icons.Default.Translate, contentDescription = null, modifier = Modifier.size(16.dp))
                Spacer(modifier = Modifier.width(4.dp))
                Text("Translate")
            }
        }
    }
}
