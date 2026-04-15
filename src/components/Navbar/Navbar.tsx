import React, { useEffect, useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { ChevronDownIcon } from "@chakra-ui/icons"
import {
    Box,
    Button,
    Flex,
    Image,
    Link,
    Menu,
    MenuButton,
    MenuItem,
    MenuList,
    Spacer,
    Text,
} from "@chakra-ui/react"

import skullIcon from "../../assets/skull.svg"
import { useLogoutMutation, useProfileQuery } from "../../features/api/auth/authApi"

import { navbarStyles } from "./Navbar.styles"

const Navbar: React.FC = () => {
    const navigate = useNavigate()
    const location = useLocation()
    const [hasToken, setHasToken] = useState(!!localStorage.getItem("token"))
    const { data: user } = useProfileQuery(undefined, {
        skip: !hasToken,
    })

    const [logout] = useLogoutMutation()

    useEffect(() => {
        const checkToken = () => {
            setHasToken(!!localStorage.getItem("token"))
        }

        checkToken()

        window.addEventListener("focus", checkToken)

        window.addEventListener("token-changed", checkToken)

        return () => {
            window.removeEventListener("focus", checkToken)
            window.removeEventListener("token-changed", checkToken)
        }
    }, [])

    const handleLogout = async () => {
        try {
            await logout().unwrap()
            setHasToken(false)
            await navigate("/")
        } catch (err) {
            console.error("Logout error:", err)
        }
    }

    return (
        <Box {...navbarStyles.container}>
            <Flex flexDirection="row" gap="75px" alignItems="center" marginLeft="25px">
                <Image src={skullIcon} alt="skull" {...navbarStyles.logo} />
                <Flex flexDirection="column" cursor="pointer" onClick={() => navigate("/")}>
                    <Text {...navbarStyles.title}>Try not to</Text>
                    <Text {...navbarStyles.subtitle}>DIE</Text>
                </Flex>

                {user && (
                    <Flex gap="20px" ml="50px" alignItems="center">
                        <Link onClick={() => navigate("/patients")} {...navbarStyles.navLink}>
                            Пациенты
                        </Link>
                        <Link onClick={() => navigate("/consultations")} {...navbarStyles.navLink}>
                            Консультации
                        </Link>
                        <Link onClick={() => navigate("/reports")} {...navbarStyles.navLink}>
                            Отчеты и статистика
                        </Link>
                    </Flex>
                )}
            </Flex>

            <Spacer />

            {!user ? (
                <Button
                    {...navbarStyles.button}
                    onClick={() => navigate("/login/", { state: { background: location } })}
                >
                    Вход
                </Button>
            ) : (
                <Menu>
                    {({ isOpen }) => (
                        <>
                            <MenuButton
                                as={Button}
                                {...navbarStyles.button}
                                maxW="250px"
                                rightIcon={
                                    <ChevronDownIcon
                                        transition="transform 0.2s"
                                        transform={isOpen ? "rotate(180deg)" : "rotate(0deg)"}
                                    />
                                }
                                _active={{ bg: "transparent" }}
                            >
                                <Text isTruncated>{user.name}</Text>
                            </MenuButton>

                            <MenuList>
                                <MenuItem
                                    onClick={() =>
                                        navigate("/profile", { state: { background: location } })
                                    }
                                >
                                    Профиль
                                </MenuItem>
                                <MenuItem onClick={handleLogout}>Выход</MenuItem>
                            </MenuList>
                        </>
                    )}
                </Menu>
            )}
        </Box>
    )
}

export default Navbar
