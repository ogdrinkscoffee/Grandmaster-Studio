package com.grandmasterstudio.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import uniffi.app_ffi.FfiBotProfile
import com.grandmasterstudio.app.LearnSubTab
import com.grandmasterstudio.app.StudioUiState
import com.grandmasterstudio.app.ui.components.Extruded3DButton
import com.grandmasterstudio.app.ui.components.Tilt3DSurface
import com.grandmasterstudio.app.ui.theme.CyanAccent
import com.grandmasterstudio.app.ui.theme.VoltDeep
import com.grandmasterstudio.app.ui.theme.VoltPrimary

private data class StudyConcept(val title: String, val tag: String, val summary: String)

private val OPENING_CONCEPTS = listOf(
    StudyConcept("Italian & Ruy Lopez", "1.e4 e5", "Rapid kingside development targeting f7 and central e5 pressure."),
    StudyConcept("Sicilian Najdorf", "1.e4 c5", "Dynamic queenside counterplay with ...e5 and d-file rook activity."),
    StudyConcept("Queen’s Gambit Declined", "1.d4 d5 2.c4", "Classical central tension with minority attacks on the c-file."),
    StudyConcept("London & Catalan", "Positional", "Low-risk development structures pairing fianchetto pressure on the long diagonal.")
)

private val ENDGAME_CONCEPTS = listOf(
    StudyConcept("Lucena Bridge", "Rook Endgame", "Build a bridge with your rook on the 4th rank to shield checks and queen the pawn."),
    StudyConcept("Philidor 3rd-Rank Defense", "Draw Technique", "Keep the defending rook on the 6th/3rd rank until the pawn advances, then check from behind."),
    StudyConcept("King Opposition", "Pawn Endgame", "Step directly opposite the enemy king to seize critical promotion key squares."),
    StudyConcept("7-Piece Tablebase Rules", "Syzygy", "Push passed pawns on the opposite wing while activating the king toward the center.")
)

@Composable
fun LearnScreen(
    state: StudioUiState,
    onSelectSubTab: (LearnSubTab) -> Unit,
    onChallengeCoach: (FfiBotProfile) -> Unit,
    modifier: Modifier = Modifier
) {
    val coaches = state.botProfiles.filter { it.id.startsWith("coach_") }

    Column(
        modifier = modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Text(
            text = "Learn Hub",
            style = MaterialTheme.typography.headlineSmall,
            fontWeight = FontWeight.ExtraBold
        )

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            listOf(
                LearnSubTab.Coaches to "5 Coaches",
                LearnSubTab.Openings to "Openings",
                LearnSubTab.Endgames to "Endgames"
            ).forEach { (tab, label) ->
                val active = state.learnSubTab == tab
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
                        textAlign = androidx.compose.ui.text.style.TextAlign.Center,
                        fontWeight = FontWeight.Bold,
                        maxLines = 1,
                        color = if (active) MaterialTheme.colorScheme.onPrimary else MaterialTheme.colorScheme.onSurface
                    )
                }
            }
        }

        when (state.learnSubTab) {
            LearnSubTab.Coaches -> {
                LazyColumn(
                    modifier = Modifier.fillMaxSize(),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    item {
                        Text(
                            text = "Balanced Roster · Tactician, Strategist, Opening, Endgame & Mentor",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    items(coaches, key = { it.id }) { coach ->
                        val isActive = state.selectedBot?.id == coach.id
                        Tilt3DSurface(modifier = Modifier.fillMaxWidth()) {
                            Column(modifier = Modifier.padding(16.dp)) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Column(modifier = Modifier.weight(1f).padding(end = 12.dp)) {
                                        Text(
                                            text = coach.name,
                                            style = MaterialTheme.typography.titleMedium,
                                            fontWeight = FontWeight.Bold,
                                            color = if (isActive) VoltPrimary else MaterialTheme.colorScheme.onSurface
                                        )
                                        Text(
                                            text = "${coach.elo} Adaptive Elo · Depth ${coach.depth}",
                                            style = MaterialTheme.typography.labelSmall,
                                            color = CyanAccent
                                        )
                                    }
                                    Extruded3DButton(
                                        onClick = { onChallengeCoach(coach) },
                                        modifier = Modifier.fillMaxWidth(0.36f),
                                        faceColor = if (isActive) VoltPrimary else MaterialTheme.colorScheme.surfaceVariant,
                                        bevelColor = if (isActive) VoltDeep else MaterialTheme.colorScheme.outline
                                    ) {
                                        Text(
                                            text = if (isActive) "Active" else "Spar",
                                            color = if (isActive) MaterialTheme.colorScheme.onPrimary else MaterialTheme.colorScheme.onSurface,
                                            fontWeight = FontWeight.Bold
                                        )
                                    }
                                }
                                Spacer(modifier = Modifier.height(6.dp))
                                Text(
                                    text = coach.tagline,
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }
                    }
                }
            }
            LearnSubTab.Openings -> {
                LazyColumn(
                    modifier = Modifier.fillMaxSize(),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    items(OPENING_CONCEPTS) { concept ->
                        Tilt3DSurface(modifier = Modifier.fillMaxWidth()) {
                            Column(modifier = Modifier.padding(16.dp)) {
                                Text(
                                    text = concept.tag,
                                    style = MaterialTheme.typography.labelSmall,
                                    color = CyanAccent,
                                    fontWeight = FontWeight.Bold
                                )
                                Text(
                                    text = concept.title,
                                    style = MaterialTheme.typography.titleMedium,
                                    fontWeight = FontWeight.Bold
                                )
                                Spacer(modifier = Modifier.height(4.dp))
                                Text(
                                    text = concept.summary,
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }
                    }
                }
            }
            LearnSubTab.Endgames -> {
                LazyColumn(
                    modifier = Modifier.fillMaxSize(),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    items(ENDGAME_CONCEPTS) { concept ->
                        Tilt3DSurface(modifier = Modifier.fillMaxWidth()) {
                            Column(modifier = Modifier.padding(16.dp)) {
                                Text(
                                    text = concept.tag,
                                    style = MaterialTheme.typography.labelSmall,
                                    color = VoltPrimary,
                                    fontWeight = FontWeight.Bold
                                )
                                Text(
                                    text = concept.title,
                                    style = MaterialTheme.typography.titleMedium,
                                    fontWeight = FontWeight.Bold
                                )
                                Spacer(modifier = Modifier.height(4.dp))
                                Text(
                                    text = concept.summary,
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}
