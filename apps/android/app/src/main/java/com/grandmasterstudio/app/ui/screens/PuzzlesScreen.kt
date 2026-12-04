package com.grandmasterstudio.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.layout.width
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.grandmasterstudio.app.CLASSIC_BOARD_PALETTES
import com.grandmasterstudio.app.PuzzlesSubTab
import com.grandmasterstudio.app.StudioUiState
import com.grandmasterstudio.app.ui.components.Extruded3DButton
import com.grandmasterstudio.app.ui.components.Tilt3DSurface
import com.grandmasterstudio.app.ui.theme.CyanAccent
import com.grandmasterstudio.app.ui.theme.VoltDeep
import com.grandmasterstudio.app.ui.theme.VoltPrimary

@Composable
fun PuzzlesScreen(
    state: StudioUiState,
    onSelectSubTab: (PuzzlesSubTab) -> Unit,
    onStepSolution: () -> Unit,
    onNextPuzzle: () -> Unit,
    onAnswerVisionSquare: (String) -> Unit,
    modifier: Modifier = Modifier
) {
    val activePalette = CLASSIC_BOARD_PALETTES.firstOrNull { it.id == state.basicPaletteId }
        ?: CLASSIC_BOARD_PALETTES.first()

    Column(
        modifier = modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        Text(
            text = "Puzzles & Vision",
            style = MaterialTheme.typography.headlineSmall,
            fontWeight = FontWeight.ExtraBold
        )

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            listOf(
                PuzzlesSubTab.Tactics to "Tactics (${state.totalPuzzlesCount})",
                PuzzlesSubTab.Vision to "Coordinate Vision"
            ).forEach { (tab, label) ->
                val active = state.puzzlesSubTab == tab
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

        when (state.puzzlesSubTab) {
            PuzzlesSubTab.Tactics -> {
                Text(
                    text = "Puzzle Elo: ${state.userPuzzleRating} · Solved: ${state.solvedPuzzleIds.size}",
                    color = VoltPrimary,
                    fontWeight = FontWeight.SemiBold
                )

                val milestone = when {
                    state.dailyStreakDays < 7 -> 7
                    state.dailyStreakDays < 14 -> 14
                    else -> 30
                }
                val streakPct = (state.dailyStreakDays.toFloat() / milestone.toFloat()).coerceIn(0f, 1f)
                Tilt3DSurface(modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text(
                                text = "DAILY STREAK · ${state.dailyStreakDays} DAYS",
                                style = MaterialTheme.typography.labelMedium,
                                color = VoltPrimary,
                                fontWeight = FontWeight.Bold
                            )
                            Text(
                                text = "Best ${state.dailyBestStreak}d · Goal ${milestone}d",
                                style = MaterialTheme.typography.labelSmall,
                                color = CyanAccent,
                                fontWeight = FontWeight.SemiBold
                            )
                        }
                        LinearProgressIndicator(
                            progress = { streakPct.coerceAtLeast(0.05f) },
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(8.dp)
                                .clip(RoundedCornerShape(4.dp)),
                            color = VoltPrimary,
                            trackColor = MaterialTheme.colorScheme.surfaceVariant
                        )
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            state.dailyLast7Solved.forEachIndexed { idx, done ->
                                Box(
                                    modifier = Modifier
                                        .weight(1f)
                                        .height(22.dp)
                                        .clip(RoundedCornerShape(6.dp))
                                        .background(
                                            if (done) VoltPrimary.copy(alpha = 0.25f)
                                            else MaterialTheme.colorScheme.surfaceVariant
                                        ),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Text(
                                        text = if (idx == 6) "Today" else "D-${6 - idx}",
                                        fontSize = 9.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = if (done) VoltPrimary else MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                }
                            }
                        }
                    }
                }

                val puzzle = state.activePuzzle
                if (puzzle != null) {
                    Tilt3DSurface(modifier = Modifier.fillMaxWidth()) {
                        Column(modifier = Modifier.padding(18.dp)) {
                            Text(
                                text = "${puzzle.category} · ${puzzle.rating} Elo",
                                color = CyanAccent,
                                style = MaterialTheme.typography.labelMedium,
                                fontWeight = FontWeight.Bold
                            )
                            Spacer(modifier = Modifier.height(6.dp))
                            Text(puzzle.theme, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                            Spacer(modifier = Modifier.height(6.dp))
                            Text(puzzle.explanation, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            Spacer(modifier = Modifier.height(10.dp))
                            Text(
                                text = "Play as ${if (puzzle.playerColor == "w") "White" else "Black"} · FEN: ${puzzle.fen}",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            state.puzzleFeedback?.let { msg ->
                                Spacer(modifier = Modifier.height(12.dp))
                                Text(msg, color = VoltPrimary, fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                }

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Extruded3DButton(
                        onClick = onStepSolution,
                        modifier = Modifier.weight(1f),
                        faceColor = VoltPrimary,
                        bevelColor = VoltDeep
                    ) {
                        Text("Step Move", color = MaterialTheme.colorScheme.onPrimary, fontWeight = FontWeight.Bold)
                    }
                    Extruded3DButton(
                        onClick = onNextPuzzle,
                        modifier = Modifier.weight(1f),
                        faceColor = MaterialTheme.colorScheme.surfaceVariant,
                        bevelColor = MaterialTheme.colorScheme.outline
                    ) {
                        Text("Next Puzzle", color = MaterialTheme.colorScheme.onSurface, fontWeight = FontWeight.Bold)
                    }
                }
            }

            PuzzlesSubTab.Vision -> {
                Tilt3DSurface(modifier = Modifier.fillMaxWidth()) {
                    Column(
                        modifier = Modifier.padding(16.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Text(
                            text = "TAP TARGET SQUARE · SCORE ${state.visionScore}/${state.visionAttempts}",
                            style = MaterialTheme.typography.labelSmall,
                            color = CyanAccent,
                            fontWeight = FontWeight.Bold
                        )
                        Text(
                            text = state.visionTargetSquare,
                            fontSize = 36.sp,
                            fontWeight = FontWeight.Black,
                            color = VoltPrimary
                        )
                        state.visionFeedback?.let { msg ->
                            Text(
                                text = msg,
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                }

                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .aspectRatio(1f)
                        .clip(RoundedCornerShape(10.dp))
                ) {
                    for (row in 0 until 8) {
                        Row(modifier = Modifier.weight(1f).fillMaxWidth()) {
                            for (col in 0 until 8) {
                                val file = ('a' + col)
                                val rank = 8 - row
                                val sq = "$file$rank"
                                val isDark = (row + col) % 2 == 1
                                Box(
                                    modifier = Modifier
                                        .weight(1f)
                                        .fillMaxHeight()
                                        .background(if (isDark) activePalette.darkColor else activePalette.lightColor)
                                        .clickable { onAnswerVisionSquare(sq) }
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}
