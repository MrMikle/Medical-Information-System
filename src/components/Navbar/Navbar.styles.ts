import { theme } from "../../theme/theme"

export const navbarStyles = {
    container: {
        bg: theme.colors.bg_primary,
        h: "4em",
        w: "100%",
        px: 4,
        display: "flex",
        alignItems: "center",
    },
    logoFlex: {
        display: "flex",
        flexDirection: "row",
        gap: "75px",
        alignItems: "center",
        marginLeft: "25px",
    },
    title: {
        color: "white",
        fontSize: "xl",
    },
    subtitle: {
        color: "white",
        fontSize: "xl",
        fontWeight: "bold",
        alignSelf: "flex-end",
    },
    button: {
        variant: "ghost",
        color: "white",
        border: "2px solid transparent",
        borderRadius: "md",
        transition: "border 0.3s ease",
        _hover: { borderColor: "white" },
    },
    logo: {
        boxSize: "30px",
        fill: "white",
    },
    navLink: {
        color: "white",
        fontWeight: "medium",
        fontSize: "md",
        cursor: "pointer",
        transition: "all 0.2s ease",
        _hover: {
            color: "#80c7ff",
        },
    },
}
