package com.grandmasterstudio.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.grandmasterstudio.app.AnalyzeSubTab
import com.grandmasterstudio.app.StudioTab
import com.grandmasterstudio.app.StudioUiState
import com.grandmasterstudio.app.ui.components.Extruded3DButton
import com.grandmasterstudio.app.ui.components.Tilt3DSurface
import com.grandmasterstudio.app.ui.theme.CyanAccent
import com.grandmasterstudio.app.ui.theme.PulseOrange
import com.grandmasterstudio.app.ui.theme.VoltDeep
import com.grandmasterstudio.app.ui.theme.VoltPrimary

private data class PillarMetric(val name: String, val score: Int, val note: String)

@Composable
fun AnalyzeScreen(
    state: StudioUiState,
    onSelectSubTab: (AnalyzeSubTab) -> Unit,
    onNavigate: (StudioTab) -> Unit,
    modifier: Modifier = Modifier
) {
    val puzzleFactor = ((state.userPuzzleRating - 900) / 8).coerceIn(35, 96)
    val pillars = listOf(
        PillarMetric("Tactics", puzzleFactor, "Based on ${state.userPuzzleRating} Puzzle Elo"),
        PillarMetric("Opening", 74, "Solid center control on moves 1–10"),
        PillarMetric("Advantage", 71, "Conversion efficiency when ahead +1.5"),
        PillarMetric("Resourcefulness", 68, "Defense & counterplay under pressure"),
        PillarMetric("Endgame", 72, "King activity & rook endgame technique"),
        PillarMetric("Time / Blunder", 79, "Live move consistency across turns")
    )

    Column(
        modifier = modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        Text(
            text = "Analyze Hub",
            style = MaterialTheme.typography.headlineSmall,
            fontWeight = FontWeight.ExtraBold
        )

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            listOf(
                AnalyzeSubTab.Scouting to "360 Scouting",
                AnalyzeSubTab.Explorer to "Explorer",
                AnalyzeSubTab.Review to "Board Eval"
            ).forEach { (tab, label) ->
                val active = state.analyzeSubTab == tab
                Surface(
                    modifier = Modifier
                        .weight(1f)
                        .clip(RoundedCornerShape(10.dp))
                        .clickable { onSelectSubTab(tab) },
                    shape = RoundedCornerShape(10.dp),
                    color = if (active) VoltPrimary else MaterialTheme.colorScheme.surfaceVariant,
                    border = BorderStroke(
                        1.dp,
                        if (active) VoltPrimary else MaterialTheme.colorScheme.outline
                    )
                ) {
                    Text(
                        text = label,
                        modifier = Modifier.padding(vertical = 10.dp),
                        textAlign = TextAlign.Center,
                        fontWeight = FontWeight.Bold,
                        maxLines = 1,
                        color = if (active) MaterialTheme.colorScheme.onPrimary else MaterialTheme.colorScheme.onSurface
                    )
                }
            }
        }

        when (state.analyzeSubTab) {
            AnalyzeSubTab.Scouting -> {
                Tilt3DSurface(modifier = Modifier.fillMaxWidth()) {
                    Column(
                        modifier = Modifier.padding(18.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Text(
                            text = "AIMCHESS 360 PERFORMANCE REPORT",
                            style = MaterialTheme.typography.labelSmall,
                            color = VoltPrimary,
                            fontWeight = FontWeight.Bold
                        )
                        pillars.forEach { pillar ->
                            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween
                                ) {
                                    Text(pillar.name, fontWeight = FontWeight.SemiBold)
                                    Text(
                                        "${pillar.score}%",
                                        color = VoltPrimary,
                                        fontWeight = FontWeight.Bold
                                    )
                                }
                                Box(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .height(6.dp)
                                        .clip(RoundedCornerShape(3.dp))
                                        .background(MaterialTheme.colorScheme.surfaceVariant)
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .fillMaxHeight()
                                            .fillMaxWidth(pillar.score / 100f)
                                            .background(VoltPrimary)
                                    )
                                }
                                Text(
                                    text = pillar.note,
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }
                    }
                }
            }

            AnalyzeSubTab.Explorer -> {
                Tilt3DSurface(modifier = Modifier.fillMaxWidth()) {
                    Column(
                        modifier = Modifier.padding(18.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Text(
                            text = "OPENING EXPLORER · STARTING MOVES",
                            style = MaterialTheme.typography.labelSmall,
                            color = CyanAccent,
                            fontWeight = FontWeight.Bold
                        )
                        listOf(
                            Triple("1. e4", "46% W · 30% D · 24% B", "King's Pawn Open Games"),
                            Triple("1. d4", "45% W · 33% D · 22% B", "Queen's Pawn & Indian Systems"),
                            Triple("1. c4", "43% W · 34% D · 23% B", "English Opening"),
                            Triple("1. Nf3", "42% W · 36% D · 22% B", "Reti Flexible Setup")
                        ).forEach { (move, stats, desc) ->
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Column {
                                    Text(move, fontWeight = FontWeight.Bold)
                                    Text(
                                        desc,
                                        style = MaterialTheme.typography.bodySmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                }
                                Text(
                                    stats,
                                    style = MaterialTheme.typography.labelMedium,
                                    color = VoltPrimary,
                                    fontWeight = FontWeight.Bold
                                )
                            }
                        }
                    }
                }
            }

            AnalyzeSubTab.Review -> {
                Tilt3DSurface(modifier = Modifier.fillMaxWidth()) {
                    Column(
                        modifier = Modifier.padding(18.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Text(
                            text = "LIVE RUST BOARD EVALUATION",
                            style = MaterialTheme.typography.labelSmall,
                            color = PulseOrange,
                            fontWeight = FontWeight.Bold
                        )
                        Text(
                            text = "Current Eval: ${state.eval.formattedEval} · White Win Chance ${state.eval.winChanceWhite}%",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold
                        )
                        Text(
                            text = if (state.moveHistory.isEmpty())
                                "Play moves in the Arena to inspect live centipawn swings and accuracy feedback."
                            else "Recent Plies: ${state.moveHistory.joinToString(" ")}",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Spacer(modifier = Modifier.height(6.dp))
                        Extruded3DButton(
                            onClick = { onNavigate(StudioTab.Play) },
                            faceColor = VoltPrimary,
                            bevelColor = VoltDeep
                        ) {
                            Text(
                                text = "Return to Live Board",
                                color = MaterialTheme.colorScheme.onPrimary,
                                fontWeight = FontWeight.Bold
                            )
                        }
                    }
                }
            }
        }
    }
}
