import { theme } from "../../theme/theme"

export const ConsultationsPageStyles = {
    container: {
        p: 8,
        w: "80%",
        mx: "auto",
    },

    pageHeader: {
        fontSize: "4xl",
        fontWeight: "700",
        mb: 4,
        mx: 4,
    },

    BoxHeaders: {
        justify: "space-between",
        mx: 4,
        align: "center",
        mb: 2,
    },

    DateBox: {
        bg: "#8381a6",
        p: 0.5,
        px: 2,
        borderRadius: "sm",
    },

    pageSubTitle: {
        fontSize: "2xl",
        fontWeight: "500",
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

    secondaryText: {
        color: "grey",
        fontWeight: "400",
    },

    extraButton: {
        fontSize: "15px",
        bg: "transparent",
        color: theme.colors.button_primary,
        p: 1,
        _hover: { bg: "transparent", color: theme.colors.bg_primary },
    },

    grid: {
        templateColumns: {
            base: "1fr",
            "2xl": "1fr 1fr",
        },
        gap: 4,
    },

    card: {
        p: 5,
        borderRadius: "md",
        boxShadow: "sm",
        bg: theme.colors.patients_secondary_color,
    },

    label: {
        color: "grey",
        fontSize: "sm",
    },

    pagination: {
        mt: 8,
        justify: "center",
        gap: 2,
    },
}
