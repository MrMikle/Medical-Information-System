import React from "react"
import { useForm } from "react-hook-form"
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

import type { CreatePatientDto } from "../../features/api/patients/patientsApi"
import { useCreatePatientMutation } from "../../features/api/patients/patientsApi"

import { createPatientStyles } from "./CreatePatient.styles"

type CreatePatientForm = {
    name: string
    gender: "male" | "female"
    birthday: string
}

type CreatePatientProps = {
    isOpen: boolean
    onClose: () => void
}

const CreatePatient: React.FC<CreatePatientProps> = ({ isOpen, onClose }) => {
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<CreatePatientForm>({
        defaultValues: {
            name: "",
            gender: "male",
            birthday: "",
        },
    })

    const [createPatient, { isLoading }] = useCreatePatientMutation()

    const onSubmit = async (data: CreatePatientForm) => {
        try {
            const payload: CreatePatientDto = {
                name: data.name,
                gender: data.gender === "male" ? "Male" : "Female",
                birthday: new Date(data.birthday).toISOString(),
            }

            await createPatient(payload).unwrap()

            alert("Пациент зарегистрирован")
            reset()
            onClose()
        } catch (err: any) {
            console.error("Patient create error:", err)
            alert(err?.data?.message || err?.message || "Ошибка при регистрации пациента")
        }
    }

    return (
        <Modal isOpen={isOpen} onClose={onClose} isCentered size="lg">
            <ModalOverlay />
            <ModalContent p={4}>
                <ModalHeader {...createPatientStyles.modalHeader}>Регистрация пациента</ModalHeader>
                <ModalCloseButton />
                <ModalBody>
                    <form onSubmit={handleSubmit(onSubmit)}>
                        <VStack {...createPatientStyles.vStack}>
                            <FormControl isInvalid={!!errors.name}>
                                <FormLabel {...createPatientStyles.label}>ФИО</FormLabel>
                                <Input
                                    placeholder="Иванов Иван Иванович"
                                    {...register("name", { required: "Введите ФИО" })}
                                    {...createPatientStyles.input}
                                />
                                {errors.name && (
                                    <FormErrorMessage>{errors.name.message}</FormErrorMessage>
                                )}
                            </FormControl>

                            <HStack {...createPatientStyles.hStack} w="100%" spacing={4}>
                                <FormControl isInvalid={!!errors.gender}>
                                    <FormLabel {...createPatientStyles.label}>Пол</FormLabel>
                                    <Select {...register("gender", { required: "Выберите пол" })}>
                                        <option value="male">Мужской</option>
                                        <option value="female">Женский</option>
                                    </Select>
                                    {errors.gender && (
                                        <FormErrorMessage>{errors.gender.message}</FormErrorMessage>
                                    )}
                                </FormControl>

                                <FormControl isInvalid={!!errors.birthday}>
                                    <FormLabel {...createPatientStyles.label}>
                                        Дата рождения
                                    </FormLabel>
                                    <Input
                                        type="date"
                                        {...register("birthday", { required: "Выберите дату" })}
                                    />
                                    {errors.birthday && (
                                        <FormErrorMessage>
                                            {errors.birthday.message}
                                        </FormErrorMessage>
                                    )}
                                </FormControl>
                            </HStack>

                            <Button
                                type="submit"
                                isLoading={isLoading}
                                {...createPatientStyles.button}
                            >
                                Зарегистрировать
                            </Button>
                        </VStack>
                    </form>
                </ModalBody>
            </ModalContent>
        </Modal>
    )
}

export default CreatePatient
