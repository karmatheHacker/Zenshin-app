import React from "react"
import { StyleSheet, View } from "react-native"

/**
 * Startup intro video disabled for Zenshin (the original bundled MP4s carried the Seanime logo).
 * Re-enable here once custom Zenshin intro videos are added to assets/intro/.
 */
export function StartIntro() {
    return null
}

/** Pass-through wrapper for the app root while the startup intro video is disabled. */
export function IntroStage({ children }: { children: React.ReactNode }) {
    return <View style={styles.fill}>{children}</View>
}

const styles = StyleSheet.create({
    fill: { flex: 1 },
})
