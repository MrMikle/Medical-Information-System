import { theme } from "../../theme/theme"

export const loginStyles = {
    modalHeader: {
        fontSize: "2xl",
        fontWeight: "700",
    },
    label: {
        color: theme.colors.text_gray || "gray.400",
        fontSize: "sm",
        mb: 1,
    },
    passwordLabel: {
        color: theme.colors.text_gray || "gray.400",
        fontSize: "sm",
        mt: 3,
        mb: 1,
    },
    loginBtn: {
        w: "100%",
        bg: theme.colors.login_color,
        color: "white",
        _hover: { bg: theme.colors.bg_primary },
    },
    registerBtn: {
        w: "100%",
        bg: theme.colors.register_secondary_color,
        color: "white",
        _hover: { bg: "gray.400" },
    },
    vStack: {
        spacing: 4,
    },
}
