import { useEffect } from "react"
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
    Spinner,
    VStack,
} from "@chakra-ui/react"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"

import { useProfileQuery, useUpdateProfileMutation } from "../../features/api/auth/authApi"

import { profilePageStyles as styles } from "./ProfilePage.styles"

const schema = z.object({
    name: z.string().min(1, "Введите имя"),
    gender: z.enum(["male", "female"]),
    birthday: z.string().min(1, "Укажите дату рождения"),
    phone: z.string().min(1, "Укажите телефон"),
    email: z.string().email("Некорректный email"),
})

type ProfileForm = z.infer<typeof schema>

const ProfilePage = () => {
    const navigate = useNavigate()

    const { data, isLoading, isError } = useProfileQuery()

    const [updateProfile, { isLoading: isUpdating }] = useUpdateProfileMutation()

    const {
        register,
        handleSubmit,
        control,
        reset,
        formState: { errors },
    } = useForm<ProfileForm>({
        resolver: zodResolver(schema),
    })

    useEffect(() => {
        if (data) {
            reset({
                name: data.name,
                gender: data.gender === "Male" ? "male" : "female",
                birthday: data.birthday.slice(0, 10),
                phone: data.phone,
                email: data.email,
            })
        }
    }, [data, reset])

    const onSubmit = async (formData: ProfileForm) => {
        const payload = {
            ...formData,
            gender: formData.gender === "male" ? "Male" : "Female",
            birthday: new Date(formData.birthday).toISOString(),
            phone: formData.phone.replace(/\D/g, ""),
        }

        try {
            await updateProfile(payload).unwrap()

            alert("Профиль успешно обновлён")
            await navigate(-1)
        } catch (err: any) {
            console.error("Update error:", err)
            alert(err?.data?.message || err?.message || "Ошибка обновления профиля")
        }
    }

    if (isLoading) {
        return (
            <Modal isOpen={true} onClose={() => navigate(-1)} isCentered>
                <ModalOverlay />
                <ModalContent>
                    <ModalBody textAlign="center" p={10}>
                        <Spinner />
                    </ModalBody>
                </ModalContent>
            </Modal>
        )
    }

    if (isError) {
        return (
            <Modal isOpen={true} onClose={() => navigate(-1)} isCentered>
                <ModalOverlay />
                <ModalContent>
                    <ModalBody textAlign="center" p={10}>
                        Ошибка загрузки профиля
                    </ModalBody>
                </ModalContent>
            </Modal>
        )
    }

    return (
        <Modal isOpen={true} onClose={() => navigate(-1)} isCentered size="lg">
            <ModalOverlay />
            <ModalContent>
                <ModalHeader {...styles.pageHeader}>Профиль</ModalHeader>
                <ModalCloseButton />

                <ModalBody pb={6}>
                    <form onSubmit={handleSubmit(onSubmit)}>
                        <VStack {...styles.vStack}>
                            <FormControl isInvalid={!!errors.name}>
                                <FormLabel {...styles.label}>Имя</FormLabel>
                                <Input {...register("name")} {...styles.input} />
                                <FormErrorMessage>{errors.name?.message}</FormErrorMessage>
                            </FormControl>

                            <HStack {...styles.hStack} w="100%">
                                <FormControl isInvalid={!!errors.gender}>
                                    <FormLabel {...styles.label}>Пол</FormLabel>
                                    <Select {...register("gender")} {...styles.select}>
                                        <option value="male">Мужской</option>
                                        <option value="female">Женский</option>
                                    </Select>
                                </FormControl>

                                <FormControl isInvalid={!!errors.birthday}>
                                    <FormLabel {...styles.label}>Дата рождения</FormLabel>
                                    <Input
                                        type="date"
                                        {...register("birthday")}
                                        {...styles.input}
                                    />
                                </FormControl>
                            </HStack>

                            <FormControl isInvalid={!!errors.phone}>
                                <FormLabel {...styles.label}>Телефон</FormLabel>
                                <Controller
                                    name="phone"
                                    control={control}
                                    defaultValue=""
                                    render={({ field }) => (
                                        <Input
                                            as={IMaskInput}
                                            {...field}
                                            mask="+7 (000) 000-00-00"
                                            placeholder="+7 (123) 456-78-90"
                                            overwrite={true}
                                            inputRef={field.ref}
                                            onAccept={(value: string) =>
                                                field.onChange(value || "")
                                            }
                                            {...styles.input}
                                        />
                                    )}
                                />
                                <FormErrorMessage>{errors.phone?.message}</FormErrorMessage>
                            </FormControl>

                            <FormControl isInvalid={!!errors.email}>
                                <FormLabel {...styles.label}>Email</FormLabel>
                                <Input type="email" {...register("email")} {...styles.input} />
                                <FormErrorMessage>{errors.email?.message}</FormErrorMessage>
                            </FormControl>

                            <Button type="submit" isLoading={isUpdating} {...styles.saveBtn}>
                                Сохранить изменения
                            </Button>
                        </VStack>
                    </form>
                </ModalBody>
            </ModalContent>
        </Modal>
    )
}

export default ProfilePage
