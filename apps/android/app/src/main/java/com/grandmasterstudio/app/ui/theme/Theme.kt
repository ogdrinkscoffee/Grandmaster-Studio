package com.grandmasterstudio.app.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

// Carbon Volt (Primary Studio Theme)
val VoltPrimary = Color(0xFFC6F432)
val VoltDeep = Color(0xFF4D7C0F)
val PulseOrange = Color(0xFFF97316)
val CyanAccent = Color(0xFF38BDF8)
val AmberGold = Color(0xFFEAB308)
val CrimsonAlert = Color(0xFFF43F5E)

// Backwards-compatible aliases mapped onto Carbon Volt tokens
val EmeraldPrimary = VoltPrimary
val EmeraldDeep = VoltDeep

val CarbonBg = Color(0xFF050505)
val CarbonSurface = Color(0xFF101010)
val CarbonSurfaceAlt = Color(0xFF1A1A1A)
val CarbonText = Color(0xFFF4F4F0)
val CarbonMuted = Color(0xFFA1A1AA)

val CarbonLightBg = Color(0xFFF4F4F0)
val CarbonLightSurface = Color(0xFFFFFFFF)
val CarbonLightSurfaceAlt = Color(0xFFE7E7E0)
val CarbonLightText = Color(0xFF11181C)
val CarbonLightMuted = Color(0xFF52525B)

private val CarbonVoltDarkPalette = darkColorScheme(
    primary = VoltPrimary,
    onPrimary = Color(0xFF050505),
    secondary = PulseOrange,
    onSecondary = Color(0xFF140802),
    tertiary = CyanAccent,
    onTertiary = Color(0xFF031724),
    background = CarbonBg,
    onBackground = CarbonText,
    surface = CarbonSurface,
    onSurface = CarbonText,
    surfaceVariant = CarbonSurfaceAlt,
    onSurfaceVariant = CarbonMuted,
    outline = Color(0xFF27272A),
    error = CrimsonAlert,
)

private val CarbonVoltLightPalette = lightColorScheme(
    primary = Color(0xFF3F6212),
    onPrimary = Color.White,
    secondary = Color(0xFFEA580C),
    onSecondary = Color.White,
    tertiary = Color(0xFF0284C7),
    onTertiary = Color.White,
    background = CarbonLightBg,
    onBackground = CarbonLightText,
    surface = CarbonLightSurface,
    onSurface = CarbonLightText,
    surfaceVariant = CarbonLightSurfaceAlt,
    onSurfaceVariant = CarbonLightMuted,
    outline = Color(0xFFD4D4CE),
    error = CrimsonAlert,
)

@Composable
fun GrandmasterStudioTheme(
    darkTheme: Boolean = true,
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = if (darkTheme) CarbonVoltDarkPalette else CarbonVoltLightPalette,
        content = content
    )
}
