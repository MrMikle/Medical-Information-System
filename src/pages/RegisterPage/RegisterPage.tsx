import { useEffect, useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { IMaskInput } from "react-imask"
import { useNavigate } from "react-router-dom"
import {
    Button,
    FormControl,
    FormErrorMessage,
    FormLabel,
    HStack,
    Input,
    Modal,
    ModalBody,
    ModalCloseButton,
    ModalContent,
    ModalHeader,
    ModalOverlay,
    Select,
    VStack,
} from "@chakra-ui/react"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"

import { useRegisterMutation } from "../../features/api/auth/authApi"
import type { Speciality } from "../../features/dictionary/specialities"
import { fetchSpecialties } from "../../features/dictionary/specialities"

import { registerStyles } from "./RegisterPage.styles"

const schema = z.object({
    name: z.string().min(1, "Введите имя"),
    gender: z.enum(["male", "female"]),
    birthday: z.string().min(1, "Укажите дату рождения"),
    phone: z.string().min(1, "Укажите телефон"),
    speciality: z.string().min(1, "Выберите специальность"),
    email: z.string().email("Некорректный email"),
    password: z.string().min(6, "Минимум 6 символов"),
})

type RegisterForm = z.infer<typeof schema>

const RegisterPage = () => {
    const navigate = useNavigate()

    const [specialties, setSpecialties] = useState<Speciality[]>([])

    useEffect(() => {
        const loadSpecialties = async () => {
            const data = await fetchSpecialties()
            setSpecialties(data)
        }
        void loadSpecialties()
    }, [])

    const [registerUser, { isLoading }] = useRegisterMutation()

    const {
        register,
        handleSubmit,
        control,
        formState: { errors },
    } = useForm<RegisterForm>({
        resolver: zodResolver(schema),
        mode: "onBlur",
    })

    const onSubmit = async (data: RegisterForm) => {
        const payload = {
            ...data,
            gender: data.gender === "male" ? "Male" : "Female",
            birthday: new Date(data.birthday).toISOString(),
            phone: data.phone.replace(/\D/g, ""),
            speciality: data.speciality,
        }

        try {
            const res = await registerUser(payload).unwrap()

            localStorage.setItem("token", res.token)

            await navigate("/")
        } catch (err: any) {
            console.error(err)
            alert(err?.data?.message || err?.message || "Ошибка регистрации")
        }
    }

    return (
        <Modal isOpen={true} onClose={() => navigate(-1)} isCentered size="lg">
            <ModalOverlay />
            <ModalContent>
                <ModalHeader {...registerStyles.modalHeader}>Регистрация</ModalHeader>
                <ModalCloseButton />

                <ModalBody pb={6}>
                    <form onSubmit={handleSubmit(onSubmit)}>
                        <VStack {...registerStyles.vStack}>
                            <FormControl isInvalid={!!errors.name}>
                                <FormLabel {...registerStyles.label}>Имя</FormLabel>
                                <Input
                                    placeholder="Иванов Иван Иванович"
                                    {...registerStyles.input}
                                    {...register("name")}
                                />
                                {errors.name && (
                                    <FormErrorMessage>{errors.name.message}</FormErrorMessage>
                                )}
                            </FormControl>

                            <HStack {...registerStyles.hStack} w="100%">
                                <FormControl isInvalid={!!errors.gender}>
                                    <FormLabel {...registerStyles.label}>Пол</FormLabel>
                                    <Select
                                        defaultValue="male"
                                        {...registerStyles.select}
                                        {...register("gender")}
                                    >
                                        <option value="male">Мужской</option>
                                        <option value="female">Женский</option>
                                    </Select>
                                    {errors.gender && (
                                        <FormErrorMessage>{errors.gender.message}</FormErrorMessage>
                                    )}
                                </FormControl>

                                <FormControl isInvalid={!!errors.birthday}>
                                    <FormLabel {...registerStyles.label}>Дата рождения</FormLabel>
                                    <Input
                                        type="date"
                                        {...registerStyles.input}
                                        {...register("birthday")}
                                    />
                                    {errors.birthday && (
                                        <FormErrorMessage>
                                            {errors.birthday.message}
                                        </FormErrorMessage>
                                    )}
                                </FormControl>
                            </HStack>

                            <FormControl isInvalid={!!errors.phone}>
                                <FormLabel {...registerStyles.label}>Телефон</FormLabel>
                                <Controller
                                    name="phone"
                                    control={control}
                                    defaultValue=""
                                    render={({ field }) => (
                                        <Input
                                            as={IMaskInput}
                                            {...field}
                                            mask="+7 (000) 000-00-00"
                                            placeholder="+7 (123) 456 78-90"
                                            overwrite={true}
                                            inputRef={field.ref}
                                            onAccept={(value: string) =>
                                                field.onChange(value || "")
                                            }
                                            {...registerStyles.input}
                                        />
                                    )}
                                />
                                {errors.phone && (
                                    <FormErrorMessage>{errors.phone.message}</FormErrorMessage>
                                )}
                            </FormControl>

                            <FormControl isInvalid={!!errors.speciality}>
                                <FormLabel {...registerStyles.label}>Специальность</FormLabel>
                                <Select
                                    maxH="100px"
                                    overflowY="auto"
                                    placeholder="Выберите специальность"
                                    {...register("speciality")}
                                    {...registerStyles.select}
                                >
                                    {specialties.map(s => (
                                        <option key={s.id} value={s.id}>
                                            {s.name}
                                        </option>
                                    ))}
                                </Select>
                                {errors.speciality && (
                                    <FormErrorMessage>{errors.speciality.message}</FormErrorMessage>
                                )}
                            </FormControl>

                            <FormControl isInvalid={!!errors.email}>
                                <FormLabel {...registerStyles.label}>Email</FormLabel>
                                <Input
                                    placeholder="name@example.com"
                                    {...registerStyles.input}
                                    {...register("email")}
                                />
                                {errors.email && (
                                    <FormErrorMessage>{errors.email.message}</FormErrorMessage>
                                )}
                            </FormControl>

                            <FormControl isInvalid={!!errors.password}>
                                <FormLabel {...registerStyles.label}>Пароль</FormLabel>
                                <Input
                                    placeholder="YourStrongPassword123"
                                    type="password"
                                    {...registerStyles.input}
                                    {...register("password")}
                                />
                                {errors.password && (
                                    <FormErrorMessage>{errors.password.message}</FormErrorMessage>
                                )}
                            </FormControl>

                            <Button
                                type="submit"
                                isLoading={isLoading}
                                {...registerStyles.registerBtn}
                            >
                                Зарегистрироваться
                            </Button>
                        </VStack>
                    </form>
                </ModalBody>
            </ModalContent>
        </Modal>
    )
}

export default RegisterPage
