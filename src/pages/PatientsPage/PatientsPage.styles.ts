import { theme } from "../../theme/theme"

export const patientsStyles = {
    container: {
        p: 8,
        w: "80%",
        mx: "auto",
    },

    pageHeader: {
        fontSize: "4xl",
        fontWeight: "700",
        mb: 0,
    },

    createButton: {
        bg: theme.colors.button_primary,
        color: "white",
        _hover: { bg: theme.colors.bg_primary },
    },

    filterBlock: {
        w: "100%",
        bg: theme.colors.patients_secondary_color,
        borderRadius: "md",
        mb: 6,
        p: 6,
        pt: 3,
    },

    grid: {
        templateColumns: {
            base: "1fr",
            "2xl": "1fr 1fr",
        },
        gap: 5,
    },

    card: {
        p: 4,
        borderRadius: "md",
        boxShadow: "sm",
        bg: theme.colors.patients_secondary_color,
    },

    pagination: {
        mt: 8,
        justify: "center",
        gap: 2,
    },

    secondaryText: {
        color: "grey",
        fontWeight: "400",
    },
}
