package com.grandmasterstudio.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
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
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import uniffi.app_ffi.FfiBotProfile
import com.grandmasterstudio.app.ANDROID_VARIANTS
import com.grandmasterstudio.app.CLASSIC_BOARD_PALETTES
import com.grandmasterstudio.app.PlaySubTab
import com.grandmasterstudio.app.StudioUiState
import com.grandmasterstudio.app.VariantPresetInfo
import com.grandmasterstudio.app.ui.components.Extruded3DButton
import com.grandmasterstudio.app.ui.components.Tilt3DSurface
import com.grandmasterstudio.app.ui.theme.CyanAccent
import com.grandmasterstudio.app.ui.theme.PulseOrange
import com.grandmasterstudio.app.ui.theme.VoltDeep
import com.grandmasterstudio.app.ui.theme.VoltPrimary

private fun pieceGlyph(encodedByte: Byte, pieceStyleId: String): Pair<String, Boolean> {
    val raw = encodedByte.toInt() and 0xFF
    if (raw == 0) return "" to true
    val isWhite = (raw ushr 4) == 1
    val typeCode = raw and 0x0F
    val outlineOnly = pieceStyleId == "minimal"
    val glyph = when (typeCode) {
        1 -> if (isWhite || outlineOnly) "♙" else "♟"
        2 -> if (isWhite || outlineOnly) "♘" else "♞"
        3 -> if (isWhite || outlineOnly) "♗" else "♝"
        4 -> if (isWhite || outlineOnly) "♖" else "♜"
        5 -> if (isWhite || outlineOnly) "♕" else "♛"
        6 -> if (isWhite || outlineOnly) "♔" else "♚"
        else -> ""
    }
    return glyph to isWhite
}

private fun squareName(row: Int, col: Int): String {
    val file = ('a' + col)
    val rank = 8 - row
    return "$file$rank"
}

private fun parseFenChar(ch: Char): String = when (ch) {
    'P' -> "♙"
    'N' -> "♘"
    'B' -> "♗"
    'R' -> "♖"
    'Q' -> "♕"
    'K' -> "♔"
    'p' -> "♟"
    'n' -> "♞"
    'b' -> "♝"
    'r' -> "♜"
    'q' -> "♛"
    'k' -> "♚"
    else -> ""
}

@Composable
private fun MiniVariantBoardPreview(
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
                    cells.add(parseFenChar(ch))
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
                            Text(
                                text = glyph,
                                fontSize = 8.sp,
                                color = Color(0xFF0F172A)
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun PlayScreen(
    state: StudioUiState,
    onSelectSubTab: (PlaySubTab) -> Unit,
    onSquareTap: (String) -> Unit,
    onUndo: () -> Unit,
    onReset: () -> Unit,
    onOpenBotPicker: () -> Unit,
    onCloseBotPicker: () -> Unit,
    onSelectBot: (FfiBotProfile) -> Unit,
    onLaunchVariant: (VariantPresetInfo) -> Unit,
    onRecordArenaPoint: () -> Unit,
    modifier: Modifier = Modifier
) {
    val activePalette = CLASSIC_BOARD_PALETTES.firstOrNull { it.id == state.basicPaletteId }
        ?: CLASSIC_BOARD_PALETTES.first()
    val isBasicBoard = state.boardStyleId == "basic"

    Column(
        modifier = modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        // Sub-hub switcher inside Play pillar
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            listOf(
                PlaySubTab.Arena to "Arena",
                PlaySubTab.Variants to "Variants",
                PlaySubTab.Tournaments to "Tournaments"
            ).forEach { (tab, label) ->
                val active = state.playSubTab == tab
                Surface(
                    modifier = Modifier
                        .weight(1f)
                        .clip(RoundedCornerShape(10.dp))
                        .clickable { onSelectSubTab(tab) },
                    shape = RoundedCornerShape(10.dp),
                    color = if (active) VoltPrimary else MaterialTheme.colorScheme.surfaceVariant,
                    border = BorderStroke(1.dp, if (active) VoltPrimary else MaterialTheme.colorScheme.outline)
                ) {
                    Text(
                        text = label,
                        modifier = Modifier.padding(vertical = 9.dp),
                        textAlign = TextAlign.Center,
                        fontWeight = FontWeight.Bold,
                        maxLines = 1,
                        color = if (active) MaterialTheme.colorScheme.onPrimary else MaterialTheme.colorScheme.onSurface
                    )
                }
            }
        }

        when (state.playSubTab) {
            PlaySubTab.Arena -> {
                val legalTargets = state.legalMoves
                    .filter { it.from == state.selectedSquare }
                    .map { it.to }
                    .toSet()

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(
                        modifier = Modifier
                            .weight(1f)
                            .clickable { onOpenBotPicker() }
                    ) {
                        Text(
                            text = state.selectedBot?.let { "${it.name} (${it.elo})" } ?: "Sparring Engine",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold
                        )
                        Text(
                            text = when {
                                state.eval.isCheckmate -> "Checkmate!"
                                state.eval.isGameOver -> "Game Over · Draw"
                                state.isBotThinking -> "Rust engine calculating…"
                                state.eval.isCheck -> "Check! (${if (state.turn == "w") "White" else "Black"})"
                                else -> "${state.activeVariantName} · Tap name to switch bot"
                            },
                            style = MaterialTheme.typography.bodySmall,
                            color = VoltPrimary
                        )
                    }
                    Text(
                        text = state.eval.formattedEval,
                        fontSize = 18.sp,
                        fontWeight = FontWeight.Black,
                        color = CyanAccent
                    )
                }

                // Evaluation bar
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(7.dp)
                        .clip(RoundedCornerShape(4.dp))
                        .background(Color(0xFF1F2937))
                ) {
                    val whiteRatio = (state.eval.winChanceWhite.coerceIn(5, 95)) / 100f
                    Box(
                        modifier = Modifier
                            .fillMaxHeight()
                            .fillMaxWidth(whiteRatio)
                            .background(VoltPrimary)
                    )
                }

                // 8x8 Board: Basic renders cleanly WITHOUT outer plating; themed styles add frame plating
                val boardContent: @Composable () -> Unit = {
                    Column(modifier = Modifier.fillMaxSize()) {
                        for (row in 0 until 8) {
                            Row(
                                modifier = Modifier
                                    .weight(1f)
                                    .fillMaxWidth()
                            ) {
                                for (col in 0 until 8) {
                                    val sq = squareName(row, col)
                                    val isDark = (row + col) % 2 == 1
                                    val isSelected = state.selectedSquare == sq
                                    val isLastMove = state.lastMoveFrom == sq || state.lastMoveTo == sq
                                    val isLegalTarget = sq in legalTargets
                                    val encoded = state.boardBytes.getOrElse(row * 8 + col) { 0 }
                                    val (glyph, isWhitePiece) = pieceGlyph(encoded, state.pieceStyleId)

                                    val bg = when {
                                        isSelected -> VoltPrimary.copy(alpha = 0.65f)
                                        isLastMove -> PulseOrange.copy(alpha = 0.35f)
                                        isDark -> activePalette.darkColor
                                        else -> activePalette.lightColor
                                    }

                                    Box(
                                        modifier = Modifier
                                            .weight(1f)
                                            .fillMaxHeight()
                                            .background(bg)
                                            .clickable { onSquareTap(sq) },
                                        contentAlignment = Alignment.Center
                                    ) {
                                        if (state.coordinateMode == "inside" && col == 0) {
                                            Text(
                                                text = "${8 - row}",
                                                fontSize = 9.sp,
                                                fontWeight = FontWeight.Bold,
                                                color = if (isDark) activePalette.lightColor else activePalette.darkColor,
                                                modifier = Modifier.align(Alignment.TopStart).padding(2.dp)
                                            )
                                        }
                                        if (state.coordinateMode == "inside" && row == 7) {
                                            Text(
                                                text = "${'a' + col}",
                                                fontSize = 9.sp,
                                                fontWeight = FontWeight.Bold,
                                                color = if (isDark) activePalette.lightColor else activePalette.darkColor,
                                                modifier = Modifier.align(Alignment.BottomEnd).padding(2.dp)
                                            )
                                        }
                                        if (glyph.isNotEmpty()) {
                                            Text(
                                                text = glyph,
                                                fontSize = 27.sp,
                                                color = if (isWhitePiece) Color.White else Color(0xFF111827),
                                            )
                                        }
                                        if (isLegalTarget) {
                                            Box(
                                                modifier = Modifier
                                                    .size(if (glyph.isEmpty()) 11.dp else 34.dp)
                                                    .then(
                                                        if (glyph.isEmpty()) {
                                                            Modifier
                                                                .clip(CircleShape)
                                                                .background(VoltPrimary.copy(alpha = 0.85f))
                                                        } else {
                                                            Modifier.border(2.dp, VoltPrimary, CircleShape)
                                                        }
                                                    )
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }
                }

                val boardWithOptionalOutsideCoords: @Composable (Modifier) -> Unit = { boxMod ->
                    if (state.coordinateMode == "outside") {
                        Column(modifier = boxMod) {
                            Row(modifier = Modifier.weight(1f).fillMaxWidth()) {
                                Column(
                                    modifier = Modifier.padding(end = 4.dp).fillMaxHeight(),
                                    verticalArrangement = Arrangement.SpaceAround
                                ) {
                                    for (r in 8 downTo 1) {
                                        Text(
                                            text = "$r",
                                            fontSize = 10.sp,
                                            fontWeight = FontWeight.Bold,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                    }
                                }
                                Box(modifier = Modifier.weight(1f).fillMaxHeight()) {
                                    boardContent()
                                }
                            }
                            Row(
                                modifier = Modifier.fillMaxWidth().padding(start = 14.dp, top = 2.dp),
                                horizontalArrangement = Arrangement.SpaceAround
                            ) {
                                for (c in 'a'..'h') {
                                    Text(
                                        text = "$c",
                                        fontSize = 10.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                }
                            }
                        }
                    } else {
                        Box(modifier = boxMod) {
                            boardContent()
                        }
                    }
                }

                if (isBasicBoard) {
                    boardWithOptionalOutsideCoords(
                        Modifier
                            .fillMaxWidth()
                            .aspectRatio(1f)
                    )
                } else {
                    val platingColor = when (state.boardStyleId) {
                        "wood" -> Color(0xFF5C3A21)
                        "neon" -> VoltPrimary
                        else -> Color(0xFF27272A)
                    }
                    Surface(
                        modifier = Modifier
                            .fillMaxWidth()
                            .aspectRatio(1f),
                        shape = RoundedCornerShape(14.dp),
                        color = platingColor,
                        border = BorderStroke(2.dp, platingColor),
                        shadowElevation = 10.dp
                    ) {
                        boardWithOptionalOutsideCoords(
                            Modifier
                                .fillMaxSize()
                                .padding(8.dp)
                                .clip(RoundedCornerShape(8.dp))
                        )
                    }
                }

                if (state.moveHistory.isNotEmpty()) {
                    Text(
                        text = "Moves: ${state.moveHistory.takeLast(8).joinToString(" ")}",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Extruded3DButton(
                        onClick = onUndo,
                        modifier = Modifier.weight(1f),
                        faceColor = MaterialTheme.colorScheme.surfaceVariant,
                        bevelColor = MaterialTheme.colorScheme.outline
                    ) {
                        Text("Undo", color = MaterialTheme.colorScheme.onSurface, fontWeight = FontWeight.Bold)
                    }
                    Extruded3DButton(
                        onClick = onOpenBotPicker,
                        modifier = Modifier.weight(1f),
                        faceColor = MaterialTheme.colorScheme.surfaceVariant,
                        bevelColor = MaterialTheme.colorScheme.outline
                    ) {
                        Text("Bots", color = MaterialTheme.colorScheme.onSurface, fontWeight = FontWeight.Bold)
                    }
                    Extruded3DButton(
                        onClick = onReset,
                        modifier = Modifier.weight(1f),
                        faceColor = VoltPrimary,
                        bevelColor = VoltDeep
                    ) {
                        Text("New", color = MaterialTheme.colorScheme.onPrimary, fontWeight = FontWeight.Bold)
                    }
                }
            }

            PlaySubTab.Variants -> {
                LazyColumn(
                    modifier = Modifier.fillMaxSize(),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    item {
                        Text(
                            text = "Variant Presets · Live Starting Boards",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold
                        )
                    }
                    items(ANDROID_VARIANTS, key = { it.id }) { variant ->
                        Tilt3DSurface(modifier = Modifier.fillMaxWidth()) {
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(14.dp),
                                horizontalArrangement = Arrangement.spacedBy(14.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                MiniVariantBoardPreview(
                                    fen = variant.fen,
                                    lightColor = activePalette.lightColor,
                                    darkColor = activePalette.darkColor,
                                    modifier = Modifier.size(92.dp)
                                )
                                Column(
                                    modifier = Modifier.weight(1f),
                                    verticalArrangement = Arrangement.spacedBy(6.dp)
                                ) {
                                    Text(
                                        text = "${variant.category} · ${variant.badges.joinToString(" · ")}",
                                        style = MaterialTheme.typography.labelSmall,
                                        color = VoltPrimary,
                                        fontWeight = FontWeight.Bold
                                    )
                                    Text(
                                        text = variant.name,
                                        style = MaterialTheme.typography.titleMedium,
                                        fontWeight = FontWeight.Bold
                                    )
                                    Text(
                                        text = variant.summary,
                                        style = MaterialTheme.typography.bodySmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                    Extruded3DButton(
                                        onClick = { onLaunchVariant(variant) },
                                        faceColor = VoltPrimary,
                                        bevelColor = VoltDeep
                                    ) {
                                        Text(
                                            "Launch Board",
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

            PlaySubTab.Tournaments -> {
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .verticalScroll(rememberScrollState()),
                    verticalArrangement = Arrangement.spacedBy(14.dp)
                ) {
                    Tilt3DSurface(modifier = Modifier.fillMaxWidth()) {
                        Column(
                            modifier = Modifier.padding(18.dp),
                            verticalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Text(
                                text = "ARENA SPRINT & SWISS",
                                style = MaterialTheme.typography.labelSmall,
                                color = PulseOrange,
                                fontWeight = FontWeight.Bold
                            )
                            Text(
                                text = "Points: ${state.arenaTournamentScore} · Win Streak: ${state.arenaTournamentStreak}",
                                style = MaterialTheme.typography.titleLarge,
                                fontWeight = FontWeight.ExtraBold
                            )
                            Text(
                                text = "Consecutive Arena wins award double points (4 pts) just like Lichess & Chess.com Arena sprints.",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            Spacer(modifier = Modifier.height(6.dp))
                            Extruded3DButton(
                                onClick = {
                                    onRecordArenaPoint()
                                    onSelectSubTab(PlaySubTab.Arena)
                                },
                                faceColor = VoltPrimary,
                                bevelColor = VoltDeep
                            ) {
                                Text(
                                    "Enter Next Pairing (+Streak)",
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

    if (state.showBotPicker) {
        Dialog(onDismissRequest = onCloseBotPicker) {
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .fillMaxHeight(0.82f),
                shape = RoundedCornerShape(20.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "Select Opponent (${state.botProfiles.size})",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold
                        )
                        IconButton(onClick = onCloseBotPicker) {
                            Icon(Icons.Filled.Close, contentDescription = "Close")
                        }
                    }
                    LazyColumn(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        items(state.botProfiles, key = { it.id }) { bot ->
                            val selected = state.selectedBot?.id == bot.id
                            Surface(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(12.dp))
                                    .clickable { onSelectBot(bot) },
                                shape = RoundedCornerShape(12.dp),
                                color = if (selected) VoltPrimary.copy(alpha = 0.16f)
                                else MaterialTheme.colorScheme.surfaceVariant,
                                border = BorderStroke(
                                    1.dp,
                                    if (selected) VoltPrimary else MaterialTheme.colorScheme.outline
                                )
                            ) {
                                Column(modifier = Modifier.padding(12.dp)) {
                                    Text(
                                        text = "${bot.name} · ${bot.elo} Elo",
                                        fontWeight = FontWeight.Bold,
                                        color = if (selected) VoltPrimary else MaterialTheme.colorScheme.onSurface
                                    )
                                    Text(
                                        text = bot.tagline,
                                        style = MaterialTheme.typography.bodySmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                                        maxLines = 2
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
