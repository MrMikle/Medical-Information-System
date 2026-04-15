import React, { useEffect, useState } from "react"
import {
    Box,
    Button,
    Flex,
    FormControl,
    FormErrorMessage,
    FormLabel,
    HStack,
    Input,
    Modal,
    ModalBody,
    ModalCloseButton,
    ModalContent,
    ModalFooter,
    ModalHeader,
    ModalOverlay,
    Radio,
    RadioGroup,
    Select,
    Text,
    Textarea,
} from "@chakra-ui/react"

import { useUpdateInspectionMutation } from "../../../features/api/inspections/inspectionsApi"
import { fetchIcd10 } from "../../../features/dictionary/icd"

import { editInspectionStyles } from "./EditInspectionPage.styles"

type Props = {
    isOpen: boolean
    onClose: () => void
    inspection: any
    onSuccess?: () => void
}

const EditInspectionPage: React.FC<Props> = ({ isOpen, onClose, inspection, onSuccess }) => {
    const [updateInspection, { isLoading: isUpdating }] = useUpdateInspectionMutation()
    const [isInitialized, setIsInitialized] = useState(false)
    const [errors, setErrors] = useState<Record<string, boolean>>({})

    const [icdSearch, setIcdSearch] = useState("")
    const [showIcdDropdown, setShowIcdDropdown] = useState(false)

    const [icdList, setIcdList] = useState<any[]>([])
    const [selectedIcdObj, setSelectedIcdObj] = useState<any>(null)

    const [diagnosisDescription, setDiagnosisDescription] = useState("")

    const [complaints, setComplaints] = useState("")
    const [anamnesis, setAnamnesis] = useState("")
    const [treatment, setTreatment] = useState("")

    const [diagnoses, setDiagnoses] = useState<any[]>([])
    const [diagnosisType, setDiagnosisType] = useState("Main")

    const [conclusion, setConclusion] = useState<"Disease" | "Recovery" | "Death">("Disease")
    const [nextVisit, setNextVisit] = useState("")
    const [deathDate, setDeathDate] = useState("")

    useEffect(() => {
        const timeout = setTimeout(() => {
            void fetchIcd10(icdSearch).then(setIcdList)
        }, 300)

        return () => clearTimeout(timeout)
    }, [icdSearch])

    useEffect(() => {
        if (!isOpen || !inspection || isInitialized) return

        // eslint-disable-next-line react-hooks/set-state-in-effect
        setComplaints(inspection.complaints || "")

        setAnamnesis(inspection.anamnesis || "")

        setTreatment(inspection.treatment || "")

        const diagnosesWithGuid = inspection.diagnoses.map((d: any) => {
            const icdRecord = icdList.find(icd => icd.code === d.code)

            return {
                id: icdRecord?.id || d.id, // GUID из справочника, если нашли
                code: d.code,
                name: d.name,
                description: d.description,
                type: d.type,
            }
        })

        setDiagnoses(diagnosesWithGuid)

        setConclusion(inspection.conclusion || "Disease")

        if (inspection.nextVisitDate) {
            setNextVisit(inspection.nextVisitDate.slice(0, 16))
        }

        if (inspection.deathDate) {
            setDeathDate(inspection.deathDate.slice(0, 16))
        }

        setIsInitialized(true)
    }, [inspection, isOpen, icdList, isInitialized])

    const handleAddDiagnosis = () => {
        if (!selectedIcdObj) return

        setDiagnoses(prev => [
            ...prev,
            {
                id: selectedIcdObj.id,
                code: selectedIcdObj.code,
                name: selectedIcdObj.name,
                description: diagnosisDescription,
                type: diagnosisType,
            },
        ])

        setErrors(prev => ({
            ...prev,
            diagnoses: false,
            mainDiagnosis: false,
            multipleMain: false,
        }))

        setDiagnosisDescription("")
        setSelectedIcdObj(null)
        setIcdSearch("")
    }

    const handleSubmit = async () => {
        const newErrors: Record<string, boolean> = {}

        if (!complaints) newErrors.complaints = true
        if (!anamnesis) newErrors.anamnesis = true
        if (!treatment) newErrors.treatment = true
        if (!diagnoses.length) newErrors.diagnoses = true
        const mainCount = diagnoses.filter(d => d.type === "Main").length
        if (mainCount === 0) {
            newErrors.mainDiagnosis = true
        }
        if (mainCount > 1) {
            newErrors.multipleMain = true
        }
        if (conclusion === "Disease" && !nextVisit) {
            newErrors.nextVisit = true
        }

        if (conclusion === "Death" && !deathDate) {
            newErrors.deathDate = true
        }

        setErrors(newErrors)
        if (Object.keys(newErrors).length > 0) return

        const payload = {
            anamnesis,
            complaints,
            treatment,
            conclusion,
            nextVisitDate: conclusion === "Disease" ? new Date(nextVisit).toISOString() : null,
            deathDate: conclusion === "Death" ? new Date(deathDate).toISOString() : null,
            diagnoses: diagnoses.map(d => ({
                icdDiagnosisId: d.id,
                description: d.description,
                type: d.type,
            })),
        }

        try {
            await updateInspection({
                id: inspection.id,
                data: payload,
            }).unwrap()

            onClose()
            setIsInitialized(false)

            onSuccess?.()
        } catch (err: any) {
            console.error(err)

            alert(err?.data?.message || err?.message || "Ошибка при редактировании осмотра")
        }
    }

    const handleClose = () => {
        setIsInitialized(false)
        onClose()
    }

    return (
        <Modal isOpen={isOpen} size="4xl" onClose={handleClose}>
            <ModalOverlay />
            <ModalContent key={inspection.id}>
                <ModalHeader {...editInspectionStyles.pageHeader}>
                    Редактирование осмотра
                </ModalHeader>
                <ModalCloseButton />

                <ModalBody>
                    <FormControl isInvalid={errors.complaints} {...editInspectionStyles.card}>
                        <Text {...editInspectionStyles.cardHeader}>Жалобы</Text>
                        <Textarea
                            bg="white"
                            value={complaints}
                            onChange={e => {
                                setComplaints(e.target.value)
                                setErrors(p => ({ ...p, complaints: false }))
                            }}
                        />
                        <FormErrorMessage>Введите жалобы</FormErrorMessage>
                    </FormControl>

                    <FormControl isInvalid={errors.anamnesis} {...editInspectionStyles.card}>
                        <Text {...editInspectionStyles.cardHeader}>Анамнез заболевания</Text>
                        <Textarea
                            bg="white"
                            value={anamnesis}
                            onChange={e => {
                                setAnamnesis(e.target.value)
                                setErrors(p => ({ ...p, anamnesis: false }))
                            }}
                        />
                        <FormErrorMessage>Введите анамнез</FormErrorMessage>
                    </FormControl>

                    <FormControl isInvalid={errors.treatment} {...editInspectionStyles.card}>
                        <Text {...editInspectionStyles.cardHeader}>Рекомендации по лечению</Text>
                        <Textarea
                            bg="white"
                            value={treatment}
                            onChange={e => {
                                setTreatment(e.target.value)
                                setErrors(p => ({ ...p, treatment: false }))
                            }}
                        />
                        <FormErrorMessage>Введите рекомендации по лечению</FormErrorMessage>
                    </FormControl>

                    <FormControl
                        isInvalid={errors.diagnoses || errors.mainDiagnosis || errors.multipleMain}
                    >
                        <Box {...editInspectionStyles.card}>
                            <Text {...editInspectionStyles.cardHeader}>Диагнозы</Text>

                            <Box>
                                {diagnoses.map((d, index) => (
                                    <Flex
                                        key={index}
                                        justify="space-between"
                                        mb={2}
                                        align="flex-start"
                                    >
                                        <Box>
                                            <Text fontWeight="600">
                                                ({d.code}) {d.name}
                                            </Text>

                                            <Text fontSize="sm" color="gray.500">
                                                Тип в осмотре:{" "}
                                                {d.type === "Main"
                                                    ? "Основной"
                                                    : d.type === "Concomitant"
                                                      ? "Сопутствующий"
                                                      : "Осложнение"}
                                                <br />
                                                Расшифровка: {d.description || "-"}
                                            </Text>
                                        </Box>

                                        <Button
                                            size="xs"
                                            onClick={() =>
                                                setDiagnoses(prev =>
                                                    prev.filter((_, i) => i !== index)
                                                )
                                            }
                                        >
                                            Удалить
                                        </Button>
                                    </Flex>
                                ))}
                            </Box>

                            <FormControl mb={3}>
                                <FormLabel {...editInspectionStyles.label}>Болезни</FormLabel>
                                <Box position="relative">
                                    <Input
                                        placeholder="Введите болезнь..."
                                        value={icdSearch}
                                        onChange={e => {
                                            setIcdSearch(e.target.value)
                                            setShowIcdDropdown(true)
                                        }}
                                        onFocus={() => setShowIcdDropdown(true)}
                                        onBlur={() => {
                                            setTimeout(() => setShowIcdDropdown(false), 100)
                                        }}
                                        {...editInspectionStyles.input}
                                    />

                                    {showIcdDropdown && icdList.length > 0 && (
                                        <Box
                                            position="absolute"
                                            top="100%"
                                            left="0"
                                            right="0"
                                            bg="white"
                                            border="1px solid #E2E8F0"
                                            borderRadius="md"
                                            maxH="200px"
                                            overflowY="auto"
                                            zIndex={10}
                                        >
                                            {icdList.map(i => (
                                                <Box
                                                    key={i.id}
                                                    px={3}
                                                    py={2}
                                                    cursor="pointer"
                                                    _hover={{ bg: "gray.100" }}
                                                    onClick={() => {
                                                        setSelectedIcdObj(i)
                                                        setIcdSearch(`(${i.code}) ${i.name}`)
                                                        setShowIcdDropdown(false)
                                                        setErrors(prev => ({
                                                            ...prev,
                                                            diagnoses: false,
                                                        }))
                                                    }}
                                                >
                                                    ({i.code}) {i.name}
                                                </Box>
                                            ))}
                                        </Box>
                                    )}
                                </Box>
                            </FormControl>

                            <Textarea
                                bg="white"
                                placeholder="Описание"
                                mb={3}
                                value={diagnosisDescription}
                                onChange={e => setDiagnosisDescription(e.target.value)}
                            />

                            <FormControl>
                                <FormLabel {...editInspectionStyles.label}>
                                    Тип диагноза в осмотре
                                </FormLabel>

                                <RadioGroup
                                    value={diagnosisType}
                                    onChange={val => {
                                        setDiagnosisType(val)
                                        setErrors(prev => ({ ...prev, mainDiagnosis: false }))
                                    }}
                                >
                                    <HStack gap="4">
                                        <Radio value="Main">Основной</Radio>
                                        <Radio value="Concomitant">Сопутствующий</Radio>
                                        <Radio value="Complication">Осложнение</Radio>
                                    </HStack>
                                </RadioGroup>
                            </FormControl>

                            <Button
                                mt={3}
                                {...editInspectionStyles.button}
                                onClick={handleAddDiagnosis}
                            >
                                + Добавить диагноз
                            </Button>

                            {errors.diagnoses && (
                                <FormErrorMessage>Добавьте хотя бы один диагноз</FormErrorMessage>
                            )}

                            {errors.mainDiagnosis && (
                                <FormErrorMessage>Нужен основной диагноз</FormErrorMessage>
                            )}

                            {errors.multipleMain && (
                                <FormErrorMessage>
                                    Может быть только один основной диагноз
                                </FormErrorMessage>
                            )}
                        </Box>
                    </FormControl>

                    <FormControl
                        isInvalid={
                            (conclusion === "Disease" && !nextVisit && errors.treatment) ||
                            (conclusion === "Death" && !deathDate && errors.treatment)
                        }
                        {...editInspectionStyles.card}
                    >
                        <Text {...editInspectionStyles.cardHeader}>Заключение</Text>

                        <Flex gap="5">
                            <FormControl w="40%">
                                <FormLabel {...editInspectionStyles.label}>Заключение</FormLabel>

                                <Select
                                    bg="white"
                                    value={conclusion}
                                    onChange={e =>
                                        setConclusion(
                                            e.target.value as "Disease" | "Recovery" | "Death"
                                        )
                                    }
                                >
                                    <option value="Disease">Болезнь</option>
                                    <option value="Recovery">Выздоровление</option>
                                    <option value="Death">Смерть</option>
                                </Select>
                                <FormErrorMessage>
                                    У пациента уже есть осмотр с заключением &quot;Смерть&quot;
                                </FormErrorMessage>
                            </FormControl>

                            {conclusion === "Disease" && (
                                <FormControl isInvalid={errors.nextVisit} w="40%">
                                    <FormLabel {...editInspectionStyles.label}>
                                        Следующий визит
                                    </FormLabel>
                                    <Input
                                        type="datetime-local"
                                        value={nextVisit}
                                        onChange={e => setNextVisit(e.target.value)}
                                        bg="white"
                                    />
                                    <FormErrorMessage>Укажите дату визита</FormErrorMessage>
                                </FormControl>
                            )}

                            {conclusion === "Death" && (
                                <FormControl isInvalid={errors.deathDate} w="40%">
                                    <FormLabel {...editInspectionStyles.label}>
                                        Дата смерти
                                    </FormLabel>
                                    <Input
                                        type="datetime-local"
                                        value={deathDate}
                                        onChange={e => setDeathDate(e.target.value)}
                                        bg="white"
                                    />
                                    <FormErrorMessage>Укажите дату смерти</FormErrorMessage>
                                </FormControl>
                            )}
                        </Flex>
                    </FormControl>
                </ModalBody>

                <ModalFooter justifyContent="center">
                    <Flex gap={3} w="40%" minW="250px" justifySelf="center">
                        <Button
                            {...editInspectionStyles.button}
                            flex="0 0 65%"
                            onClick={handleSubmit}
                            isLoading={isUpdating}
                        >
                            Сохранить изменения
                        </Button>
                        <Button
                            {...editInspectionStyles.secondaryButton}
                            flex="0 0 35%"
                            onClick={handleClose}
                        >
                            Отмена
                        </Button>
                    </Flex>
                </ModalFooter>
            </ModalContent>
        </Modal>
    )
}

export default EditInspectionPage
