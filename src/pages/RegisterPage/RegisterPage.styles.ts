import { theme } from "../../theme/theme"

export const registerStyles = {
    modalHeader: {
        fontSize: "2xl",
        fontWeight: "700",
    },

    label: {
        color: theme.colors.text_gray || "gray.400",
        fontSize: "sm",
        mb: 1,
    },

    input: {
        mb: 3,
    },

    hStack: {
        spacing: 4,
    },

    select: {
        mb: 3,
    },

    registerBtn: {
        w: "100%",
        bg: theme.colors.register_primary_color,
        color: "white",
        _hover: { bg: theme.colors.bg_primary },
    },

    vStack: {
        spacing: 4,
    },
}
