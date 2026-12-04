package com.grandmasterstudio.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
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
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.grandmasterstudio.app.ANDROID_COURSE_BOOKS
import com.grandmasterstudio.app.CLASSIC_BOARD_PALETTES
import com.grandmasterstudio.app.CourseBookInfo
import com.grandmasterstudio.app.StudioUiState
import com.grandmasterstudio.app.ui.components.Extruded3DButton
import com.grandmasterstudio.app.ui.components.Tilt3DSurface
import com.grandmasterstudio.app.ui.theme.CyanAccent
import com.grandmasterstudio.app.ui.theme.VoltDeep
import com.grandmasterstudio.app.ui.theme.VoltPrimary

private val COURSE_CATEGORIES = listOf("All", "Openings", "Tactics", "Strategy", "Endgames", "Classics")

@Composable
private fun CourseBoardPreview(
    fen: String,
    lightColor: Color,
    darkColor: Color,
    modifier: Modifier = Modifier
) {
    val ranks = fen.substringBefore(' ').split('/')
    Column(
        modifier = modifier
            .aspectRatio(1f)
            .clip(RoundedCornerShape(8.dp))
    ) {
        for (r in 0 until 8) {
            val rankStr = ranks.getOrElse(r) { "8" }
            val cells = mutableListOf<String>()
            for (ch in rankStr) {
                if (ch.isDigit()) {
                    repeat(ch.digitToInt()) { cells.add("") }
                } else {
                    cells.add(
                        when (ch) {
                            'P' -> "♙"; 'N' -> "♘"; 'B' -> "♗"; 'R' -> "♖"; 'Q' -> "♕"; 'K' -> "♔"
                            'p' -> "♟"; 'n' -> "♞"; 'b' -> "♝"; 'r' -> "♜"; 'q' -> "♛"; 'k' -> "♚"
                            else -> ""
                        }
                    )
                }
            }
            Row(modifier = Modifier.weight(1f).fillMaxWidth()) {
                for (c in 0 until 8) {
                    val isDark = (r + c) % 2 == 1
                    val glyph = cells.getOrElse(c) { "" }
                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .fillMaxHeight()
                            .background(if (isDark) darkColor else lightColor),
                        contentAlignment = Alignment.Center
                    ) {
                        if (glyph.isNotEmpty()) {
                            Text(text = glyph, fontSize = 18.sp, color = Color(0xFF111827))
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun CoursesScreen(
    state: StudioUiState,
    onSelectCategory: (String) -> Unit,
    onSelectBook: (String?) -> Unit,
    onSetMode: (String) -> Unit,
    onCompleteBook: (String) -> Unit,
    onImplementLive: (CourseBookInfo) -> Unit,
    modifier: Modifier = Modifier
) {
    val activePalette = CLASSIC_BOARD_PALETTES.firstOrNull { it.id == state.basicPaletteId }
        ?: CLASSIC_BOARD_PALETTES.first()
    val selectedBook = ANDROID_COURSE_BOOKS.firstOrNull { it.id == state.selectedCourseId }

    Column(
        modifier = modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        if (selectedBook == null) {
            val doneCount = state.completedCourseIds.size
            val masteryFraction = (doneCount.toFloat() / ANDROID_COURSE_BOOKS.size.toFloat()).coerceIn(0f, 1f)

            Text(
                text = "Courses · ${ANDROID_COURSE_BOOKS.size} Classic Books",
                style = MaterialTheme.typography.headlineSmall,
                fontWeight = FontWeight.ExtraBold
            )

            Tilt3DSurface(modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(
                            text = "REPERTOIRE & BOOK MASTERY",
                            style = MaterialTheme.typography.labelMedium,
                            color = VoltPrimary,
                            fontWeight = FontWeight.Bold
                        )
                        Text(
                            text = "$doneCount / ${ANDROID_COURSE_BOOKS.size} completed",
                            style = MaterialTheme.typography.labelMedium,
                            color = CyanAccent,
                            fontWeight = FontWeight.Bold
                        )
                    }
                    LinearProgressIndicator(
                        progress = { masteryFraction.coerceAtLeast(0.03f) },
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(8.dp)
                            .clip(RoundedCornerShape(4.dp)),
                        color = VoltPrimary,
                        trackColor = MaterialTheme.colorScheme.surfaceVariant,
                    )
                    Text(
                        text = "Study timeless classics in Learn, drill MoveTrainer lines in Practice, and spar live in Implement.",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                COURSE_CATEGORIES.forEach { cat ->
                    val active = state.courseCategory == cat
                    Surface(
                        modifier = Modifier
                            .clip(RoundedCornerShape(10.dp))
                            .clickable { onSelectCategory(cat) },
                        shape = RoundedCornerShape(10.dp),
                        color = if (active) VoltPrimary else MaterialTheme.colorScheme.surfaceVariant,
                        border = BorderStroke(
                            1.dp,
                            if (active) VoltPrimary else MaterialTheme.colorScheme.outline
                        )
                    ) {
                        Text(
                            text = cat,
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
                            fontWeight = FontWeight.Bold,
                            fontSize = 12.sp,
                            maxLines = 1,
                            color = if (active) MaterialTheme.colorScheme.onPrimary else MaterialTheme.colorScheme.onSurface
                        )
                    }
                }
            }

            val visibleBooks = ANDROID_COURSE_BOOKS.filter {
                state.courseCategory == "All" || it.category == state.courseCategory
            }

            visibleBooks.forEach { book ->
                val completed = book.id in state.completedCourseIds
                Tilt3DSurface(modifier = Modifier.fillMaxWidth()) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { onSelectBook(book.id) }
                            .padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text(
                                text = "${book.category} · ${book.level} · ${book.year}",
                                style = MaterialTheme.typography.labelSmall,
                                color = CyanAccent,
                                fontWeight = FontWeight.Bold
                            )
                            if (completed) {
                                Text(
                                    text = "Mastered",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = VoltPrimary,
                                    fontWeight = FontWeight.Bold
                                )
                            }
                        }
                        Text(
                            text = book.title,
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.ExtraBold,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                        Text(
                            text = "by ${book.author}",
                            style = MaterialTheme.typography.bodySmall,
                            color = VoltPrimary,
                            fontWeight = FontWeight.SemiBold
                        )
                        Text(
                            text = book.tagline,
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }
        } else {
            var stepIdx by remember(selectedBook.id) { mutableIntStateOf(0) }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Surface(
                    modifier = Modifier
                        .clip(RoundedCornerShape(10.dp))
                        .clickable { onSelectBook(null) },
                    shape = RoundedCornerShape(10.dp),
                    color = MaterialTheme.colorScheme.surfaceVariant,
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
                ) {
                    Text(
                        text = "← All 30 Books",
                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
                        fontWeight = FontWeight.Bold,
                        fontSize = 12.sp
                    )
                }
                Text(
                    text = "${selectedBook.category} · ${selectedBook.year}",
                    style = MaterialTheme.typography.labelMedium,
                    color = CyanAccent,
                    fontWeight = FontWeight.Bold
                )
            }

            Text(
                text = selectedBook.title,
                style = MaterialTheme.typography.headlineSmall,
                fontWeight = FontWeight.ExtraBold
            )
            Text(
                text = "by ${selectedBook.author} · ${selectedBook.chapterTitle}",
                style = MaterialTheme.typography.bodySmall,
                color = VoltPrimary,
                fontWeight = FontWeight.SemiBold
            )

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                listOf("Learn", "Practice", "Implement").forEach { modeLabel ->
                    val active = state.courseMode == modeLabel
                    Surface(
                        modifier = Modifier
                            .weight(1f)
                            .clip(RoundedCornerShape(10.dp))
                            .clickable { onSetMode(modeLabel) },
                        shape = RoundedCornerShape(10.dp),
                        color = if (active) VoltPrimary else MaterialTheme.colorScheme.surfaceVariant,
                        border = BorderStroke(
                            1.dp,
                            if (active) VoltPrimary else MaterialTheme.colorScheme.outline
                        )
                    ) {
                        Text(
                            text = modeLabel,
                            modifier = Modifier.padding(vertical = 9.dp),
                            textAlign = TextAlign.Center,
                            fontWeight = FontWeight.Bold,
                            fontSize = 12.sp,
                            maxLines = 1,
                            color = if (active) MaterialTheme.colorScheme.onPrimary else MaterialTheme.colorScheme.onSurface
                        )
                    }
                }
            }

            CourseBoardPreview(
                fen = selectedBook.fen,
                lightColor = activePalette.lightColor,
                darkColor = activePalette.darkColor,
                modifier = Modifier.fillMaxWidth()
            )

            Tilt3DSurface(modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(
                        text = "${state.courseMode.uppercase()} · BOOK LESSON",
                        style = MaterialTheme.typography.labelSmall,
                        color = VoltPrimary,
                        fontWeight = FontWeight.Bold
                    )
                    Text(
                        text = "Main Sequence: ${selectedBook.sampleMoves.take(stepIdx.coerceAtLeast(1)).joinToString(" ")}",
                        fontWeight = FontWeight.Bold,
                        style = MaterialTheme.typography.bodyMedium
                    )
                    Text(
                        text = selectedBook.takeaway,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Extruded3DButton(
                    onClick = {
                        if (state.courseMode == "Implement") {
                            onImplementLive(selectedBook)
                        } else {
                            if (stepIdx < selectedBook.sampleMoves.size) {
                                stepIdx += 1
                            }
                            if (stepIdx >= selectedBook.sampleMoves.size) {
                                onCompleteBook(selectedBook.id)
                            }
                        }
                    },
                    modifier = Modifier.weight(1f),
                    faceColor = VoltPrimary,
                    bevelColor = VoltDeep
                ) {
                    Text(
                        text = when (state.courseMode) {
                            "Implement" -> "Spar Live vs Engine"
                            "Practice" -> if (stepIdx < selectedBook.sampleMoves.size) "Reveal Next Move" else "Completed"
                            else -> if (stepIdx < selectedBook.sampleMoves.size) "Step Chapter" else "Mark Learned"
                        },
                        color = MaterialTheme.colorScheme.onPrimary,
                        fontWeight = FontWeight.Bold,
                        maxLines = 1
                    )
                }
                Spacer(modifier = Modifier.width(2.dp))
                Extruded3DButton(
                    onClick = { onCompleteBook(selectedBook.id) },
                    faceColor = MaterialTheme.colorScheme.surfaceVariant,
                    bevelColor = MaterialTheme.colorScheme.outline
                ) {
                    Text(
                        text = if (selectedBook.id in state.completedCourseIds) "Mastered" else "Save",
                        color = MaterialTheme.colorScheme.onSurface,
                        fontWeight = FontWeight.Bold,
                        maxLines = 1
                    )
                }
            }
        }
    }
}
