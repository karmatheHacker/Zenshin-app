import { cn } from "@/components/ui/core/styling"
import { Text } from "@/components/ui/text/text"
import { useProfileAvatar } from "@/lib/account/profile-picture"
import { useTr } from "@/lib/app-language"
import { usePalette, useThemeColors } from "@/lib/theme/appearance"
import { profileHeadOpens } from "@/lib/nav/more-panel"
import { useCurrentUser } from "@/main/_hooks/use-server-status"
import { Image } from "expo-image"
import ChevronRight from "lucide-react-native/icons/chevron-right"
import UserRound from "lucide-react-native/icons/user-round"
import React from "react"
import { Pressable, View } from "react-native"

/*
 * The top of the More panel: AniList avatar and name (without AniList a neutral avatar and "Sign in to AniList").
 */
export function MoreProfileHead({ onPress }: {
    onPress: () => void
}) {
    const t = useTr()
    const light = usePalette().mode === "light"
    const colors = useThemeColors()
    const user = useCurrentUser()
    const signIn = profileHeadOpens(user) === "anilist-sign-in"
    const viewer = user && !user.isSimulated ? user.viewer : undefined
    const name = viewer?.name?.trim()
    const title = name || t("Sign in to AniList", "Bei AniList anmelden")
    const avatar = useProfileAvatar((name && (viewer?.avatar?.medium || viewer?.avatar?.large)) || null)
    return (
        <View>
            <Pressable
                accessibilityRole="button"
                accessibilityLabel={title}
                accessibilityHint={signIn ? t("Opens the AniList sign-in", "Öffnet die AniList-Anmeldung") : t("Opens your AniList accounts", "Öffnet deine AniList-Konten")}
                onPress={onPress}
                className="min-h-16 flex-row items-center gap-3 rounded-[16px] py-2 pl-2 pr-2.5 active:bg-subtle-highlight"
            >
                {avatar
                    ? <Image source={avatar} accessibilityIgnoresInvertColors style={{ width: 44, height: 44, borderRadius: 22 }} contentFit="cover" />
                    : (
                        <View className="h-11 w-11 items-center justify-center rounded-full border border-nav-line bg-subtle">
                            <UserRound size={22} color={light ? colors.smTextMuted : "rgba(255,255,255,0.78)"} />
                        </View>
                    )}
                <View className="min-w-0 flex-1 gap-0.5">
                    <Text numberOfLines={1} className={cn("text-[15.5px] font-semibold tracking-[0.1px]", light ? "text-sm-text" : "text-white/95")}>{title}</Text>
                </View>
                <ChevronRight size={18} color={light ? colors.muted : "rgba(255,255,255,0.45)"} />
            </Pressable>
            <View pointerEvents="none" className="mx-2.5 my-1 h-px bg-nav-line" />
        </View>
    )
}
