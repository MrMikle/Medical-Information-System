import { theme } from "../../theme/theme"

export const createPatientStyles = {
    modalHeader: {
        fontSize: "2xl",
        fontWeight: "700",
        pt: 0,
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
        mb: 3,
    },
    button: {
        w: "100%",
        bg: theme.colors.button_primary,
        color: "white",
        _hover: { bg: theme.colors.bg_primary },
    },
    vStack: {
        spacing: 4,
    },
}
