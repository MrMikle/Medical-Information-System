import { useForm } from "react-hook-form"
import { useLocation, useNavigate } from "react-router-dom"
import {
    Button,
    FormControl,
    FormErrorMessage,
    FormLabel,
    Input,
    Modal,
    ModalBody,
    ModalCloseButton,
    ModalContent,
    ModalHeader,
    ModalOverlay,
    VStack,
} from "@chakra-ui/react"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"

import { useLoginMutation } from "../../features/api/auth/authApi"

import { loginStyles } from "./LoginPage.styles"

const schema = z.object({
    email: z.string().email("Некорректный email"),
    password: z.string().min(6, "Минимум 6 символов"),
})

type LoginForm = z.infer<typeof schema>

const LoginPage = () => {
    const navigate = useNavigate()
    const location = useLocation()

    const [login, { isLoading }] = useLoginMutation()

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<LoginForm>({
        resolver: zodResolver(schema),
    })

    const onSubmit = async (data: LoginForm) => {
        try {
            await login(data).unwrap()
            await navigate("/")
        } catch (err: any) {
            console.error("Login error", err)
            alert(err?.data?.message || err?.message || "Ошибка авторизации")
        }
    }

    return (
        <Modal isOpen={true} onClose={() => navigate(-1)} isCentered>
            <ModalOverlay />
            <ModalContent>
                <ModalHeader {...loginStyles.modalHeader}>Вход</ModalHeader>
                <ModalCloseButton />

                <ModalBody pb={6}>
                    <form
                        onSubmit={e => {
                            e.preventDefault()
                            void handleSubmit(onSubmit)(e)
                        }}
                    >
                        <VStack {...loginStyles.vStack}>
                            <FormControl isInvalid={!!errors.email}>
                                <FormLabel {...loginStyles.label}>Email</FormLabel>
                                <Input placeholder="name@example.com" {...register("email")} />
                                <FormErrorMessage>{errors.email?.message}</FormErrorMessage>
                            </FormControl>

                            <FormControl isInvalid={!!errors.password}>
                                <FormLabel {...loginStyles.passwordLabel}>Пароль</FormLabel>
                                <Input
                                    placeholder="YourStrongPassword123"
                                    type="password"
                                    {...register("password")}
                                />
                                <FormErrorMessage>{errors.password?.message}</FormErrorMessage>
                            </FormControl>

                            <Button type="submit" isLoading={isLoading} {...loginStyles.loginBtn}>
                                Войти
                            </Button>

                            <Button
                                {...loginStyles.registerBtn}
                                onClick={() =>
                                    navigate("/registration/", { state: { background: location } })
                                }
                            >
                                Регистрация
                            </Button>
                        </VStack>
                    </form>
                </ModalBody>
            </ModalContent>
        </Modal>
    )
}

export default LoginPage
