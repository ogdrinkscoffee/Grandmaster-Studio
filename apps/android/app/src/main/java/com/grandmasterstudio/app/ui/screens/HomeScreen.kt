package com.grandmasterstudio.app.ui.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.grandmasterstudio.app.StudioTab
import com.grandmasterstudio.app.StudioUiState
import com.grandmasterstudio.app.ui.components.Extruded3DButton
import com.grandmasterstudio.app.ui.components.Tilt3DSurface
import com.grandmasterstudio.app.ui.theme.CyanAccent
import com.grandmasterstudio.app.ui.theme.PulseOrange
import com.grandmasterstudio.app.ui.theme.VoltDeep
import com.grandmasterstudio.app.ui.theme.VoltPrimary

@Composable
fun HomeScreen(
    state: StudioUiState,
    onNavigate: (StudioTab) -> Unit,
    onOpenSettings: () -> Unit,
    modifier: Modifier = Modifier
) {
    val activeCoach = state.botProfiles.firstOrNull { it.id == state.activeCoachId }
        ?: state.botProfiles.firstOrNull { it.id.startsWith("coach_") }

    Column(
        modifier = modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(20.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Tilt3DSurface(modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(20.dp)) {
                Text(
                    text = "GRANDMASTER STUDIO · CARBON VOLT",
                    style = MaterialTheme.typography.labelMedium,
                    color = VoltPrimary,
                    letterSpacing = 1.4.sp,
                    fontWeight = FontWeight.Bold
                )
                Spacer(modifier = Modifier.height(6.dp))
                Text(
                    text = "Rust-Powered Tri-Platform Chess",
                    style = MaterialTheme.typography.headlineSmall,
                    fontWeight = FontWeight.ExtraBold,
                    color = MaterialTheme.colorScheme.onSurface
                )
                Spacer(modifier = Modifier.height(6.dp))
                Text(
                    text = "Native Rust ARM64 alpha-beta core · ${state.totalPuzzlesCount} verified puzzles · ${state.botProfiles.size} AI rivals & 5 specialized coaches.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                Spacer(modifier = Modifier.height(16.dp))
                Extruded3DButton(
                    onClick = { onNavigate(StudioTab.Play) },
                    faceColor = VoltPrimary,
                    bevelColor = VoltDeep
                ) {
                    Text(
                        text = "Play Now (${state.selectedBot?.name ?: "Engine"})",
                        color = MaterialTheme.colorScheme.onPrimary,
                        fontWeight = FontWeight.Bold
                    )
                }
            }
        }

        // Active Coach Spotlight (from the 5 balanced coaches)
        activeCoach?.let { coach ->
            Tilt3DSurface(modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(18.dp)) {
                    Text(
                        text = "ACTIVE COACH SPOTLIGHT",
                        style = MaterialTheme.typography.labelSmall,
                        color = PulseOrange,
                        fontWeight = FontWeight.Bold
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = coach.name,
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = coach.tagline,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    Spacer(modifier = Modifier.height(12.dp))
                    Extruded3DButton(
                        onClick = { onNavigate(StudioTab.Learn) },
                        faceColor = MaterialTheme.colorScheme.surfaceVariant,
                        bevelColor = MaterialTheme.colorScheme.outline
                    ) {
                        Text(
                            text = "Switch Between 5 Coaches",
                            color = MaterialTheme.colorScheme.onSurface,
                            fontWeight = FontWeight.SemiBold
                        )
                    }
                }
            }
        }

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Tilt3DSurface(modifier = Modifier.weight(1f)) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        "Puzzles & Vision",
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        style = MaterialTheme.typography.labelSmall
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        "${state.userPuzzleRating}",
                        color = VoltPrimary,
                        fontSize = 24.sp,
                        fontWeight = FontWeight.Black
                    )
                    Spacer(modifier = Modifier.height(10.dp))
                    Extruded3DButton(
                        onClick = { onNavigate(StudioTab.Puzzles) },
                        faceColor = MaterialTheme.colorScheme.surfaceVariant,
                        bevelColor = MaterialTheme.colorScheme.outline
                    ) {
                        Text("Solve", color = MaterialTheme.colorScheme.onSurface, fontWeight = FontWeight.SemiBold)
                    }
                }
            }

            Tilt3DSurface(modifier = Modifier.weight(1f)) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        "360 Scouting",
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        style = MaterialTheme.typography.labelSmall
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        "6 Pillars",
                        color = CyanAccent,
                        fontSize = 24.sp,
                        fontWeight = FontWeight.Black
                    )
                    Spacer(modifier = Modifier.height(10.dp))
                    Extruded3DButton(
                        onClick = { onNavigate(StudioTab.Analyze) },
                        faceColor = MaterialTheme.colorScheme.surfaceVariant,
                        bevelColor = MaterialTheme.colorScheme.outline
                    ) {
                        Text("Inspect", color = MaterialTheme.colorScheme.onSurface, fontWeight = FontWeight.SemiBold)
                    }
                }
            }
        }

        state.activePuzzle?.let { daily ->
            Tilt3DSurface(modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = "FEATURED TACTIC · ${daily.rating} ELO",
                        style = MaterialTheme.typography.labelSmall,
                        color = CyanAccent,
                        fontWeight = FontWeight.Bold
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(daily.theme, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        daily.explanation,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
        }

        Extruded3DButton(
            onClick = onOpenSettings,
            faceColor = MaterialTheme.colorScheme.surfaceVariant,
            bevelColor = MaterialTheme.colorScheme.outline
        ) {
            Text(
                text = "Board, Pieces & Carbon Volt Settings",
                color = MaterialTheme.colorScheme.onSurface,
                fontWeight = FontWeight.Medium
            )
        }
    }
}
