import { theme } from "../../theme/theme"

export const profilePageStyles = {
    pageContainer: {
        maxW: "500px",
        mx: "auto",
        mt: 10,
        p: 6,
        borderRadius: "xl",
        boxShadow: "lg",
        bg: "white",
    },

    pageHeader: {
        fontSize: "2xl",
        fontWeight: "700",
        mb: 0,
    },

    label: {
        color: theme.colors.text_gray || "gray.400",
        fontSize: "sm",
        mb: 1,
    },

    input: {
        mb: 3,
    },

    select: {
        mb: 3,
    },

    vStack: {
        spacing: 4,
        align: "stretch",
    },

    hStack: {
        spacing: 4,
    },

    saveBtn: {
        w: "100%",
        bg: theme.colors.register_primary_color,
        color: "white",
        _hover: { bg: "gray.400" },
    },
}
