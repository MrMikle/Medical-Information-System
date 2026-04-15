import { theme } from "../../../theme/theme"

export const createInspectionStyles = {
    container: {
        p: 8,
        pt: 4,
        w: "70%",
        mx: "auto",
    },

    pageHeader: {
        fontSize: "4xl",
        fontWeight: "700",
        mb: 6,
    },

    cardHeader: {
        fontSize: "xl",
        color: theme.colors.bg_primary,
        fontWeight: "600",
        mb: 3,
    },

    picked: {
        color: theme.colors.button_primary,
    },

    card: {
        p: 5,
        borderRadius: "md",
        boxShadow: "sm",
        bg: theme.colors.patients_secondary_color,
        mb: 5,
    },

    flexBetween: {
        justify: "space-between",
        align: "center",
        mb: 3,
    },

    label: {
        color: "grey",
        fontSize: "sm",
    },

    input: {
        bg: "white",
    },

    button: {
        bg: theme.colors.button_primary,
        color: "white",
        _hover: { bg: theme.colors.bg_primary },
    },

    secondaryButton: {
        bg: theme.colors.register_secondary_color,
        color: "white",
        _hover: { bg: "gray.400" },
    },
}
