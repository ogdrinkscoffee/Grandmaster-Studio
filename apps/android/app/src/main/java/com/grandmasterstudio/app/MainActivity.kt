package com.grandmasterstudio.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Analytics
import androidx.compose.material.icons.filled.Extension
import androidx.compose.material.icons.filled.GridOn
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.MenuBook
import androidx.compose.material.icons.filled.School
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.grandmasterstudio.app.ui.screens.AnalyzeScreen
import com.grandmasterstudio.app.ui.screens.CoursesScreen
import com.grandmasterstudio.app.ui.screens.HomeScreen
import com.grandmasterstudio.app.ui.screens.LearnScreen
import com.grandmasterstudio.app.ui.screens.PlayScreen
import com.grandmasterstudio.app.ui.screens.PuzzlesScreen
import com.grandmasterstudio.app.ui.screens.SettingsDialog
import com.grandmasterstudio.app.ui.theme.GrandmasterStudioTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            val vm: EngineViewModel = viewModel()
            val state by vm.state.collectAsState()

            GrandmasterStudioTheme(darkTheme = state.darkMode) {
                Scaffold(
                    topBar = {
                        Surface(
                            color = MaterialTheme.colorScheme.surface,
                            tonalElevation = 2.dp
                        ) {
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .statusBarsPadding()
                                    .padding(horizontal = 16.dp, vertical = 6.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(
                                    text = "Grandmaster Studio",
                                    style = MaterialTheme.typography.titleMedium,
                                    fontWeight = FontWeight.ExtraBold,
                                    color = MaterialTheme.colorScheme.onSurface
                                )
                                IconButton(onClick = { vm.setShowSettings(true) }) {
                                    Icon(
                                        imageVector = Icons.Filled.Settings,
                                        contentDescription = "Settings",
                                        tint = MaterialTheme.colorScheme.primary
                                    )
                                }
                            }
                        }
                    },
                    bottomBar = {
                        NavigationBar {
                            NavigationBarItem(
                                selected = state.activeTab == StudioTab.Home,
                                onClick = { vm.selectTab(StudioTab.Home) },
                                icon = { Icon(Icons.Filled.Home, contentDescription = "Home") },
                                label = { Text("Home", maxLines = 1, fontSize = 10.sp, softWrap = false) }
                            )
                            NavigationBarItem(
                                selected = state.activeTab == StudioTab.Play,
                                onClick = { vm.selectTab(StudioTab.Play) },
                                icon = { Icon(Icons.Filled.GridOn, contentDescription = "Play") },
                                label = { Text("Play", maxLines = 1, fontSize = 10.sp, softWrap = false) }
                            )
                            NavigationBarItem(
                                selected = state.activeTab == StudioTab.Puzzles,
                                onClick = { vm.selectTab(StudioTab.Puzzles) },
                                icon = { Icon(Icons.Filled.Extension, contentDescription = "Puzzles") },
                                label = { Text("Puzzles", maxLines = 1, fontSize = 10.sp, softWrap = false) }
                            )
                            NavigationBarItem(
                                selected = state.activeTab == StudioTab.Learn,
                                onClick = { vm.selectTab(StudioTab.Learn) },
                                icon = { Icon(Icons.Filled.School, contentDescription = "Learn") },
                                label = { Text("Learn", maxLines = 1, fontSize = 10.sp, softWrap = false) }
                            )
                            NavigationBarItem(
                                selected = state.activeTab == StudioTab.Analyze,
                                onClick = { vm.selectTab(StudioTab.Analyze) },
                                icon = { Icon(Icons.Filled.Analytics, contentDescription = "Analyze") },
                                label = { Text("Analyze", maxLines = 1, fontSize = 10.sp, softWrap = false) }
                            )
                            NavigationBarItem(
                                selected = state.activeTab == StudioTab.Courses,
                                onClick = { vm.selectTab(StudioTab.Courses) },
                                icon = { Icon(Icons.Filled.MenuBook, contentDescription = "Courses") },
                                label = { Text("Courses", maxLines = 1, fontSize = 10.sp, softWrap = false) }
                            )
                        }
                    }
                ) { innerPadding ->
                    when (state.activeTab) {
                        StudioTab.Home -> HomeScreen(
                            state = state,
                            onNavigate = vm::selectTab,
                            onOpenSettings = { vm.setShowSettings(true) },
                            modifier = Modifier.padding(innerPadding)
                        )
                        StudioTab.Play -> PlayScreen(
                            state = state,
                            onSelectSubTab = vm::selectPlaySubTab,
                            onSquareTap = vm::onSquareTap,
                            onUndo = vm::undoMove,
                            onReset = vm::resetBoard,
                            onOpenBotPicker = { vm.setShowBotPicker(true) },
                            onCloseBotPicker = { vm.setShowBotPicker(false) },
                            onSelectBot = vm::selectBot,
                            onLaunchVariant = vm::launchVariantPreset,
                            onRecordArenaPoint = vm::recordArenaQuickPoint,
                            modifier = Modifier.padding(innerPadding)
                        )
                        StudioTab.Puzzles -> PuzzlesScreen(
                            state = state,
                            onSelectSubTab = vm::selectPuzzlesSubTab,
                            onStepSolution = vm::advancePuzzleSolution,
                            onNextPuzzle = { vm.loadNextPuzzle() },
                            onAnswerVisionSquare = vm::answerVisionSquare,
                            modifier = Modifier.padding(innerPadding)
                        )
                        StudioTab.Learn -> LearnScreen(
                            state = state,
                            onSelectSubTab = vm::selectLearnSubTab,
                            onChallengeCoach = vm::selectBot,
                            modifier = Modifier.padding(innerPadding)
                        )
                        StudioTab.Analyze -> AnalyzeScreen(
                            state = state,
                            onSelectSubTab = vm::selectAnalyzeSubTab,
                            onNavigate = vm::selectTab,
                            modifier = Modifier.padding(innerPadding)
                        )
                        StudioTab.Courses -> CoursesScreen(
                            state = state,
                            onSelectCategory = vm::selectCourseCategory,
                            onSelectBook = vm::selectCourse,
                            onSetMode = vm::setCourseMode,
                            onCompleteBook = vm::markCourseCompleted,
                            onImplementLive = vm::launchCourseImplement,
                            modifier = Modifier.padding(innerPadding)
                        )
                    }
                }

                if (state.showSettings) {
                    SettingsDialog(
                        state = state,
                        onDismiss = { vm.setShowSettings(false) },
                        onToggleDarkMode = vm::toggleDarkMode,
                        onSelectBoardStyle = vm::setBoardStyle,
                        onSelectBasicPalette = vm::setBasicPalette,
                        onSelectPieceStyle = vm::setPieceStyle,
                        onSelectCoordinateMode = vm::setCoordinateMode
                    )
                }
            }
        }
    }
}
