import { theme } from "../../theme/theme"

export const ReportsPageStyles = {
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

    filterHeader: {
        fontSize: "2xl",
        fontWeight: "600",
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

    createButton: {
        bg: theme.colors.button_primary,
        color: "white",
        _hover: { bg: theme.colors.bg_primary },
    },

    tableWrapper: {
        mt: 8,
        bg: "white",
        borderRadius: "xl",
        boxShadow: "md",
        overflow: "hidden",
    },

    table: {
        variant: "simple",
    },

    th: {
        fontSize: "md",
        fontWeight: "700",
        bg: theme.colors.patients_secondary_color,
        textTransform: "none",
        py: 4,
    },

    td: {
        fontSize: "md",
        py: 4,
    },

    summaryRow: {
        bg: "gray.100",
        fontWeight: "700",
    },

    patientCell: {
        fontWeight: "600",
    },

    subText: {
        fontSize: "sm",
        color: "gray.500",
    },
}
