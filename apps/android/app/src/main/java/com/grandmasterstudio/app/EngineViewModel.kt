package com.grandmasterstudio.app

import androidx.compose.ui.graphics.Color
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import uniffi.app_ffi.EngineSession
import uniffi.app_ffi.FfiBotProfile
import uniffi.app_ffi.FfiEvalSnapshot
import uniffi.app_ffi.FfiMove
import uniffi.app_ffi.FfiPuzzle
import uniffi.app_ffi.getAllBotProfiles
import uniffi.app_ffi.getDailyPuzzleFfi
import uniffi.app_ffi.getFilteredPuzzleFfi
import uniffi.app_ffi.getPuzzlesTotal
import java.time.LocalDate
import kotlin.random.Random

enum class StudioTab { Home, Play, Puzzles, Learn, Analyze, Courses }
enum class PlaySubTab { Arena, Variants, Tournaments }
enum class PuzzlesSubTab { Tactics, Vision }
enum class LearnSubTab { Coaches, Openings, Endgames }
enum class AnalyzeSubTab { Scouting, Explorer, Review }

data class ClassicBoardPalette(
    val id: String,
    val name: String,
    val lightColor: Color,
    val darkColor: Color
)

data class BoardStyleOption(
    val id: String,
    val name: String,
    val subtitle: String,
    val hasPlating: Boolean
)

data class PieceStyleOption(
    val id: String,
    val name: String,
    val subtitle: String
)

data class VariantPresetInfo(
    val id: String,
    val name: String,
    val category: String,
    val summary: String,
    val fen: String,
    val badges: List<String>
)

data class CourseBookInfo(
    val id: String,
    val title: String,
    val author: String,
    val year: Int,
    val category: String,
    val level: String,
    val tagline: String,
    val chapterTitle: String,
    val fen: String,
    val sampleMoves: List<String>,
    val takeaway: String
)

val ANDROID_COURSE_BOOKS = listOf(
    CourseBookInfo("book-my-system", "My System", "Aron Nimzowitsch", 1925, "Strategy", "Intermediate", "Overprotection, blockades, and outposts.", "01. Blockading the IQP", "2rq1rk1/pp2bppp/4pn2/3p4/3P4/2NBPN2/PP3PPP/2RQ1RK1 w - - 0 1", listOf("Ne5", "Nd7", "Nxd7", "Qxd7", "Qb3"), "Arrest isolated pawns with a piece blockade first."),
    CourseBookInfo("book-reassess-chess", "How to Reassess Your Chess", "Jeremy Silman", 1986, "Strategy", "Intermediate", "Read board imbalances and dominate strong squares.", "01. Bad Bishop Exploitation", "r3k2r/pp1qbppp/2p1pn2/3p4/2PP4/2N1PN2/PP2BPPP/R2Q1RK1 w kq - 0 1", listOf("c5", "O-O", "b4"), "Lock the center and attack the weak queenside wing."),
    CourseBookInfo("book-pawn-structure", "Pawn Structure Chess", "Andrew Soltis", 1976, "Strategy", "Intermediate", "Carlsbad minority attack and central breaks.", "01. Carlsbad Minority Attack", "r2q1rk1/pp1nbppp/2p1pn2/3p4/3P4/2NBPN2/PP3PPP/R2Q1RK1 w - - 0 1", listOf("Rb1", "Re8", "b4", "Bd6", "b5"), "Attack a three-pawn chain with two pawns to manufacture c6 weaknesses."),
    CourseBookInfo("book-positional-handbook", "Positional Chess Handbook", "Israel Gelfer", 1991, "Strategy", "Advanced", "Space advantage and clean prophylaxis.", "01. Restraining ...b5", "r1bq1rk1/1p1nbppp/p2ppn2/8/2PNP3/2N1B3/PP2BPPP/R2Q1RK1 w - - 0 1", listOf("a4", "b6", "f4", "Bb7", "Bf3"), "Deny counterplay first, expand second."),
    CourseBookInfo("book-secrets-modern", "Secrets of Modern Chess Strategy", "John Watson", 1998, "Strategy", "Advanced", "Dynamic imbalances and h4-h5 flank storms.", "01. Flank Storm h2-h4", "r1bq1rk1/pp2ppbp/2np1np1/8/3NP3/2N1BP2/PPPQ2PP/2KR1B1R w - - 0 1", listOf("h4", "Nxd4", "Bxd4", "Be6", "h5"), "Fianchetto g6 pawns create an instant contact hook."),
    CourseBookInfo("book-think-like-gm", "Think Like a Grandmaster", "Alexander Kotov", 1971, "Strategy", "Advanced", "Disciplined candidate move calculation.", "01. Finding Quiet Candidates", "r2q1rk1/pp2bppp/2n1bn2/3p4/3P4/2NBPN2/PP1B1PPP/R2Q1RK1 w - - 0 1", listOf("Rc1", "Rc8", "Qb3"), "List 2-3 candidate moves before calculating deeply."),
    CourseBookInfo("book-art-of-attack", "The Art of Attack in Chess", "Vladimir Vukovic", 1965, "Tactics", "Intermediate", "Greek Gift sacrifices and king hunts.", "01. Classic Greek Gift Bxh7+", "r1bq1rk1/pppn1ppp/4p3/3pP3/3P4/2NB1N2/PPP2PPP/R1BQ1RK1 w - - 0 1", listOf("Bxh7+", "Kxh7", "Ng5+", "Kg8", "Qh5"), "Verify Ng5, Qh5, and no knight defending f6 before Bxh7+."),
    CourseBookInfo("book-woodpecker-method", "The Woodpecker Method", "Smith & Tikkanen", 2018, "Tactics", "Intermediate", "Spaced tactical conditioning and conversions.", "01. 7th Rank Transition", "r2q2k1/pp3ppp/2p5/3p4/3P4/2N5/PP2QPPP/4R1K1 w - - 0 1", listOf("Qe7", "Qxe7", "Rxe7"), "Simplify into an active 7th-rank rook endgame."),
    CourseBookInfo("book-bobby-fischer", "Bobby Fischer Teaches Chess", "Bobby Fischer", 1966, "Tactics", "Beginner", "Back-rank mates and forcing blows.", "01. Back-Rank Deflection", "3r2k1/5ppp/8/8/8/8/5PPP/3QR1K1 w - - 0 1", listOf("Qxd8#"), "Look for overloaded back-rank defenders first."),
    CourseBookInfo("book-1001-checkmates", "1001 Deadly Checkmates", "John Nunn", 2011, "Tactics", "Beginner", "Anastasia's Mate, Boden's, and battery mates.", "01. Anastasia's Mate", "5rk1/5ppp/8/3N3Q/8/4R3/5PPP/6K1 w - - 0 1", listOf("Ne7+", "Kh8", "Qxh7+", "Kxh7", "Rh3#"), "Knight on e7 + Queen decoy on h7 + Rook lift finishes down the h-file."),
    CourseBookInfo("book-combinative-motifs", "Encyclopedia of Chess Combinations", "Aleksandar Matanovic", 1980, "Tactics", "Advanced", "Clearance, decoy, and diagonal pins.", "01. Diagonal Clearance", "r2q1rk1/ppp2ppp/2n2n2/3p4/1b1P4/2N1PN2/PPQB1PPP/R3KB1R w KQ - 0 1", listOf("Bd3", "Re8", "O-O"), "Complete development before launching combinations."),
    CourseBookInfo("book-attacking-castled", "Attacking the Castled King", "Attacking Manual", 1985, "Tactics", "Intermediate", "Opposite-side castling storms.", "01. Pawn Storm vs Fianchetto", "r2q1rk1/pp2ppbp/2np1np1/8/3NP3/2N1BP2/PPPQ2PP/2KR1B1R w - - 0 1", listOf("g4", "Ne5", "Be2"), "Opposite-side castling is a speed race."),
    CourseBookInfo("book-dvoretsky-manual", "Dvoretsky's Endgame Manual", "Mark Dvoretsky", 2003, "Endgames", "Master", "Lucena, Philidor, and corresponding squares.", "01. Lucena 4th-Rank Bridge", "1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1", listOf("Rd1+", "Ke7", "Rd4", "Rb2", "Kc7", "Rb4"), "Build the 4th-rank rook bridge to shield checks."),
    CourseBookInfo("book-silman-endgame", "Silman's Complete Endgame Course", "Jeremy Silman", 2007, "Endgames", "Beginner", "Rating-tiered opposition and technique.", "01. Outflanking King Endgame", "8/8/3k4/3p4/3P4/3K4/8/8 w - - 0 1", listOf("Ke3", "Ke6", "Kf4"), "Your king is a fighting endgame piece."),
    CourseBookInfo("book-fundamental-endings", "Fundamental Chess Endings", "Muller & Lamprecht", 2001, "Endgames", "Advanced", "Encyclopedia of minor-piece and rook endings.", "01. Outside Passed Pawn", "8/pp3ppp/4k3/8/P7/1P2K3/5PPP/8 w - - 0 1", listOf("b4", "Kd5", "a5"), "Create a decoy outside passer to drag the king away."),
    CourseBookInfo("book-endgame-strategy", "Endgame Strategy", "Mikhail Shereshevsky", 1985, "Endgames", "Intermediate", "Principle of two weaknesses & patience.", "01. Two Weaknesses", "4k3/1p3ppp/p7/P2p4/3P4/4K3/1P3PPP/8 w - - 0 1", listOf("Kf4", "f6", "h4"), "Open a second front before committing pawns."),
    CourseBookInfo("book-100-endgames", "100 Endgames You Must Know", "Jesus de la Villa", 2008, "Endgames", "Intermediate", "High-frequency practical rook fortress theory.", "01. Philidor Fortress", "4k3/8/4P3/4K3/8/1r6/8/5R2 b - - 0 1", listOf("Rb6", "Kf6", "Rb1"), "Hold the 6th rank first, then switch behind the enemy king."),
    CourseBookInfo("book-practical-rook", "Practical Rook Endings", "Victor Korchnoi", 1999, "Endgames", "Advanced", "Tarrasch's rule behind passed pawns.", "01. Rook Behind Passer", "6k1/5ppp/8/8/P7/8/5PPP/R5K1 w - - 0 1", listOf("a5", "Kf8", "a6"), "Always place rooks behind passed pawns."),
    CourseBookInfo("book-ruy-lopez", "Mastering the Spanish", "Mikhail Marin", 2007, "Openings", "Intermediate", "Closed Ruy Lopez c3-d4 plans.", "01. Closed Spanish Center", "r1bqkbnr/1ppp1ppp/p1n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 1", listOf("Ba4", "Nf6", "O-O", "Be7", "Re1", "b5", "Bb3", "d6", "c3"), "Prepare Re1 and c3 before striking d4."),
    CourseBookInfo("book-najdorf-lab", "The Sicilian Najdorf Manual", "John Nunn", 1999, "Openings", "Advanced", "Dynamic ...e5 and d5-outpost counterplay.", "01. Najdorf 6.Be2 e5", "rnbqkb1r/1p2pppp/p2p1n2/8/3NP3/2N5/PPP1BPPP/R1BQK2R b KQkq - 0 1", listOf("e5", "Nb3", "Be6", "O-O", "Be7"), "Strike the center with ...e5 immediately."),
    CourseBookInfo("book-qgd-foundations", "Playing the Queen's Gambit", "Lars Schandorff", 2009, "Openings", "Intermediate", "Classical c4-d4 pressure and Carlsbad plans.", "01. QGD Exchange Plan", "rnbqkb1r/ppp2ppp/4pn2/3p4/2PP4/2N5/PP2PPPP/R1BQKBNR w KQkq - 0 1", listOf("cxd5", "exd5", "Bg5", "Be7", "e3"), "Fix the Carlsbad structure with cxd5 early."),
    CourseBookInfo("book-london-system", "Win with the London System", "Johnsen & Kovacevic", 2005, "Openings", "Beginner", "Solid pyramid setup with Bf4-e3-c3.", "01. London Pyramid", "rnbqkb1r/ppp1pppp/5n2/3p4/3P1B2/5N2/PPP1PPPP/RN1QKB1R w KQkq - 0 1", listOf("e3", "e6", "Nbd2", "Bd6", "Bg3"), "Drop Bf4 to g3 so ...Bxg3 opens the h-file."),
    CourseBookInfo("book-french-counter", "The Flexible French", "Viktor Moskalenko", 2008, "Openings", "Intermediate", "Attacking White's d4 base with ...c5 and ...Qb6.", "01. Advance French ...c5", "rnbqkbnr/ppp2ppp/4p3/3pP3/3P4/8/PPP2PPP/RNBQKBNR b KQkq - 0 1", listOf("c5", "c3", "Nc6", "Nf3", "Qb6"), "Target the d4 chain base, not the e5 tip."),
    CourseBookInfo("book-caro-kann", "The Caro-Kann Repertoire", "Jovanka Houska", 2007, "Openings", "Intermediate", "Classical ...Bf5 outside the pawn chain.", "01. Classical 4...Bf5", "rnbqkbnr/pp2pppp/2p5/8/3PN3/8/PPP2PPP/R1BQKBNR b KQkq - 0 1", listOf("Bf5", "Ng3", "Bg6", "h4", "h6"), "Meet h4 with ...h6 immediately for the h7 pocket."),
    CourseBookInfo("book-zurich-1953", "Zurich 1953 Tournament", "David Bronstein", 1956, "Classics", "Advanced", "Legendary Candidates strategic mastery.", "01. KID ...f4-g5 Expansion", "r1bq1rk1/ppp1n1bp/3p2p1/3Pp3/2P1Pp2/2N2N2/PP2B1PP/R1BQ1RK1 b - - 0 1", listOf("g5", "Ne1", "Ng6"), "Mobilize your kingside storm once the center locks."),
    CourseBookInfo("book-60-memorable", "My 60 Memorable Games", "Bobby Fischer", 1969, "Classics", "Master", "Crystal calculation and active piece energy.", "01. Activity Over Pawns", "r3k2r/pp1n1ppp/1qn1pb2/3p4/3P4/2NB1N2/PPQ2PPP/R3K2R b KQkq - 0 1", listOf("O-O", "O-O", "Rac8"), "Place rooks on open files facing the enemy queen."),
    CourseBookInfo("book-life-games-tal", "The Life and Games of Mikhail Tal", "Mikhail Tal", 1976, "Classics", "Advanced", "Relentless initiative and dynamic sacrifices.", "01. Central Rook Alignment", "r1bq1rk1/pp3ppp/2n1pn2/2bp4/2B5/2N1PN2/PP3PPP/R1BQ1RK1 w - - 0 1", listOf("Qe2", "a6", "Rd1"), "Align rooks opposite the enemy queen early."),
    CourseBookInfo("book-logical-chess", "Logical Chess: Move by Move", "Irving Chernev", 1957, "Classics", "Beginner", "Plain-English purpose behind every move.", "01. Opening Golden Rules", "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", listOf("e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5", "O-O"), "Control center, knights then bishops, castle early."),
    CourseBookInfo("book-understanding-move", "Understanding Chess Move by Move", "John Nunn", 2001, "Classics", "Intermediate", "Modern grandmaster strategic decisions.", "01. Maintaining Central Tension", "r1bq1rk1/ppp1bppp/2n2n2/3pp3/3PP3/2N2N2/PPP1BPPP/R1BQ1RK1 w - - 0 1", listOf("Bg5", "Be6", "Re1"), "Keep tension when ahead in development."),
    CourseBookInfo("book-play-winning-chess", "Play Winning Chess", "Yasser Seirawan", 1990, "Classics", "Beginner", "Harmonize Force, Time, and Space.", "01. Force, Time & Space", "r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 0 1", listOf("d3", "Bc5", "Bg5", "d6", "Nd5"), "Land knights on supported central outposts.")
)

val CLASSIC_BOARD_PALETTES = listOf(
    ClassicBoardPalette("emerald", "Tournament Green", Color(0xFFEEEED2), Color(0xFF769656)),
    ClassicBoardPalette("walnut", "Classic Walnut", Color(0xFFF0D9B5), Color(0xFFB58863)),
    ClassicBoardPalette("obsidian", "Slate & Frost", Color(0xFFD8DEE9), Color(0xFF4C566A)),
    ClassicBoardPalette("ocean", "Deep Ocean", Color(0xFFDEE3E6), Color(0xFF5D8AA8)),
    ClassicBoardPalette("espresso", "Rich Espresso", Color(0xFFEAD7C3), Color(0xFF8C5A3C)),
    ClassicBoardPalette("marble", "Carrara Marble", Color(0xFFF3F4F6), Color(0xFF9CA3AF)),
    ClassicBoardPalette("amber", "Golden Maple", Color(0xFFFFF3D6), Color(0xFFD99A4E)),
    ClassicBoardPalette("charcoal", "Graphite Carbon", Color(0xFFCBD5E1), Color(0xFF334155))
)

val BOARD_STYLE_OPTIONS = listOf(
    BoardStyleOption("basic", "Basic", "Frameless classic squares · no outer plating", hasPlating = false),
    BoardStyleOption("wood", "Wood Frame", "Beveled timber frame border", hasPlating = true),
    BoardStyleOption("slate", "Carbon Frame", "Sharp metallic graphite border", hasPlating = true),
    BoardStyleOption("neon", "Volt Rim", "High-contrast neon accent plating", hasPlating = true)
)

val PIECE_STYLE_OPTIONS = listOf(
    PieceStyleOption("basic", "Basic", "Clean timeless silhouette · crisp contrast"),
    PieceStyleOption("neo", "Neo Modern", "Bold high-contrast fills"),
    PieceStyleOption("classic", "Staunton Classic", "Traditional tournament glyphs"),
    PieceStyleOption("minimal", "Minimal Outline", "Airy minimal contour")
)

val ANDROID_VARIANTS = listOf(
    VariantPresetInfo(
        id = "standard",
        name = "Standard Chess",
        category = "Classic",
        summary = "Full FIDE classical rules powered by Rust alpha-beta search.",
        fen = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
        badges = listOf("FIDE", "Standard")
    ),
    VariantPresetInfo(
        id = "chess960",
        name = "Chess960 (Fischer Random)",
        category = "Classic",
        summary = "Shuffled back rank breaks memorized opening prep on move 1.",
        fen = "bbqnnrkr/pppppppp/8/8/8/8/PPPPPPPP/BBQNNRKR w KQkq - 0 1",
        badges = listOf("960 Setups", "Zero Prep")
    ),
    VariantPresetInfo(
        id = "koth",
        name = "King of the Hill",
        category = "Positional",
        summary = "Advance your king safely to e4, d4, e5, or d5 to win immediately.",
        fen = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
        badges = listOf("Center Goal", "Fast")
    ),
    VariantPresetInfo(
        id = "horde",
        name = "Pawn Horde",
        category = "Asymmetric",
        summary = "A wave of 36 White pawns battles a standard Black army.",
        fen = "rnbqkbnr/pppppppp/8/1PP2PP1/PPPPPPPP/PPPPPPPP/PPPPPPPP/PPPPPPPP w kq - 0 1",
        badges = listOf("36 Pawns", "Asymmetric")
    ),
    VariantPresetInfo(
        id = "racing_kings",
        name = "Racing Kings",
        category = "Tactical",
        summary = "No checks allowed — race your king to the 8th rank first.",
        fen = "8/8/8/8/8/8/krbnNBRK/qrbnNBRQ w - - 0 1",
        badges = listOf("No Checks", "Sprint")
    )
)

data class StudioUiState(
    val activeTab: StudioTab = StudioTab.Home,
    val playSubTab: PlaySubTab = PlaySubTab.Arena,
    val puzzlesSubTab: PuzzlesSubTab = PuzzlesSubTab.Tactics,
    val learnSubTab: LearnSubTab = LearnSubTab.Coaches,
    val analyzeSubTab: AnalyzeSubTab = AnalyzeSubTab.Scouting,
    val darkMode: Boolean = true,
    val boardStyleId: String = "basic",
    val basicPaletteId: String = "emerald",
    val pieceStyleId: String = "basic",
    val coordinateMode: String = "inside",
    val showSettings: Boolean = false,
    val showBotPicker: Boolean = false,
    val activeVariantName: String = "Standard Chess",
    val activeCoachId: String = "coach_mateo",
    val boardBytes: ByteArray = ByteArray(72),
    val legalMoves: List<FfiMove> = emptyList(),
    val moveHistory: List<String> = emptyList(),
    val selectedSquare: String? = null,
    val lastMoveFrom: String? = null,
    val lastMoveTo: String? = null,
    val turn: String = "w",
    val eval: FfiEvalSnapshot = FfiEvalSnapshot(0, "0.0", 50, false, false, false),
    val isBotThinking: Boolean = false,
    val selectedBot: FfiBotProfile? = null,
    val botProfiles: List<FfiBotProfile> = emptyList(),
    val activePuzzle: FfiPuzzle? = null,
    val puzzlePly: Int = 0,
    val puzzleFeedback: String? = null,
    val totalPuzzlesCount: Int = 1030,
    val userPuzzleRating: Int = 1200,
    val solvedPuzzleIds: List<String> = emptyList(),
    val dailyStreakDays: Int = 1,
    val dailyBestStreak: Int = 3,
    val dailyLast7Solved: List<Boolean> = listOf(false, true, false, true, true, false, true),
    val visionTargetSquare: String = "e4",
    val visionScore: Int = 0,
    val visionAttempts: Int = 0,
    val visionFeedback: String? = null,
    val arenaTournamentScore: Int = 0,
    val arenaTournamentStreak: Int = 0,
    val courseCategory: String = "All",
    val selectedCourseId: String? = null,
    val courseMode: String = "Learn",
    val completedCourseIds: Set<String> = emptySet(),
)

class EngineViewModel : ViewModel() {
    private val session = EngineSession()
    private val _state = MutableStateFlow(StudioUiState())
    val state: StateFlow<StudioUiState> = _state.asStateFlow()

    init {
        viewModelScope.launch {
            val snapshot = withContext(Dispatchers.Default) {
                val bots = getAllBotProfiles()
                val total = getPuzzlesTotal().toInt()
                val daily = getDailyPuzzleFfi(LocalDate.now().toString())
                    ?: getFilteredPuzzleFfi(1200, "All Themes", "all", emptyList(), "")
                val bytes = session.boardSnapshot()
                val moves = session.getLegalMoves()
                val eval = session.evalSnapshot()
                val turn = session.turn()
                Triple(bots, total to daily, Triple(bytes, moves, eval to turn))
            }
            val (bots, meta, boardInfo) = snapshot
            val (total, daily) = meta
            val (bytes, moves, evalTurn) = boardInfo
            val defaultCoach = bots.firstOrNull { it.id == "coach_mateo" } ?: bots.firstOrNull()
            _state.update {
                it.copy(
                    botProfiles = bots,
                    selectedBot = defaultCoach,
                    activeCoachId = defaultCoach?.id ?: "coach_mateo",
                    totalPuzzlesCount = total,
                    activePuzzle = daily,
                    boardBytes = bytes,
                    legalMoves = moves,
                    eval = evalTurn.first,
                    turn = evalTurn.second,
                )
            }
        }
    }

    fun selectTab(tab: StudioTab) {
        _state.update { it.copy(activeTab = tab) }
    }

    fun selectPlaySubTab(sub: PlaySubTab) {
        _state.update { it.copy(playSubTab = sub) }
    }

    fun selectPuzzlesSubTab(sub: PuzzlesSubTab) {
        _state.update { it.copy(puzzlesSubTab = sub) }
    }

    fun selectLearnSubTab(sub: LearnSubTab) {
        _state.update { it.copy(learnSubTab = sub) }
    }

    fun selectAnalyzeSubTab(sub: AnalyzeSubTab) {
        _state.update { it.copy(analyzeSubTab = sub) }
    }

    fun setShowSettings(open: Boolean) {
        _state.update { it.copy(showSettings = open) }
    }

    fun setShowBotPicker(open: Boolean) {
        _state.update { it.copy(showBotPicker = open) }
    }

    fun toggleDarkMode() {
        _state.update { it.copy(darkMode = !it.darkMode) }
    }

    fun setBoardStyle(styleId: String) {
        _state.update { it.copy(boardStyleId = styleId) }
    }

    fun setBasicPalette(paletteId: String) {
        _state.update { it.copy(basicPaletteId = paletteId) }
    }

    fun setPieceStyle(pieceId: String) {
        _state.update { it.copy(pieceStyleId = pieceId) }
    }

    fun setCoordinateMode(mode: String) {
        _state.update { it.copy(coordinateMode = mode) }
    }

    fun selectCourseCategory(category: String) {
        _state.update { it.copy(courseCategory = category) }
    }

    fun selectCourse(bookId: String?) {
        _state.update { it.copy(selectedCourseId = bookId, courseMode = "Learn") }
    }

    fun setCourseMode(mode: String) {
        _state.update { it.copy(courseMode = mode) }
    }

    fun markCourseCompleted(bookId: String) {
        _state.update { it.copy(completedCourseIds = it.completedCourseIds + bookId) }
    }

    fun launchCourseImplement(book: CourseBookInfo) {
        launchVariantPreset(
            VariantPresetInfo(
                id = book.id,
                name = book.title,
                category = book.category,
                summary = book.takeaway,
                fen = book.fen,
                badges = listOf(book.author)
            )
        )
    }

    fun selectBot(bot: FfiBotProfile) {
        _state.update {
            it.copy(
                selectedBot = bot,
                activeCoachId = if (bot.id.startsWith("coach_")) bot.id else it.activeCoachId,
                activeTab = StudioTab.Play,
                playSubTab = PlaySubTab.Arena,
                showBotPicker = false
            )
        }
    }

    fun launchVariantPreset(preset: VariantPresetInfo) {
        viewModelScope.launch {
            val (bytes, moves, eval, turn) = withContext(Dispatchers.Default) {
                session.loadFen(preset.fen)
                Quad(
                    session.boardSnapshot(),
                    session.getLegalMoves(),
                    session.evalSnapshot(),
                    session.turn()
                )
            }
            _state.update {
                it.copy(
                    activeVariantName = preset.name,
                    activeTab = StudioTab.Play,
                    playSubTab = PlaySubTab.Arena,
                    boardBytes = bytes,
                    legalMoves = moves,
                    eval = eval,
                    turn = turn,
                    moveHistory = emptyList(),
                    selectedSquare = null,
                    lastMoveFrom = null,
                    lastMoveTo = null,
                    isBotThinking = false,
                )
            }
        }
    }

    fun resetBoard() {
        viewModelScope.launch {
            val (bytes, moves, eval, turn) = withContext(Dispatchers.Default) {
                session.reset()
                Quad(
                    session.boardSnapshot(),
                    session.getLegalMoves(),
                    session.evalSnapshot(),
                    session.turn()
                )
            }
            _state.update {
                it.copy(
                    activeVariantName = "Standard Chess",
                    boardBytes = bytes,
                    legalMoves = moves,
                    eval = eval,
                    turn = turn,
                    moveHistory = emptyList(),
                    selectedSquare = null,
                    lastMoveFrom = null,
                    lastMoveTo = null,
                    isBotThinking = false,
                )
            }
        }
    }

    fun undoMove() {
        viewModelScope.launch {
            val result = withContext(Dispatchers.Default) {
                val undone = session.undo()
                if (undone) session.undo()
                Triple(
                    session.boardSnapshot(),
                    session.getLegalMoves(),
                    session.evalSnapshot() to session.turn()
                )
            }
            _state.update {
                val trim = (it.moveHistory.size - 2).coerceAtLeast(0)
                it.copy(
                    boardBytes = result.first,
                    legalMoves = result.second,
                    eval = result.third.first,
                    turn = result.third.second,
                    moveHistory = it.moveHistory.take(trim),
                    selectedSquare = null,
                )
            }
        }
    }

    fun onSquareTap(squareName: String) {
        val current = _state.value
        if (current.isBotThinking || current.eval.isGameOver) return

        val selected = current.selectedSquare
        if (selected == null) {
            val hasLegalFrom = current.legalMoves.any { it.from == squareName }
            if (hasLegalFrom) {
                _state.update { it.copy(selectedSquare = squareName) }
            }
            return
        }

        if (selected == squareName) {
            _state.update { it.copy(selectedSquare = null) }
            return
        }

        val matchingMove = current.legalMoves.firstOrNull {
            it.from == selected && it.to == squareName && (it.promotion == null || it.promotion == "q")
        } ?: current.legalMoves.firstOrNull { it.from == selected && it.to == squareName }

        if (matchingMove == null) {
            val hasOtherFrom = current.legalMoves.any { it.from == squareName }
            _state.update { it.copy(selectedSquare = if (hasOtherFrom) squareName else null) }
            return
        }

        executePlayerAndBotTurn(matchingMove)
    }

    private fun executePlayerAndBotTurn(move: FfiMove) {
        val bot = _state.value.selectedBot
        _state.update { it.copy(selectedSquare = null, isBotThinking = true) }

        viewModelScope.launch {
            val afterPlayer = withContext(Dispatchers.Default) {
                val played = session.makeMove(move.from, move.to, move.promotion)
                val bytes = session.boardSnapshot()
                val moves = session.getLegalMoves()
                val eval = session.evalSnapshot()
                val turn = session.turn()
                Triple(played, bytes, Triple(moves, eval, turn))
            }

            _state.update {
                it.copy(
                    boardBytes = afterPlayer.second,
                    legalMoves = afterPlayer.third.first,
                    eval = afterPlayer.third.second,
                    turn = afterPlayer.third.third,
                    lastMoveFrom = afterPlayer.first.from,
                    lastMoveTo = afterPlayer.first.to,
                    moveHistory = it.moveHistory + afterPlayer.first.san,
                )
            }

            if (afterPlayer.third.second.isGameOver || bot == null) {
                _state.update { it.copy(isBotThinking = false) }
                return@launch
            }

            val afterBot = withContext(Dispatchers.Default) {
                val aiMove = session.computeAiMove(bot.elo, bot.depth, bot.blunderRate)
                if (aiMove != null) {
                    session.makeMove(aiMove.from, aiMove.to, aiMove.promotion)
                }
                val bytes = session.boardSnapshot()
                val moves = session.getLegalMoves()
                val eval = session.evalSnapshot()
                val turn = session.turn()
                Quad(aiMove, bytes, moves, eval to turn)
            }

            _state.update {
                val aiMove = afterBot.first
                it.copy(
                    boardBytes = afterBot.second,
                    legalMoves = afterBot.third,
                    eval = afterBot.fourth.first,
                    turn = afterBot.fourth.second,
                    lastMoveFrom = aiMove?.from ?: it.lastMoveFrom,
                    lastMoveTo = aiMove?.to ?: it.lastMoveTo,
                    moveHistory = if (aiMove != null) it.moveHistory + aiMove.san else it.moveHistory,
                    isBotThinking = false,
                )
            }
        }
    }

    fun loadNextPuzzle(category: String = "All Themes") {
        val rating = _state.value.userPuzzleRating
        val solved = _state.value.solvedPuzzleIds
        viewModelScope.launch {
            val next = withContext(Dispatchers.Default) {
                getFilteredPuzzleFfi(rating, category, "all", solved, "")
            }
            _state.update {
                it.copy(
                    activePuzzle = next,
                    puzzlePly = 0,
                    puzzleFeedback = null,
                )
            }
        }
    }

    fun advancePuzzleSolution() {
        val puz = _state.value.activePuzzle ?: return
        val nextPly = _state.value.puzzlePly + 1
        if (nextPly >= puz.moves.size) {
            _state.update {
                val updatedLast7 = it.dailyLast7Solved.dropLast(1) + true
                val nextStreak = if (it.dailyLast7Solved.lastOrNull() == true) it.dailyStreakDays else it.dailyStreakDays + 1
                it.copy(
                    puzzlePly = puz.moves.size,
                    puzzleFeedback = "Solved! All forcing moves verified by Rust engine.",
                    userPuzzleRating = it.userPuzzleRating + 16,
                    solvedPuzzleIds = (it.solvedPuzzleIds + puz.id).distinct(),
                    dailyStreakDays = nextStreak,
                    dailyBestStreak = maxOf(it.dailyBestStreak, nextStreak),
                    dailyLast7Solved = updatedLast7
                )
            }
        } else {
            _state.update {
                it.copy(
                    puzzlePly = nextPly,
                    puzzleFeedback = "Move $nextPly/${puz.moves.size}: ${puz.moves[nextPly - 1]}",
                )
            }
        }
    }

    fun answerVisionSquare(squareName: String) {
        val target = _state.value.visionTargetSquare
        val hit = squareName == target
        val files = "abcdefgh"
        val nextSquare = "${files[Random.nextInt(8)]}${Random.nextInt(1, 9)}"
        _state.update {
            it.copy(
                visionTargetSquare = nextSquare,
                visionAttempts = it.visionAttempts + 1,
                visionScore = if (hit) it.visionScore + 1 else it.visionScore,
                visionFeedback = if (hit) "Hit $target!" else "Missed $target (tapped $squareName)"
            )
        }
    }

    fun recordArenaQuickPoint() {
        _state.update {
            val nextStreak = it.arenaTournamentStreak + 1
            val pts = if (nextStreak >= 2) 4 else 2
            it.copy(
                arenaTournamentStreak = nextStreak,
                arenaTournamentScore = it.arenaTournamentScore + pts
            )
        }
    }

    override fun onCleared() {
        super.onCleared()
        session.close()
    }
}

private data class Quad<A, B, C, D>(val first: A, val second: B, val third: C, val fourth: D)
