import { theme } from "../../../theme/theme"

export const inspectionDetailsStyles = {
    container: {
        p: 8,
        pt: 4,
        w: "70%",
        mx: "auto",
    },

    card: {
        p: 3,
        borderRadius: "md",
        boxShadow: "sm",
        bg: theme.colors.patients_secondary_color,
        mb: 4,
    },

    cardHeader: {
        fontSize: "xl",
        color: theme.colors.bg_primary,
        fontWeight: "600",
    },

    grayText: {
        color: "gray.500",
        fontSize: "sm",
    },

    link: {
        color: theme.colors.button_primary,
        cursor: "pointer",
        fontSize: "sm",
    },

    button: {
        bg: theme.colors.button_primary,
        color: "white",
        _hover: { bg: theme.colors.bg_primary },
    },
}
