import React, { useEffect, useState } from "react"
import { FaMars, FaVenus } from "react-icons/fa"
import { useLocation, useNavigate } from "react-router-dom"
import {
    Box,
    Button,
    Flex,
    FormControl,
    FormErrorMessage,
    FormLabel,
    HStack,
    Icon,
    Input,
    Radio,
    RadioGroup,
    Select,
    Switch,
    Text,
    Textarea,
} from "@chakra-ui/react"

import {
    useCreateInspectionMutation,
    useLazySearchInspectionsQuery,
} from "../../../features/api/inspections/inspectionsApi"
import { useGetPatientByIdQuery } from "../../../features/api/patients/patientsApi"
import { fetchIcd10, type IcdRecord } from "../../../features/dictionary/icd"
import { fetchSpecialties, type Speciality } from "../../../features/dictionary/specialities"

import { createInspectionStyles } from "./CreateInspectionPage.styles"

const CreateInspectionPage: React.FC = () => {
    const location = useLocation()
    const navigate = useNavigate()

    const [errors, setErrors] = useState<Record<string, boolean>>({})

    const state = location.state as {
        patientId: string
        isRepeat?: boolean
        previousInspectionId?: string | null
        hasDeathInspection?: boolean
    }

    const hasDeathInspection = state?.hasDeathInspection ?? false

    const patientId = state?.patientId

    const [isRepeat, setIsRepeat] = useState(state?.isRepeat ?? false)
    const [selectedPreviousInspection, setSelectedPreviousInspection] = useState("")
    const previousInspectionId = state?.previousInspectionId ?? null
    const [showDropdown, setShowDropdown] = useState(false)
    const [isOptionSelected, setIsOptionSelected] = useState(false)
    const [date, setDate] = useState("")
    const [complaints, setComplaints] = useState("")
    const [anamnesis, setAnamnesis] = useState("")
    const [treatment, setTreatment] = useState("")
    const [needConsultation, setNeedConsultation] = useState(false)
    const [specialties, setSpecialties] = useState<Speciality[]>([])
    const [selectedSpeciality, setSelectedSpeciality] = useState("")
    const [icdList, setIcdList] = useState<IcdRecord[]>([])
    const [diagnosisType, setDiagnosisType] = useState("Main")
    const [diagnoses, setDiagnoses] = useState<any[]>([])
    const [consultations, setConsultations] = useState<any[]>([])
    const [conclusion, setConclusion] = useState<"Disease" | "Recovery" | "Death">("Disease")
    const [nextVisit, setNextVisit] = useState("")
    const [deathDate, setDeathDate] = useState("")
    const [diagnosisDescription, setDiagnosisDescription] = useState("")
    const [consultationsErrorText, setConsultationsErrorText] = useState("")
    const [selectedIcdObj, setSelectedIcdObj] = useState<IcdRecord | null>(null)
    const [icdSearch, setIcdSearch] = useState("")
    const [showIcdDropdown, setShowIcdDropdown] = useState(false)
    const [consultationComment, setConsultationComment] = useState("")
    const [searchValue, setSearchValue] = useState("")
    const [filteredResults, setFilteredResults] = useState<any[]>([])

    const { data: patient } = useGetPatientByIdQuery(patientId ?? "", {
        skip: !patientId,
    })
    const [createInspection] = useCreateInspectionMutation()
    const [triggerSearchInspections] = useLazySearchInspectionsQuery()

    useEffect(() => {
        if (!isRepeat || !previousInspectionId || !patientId) return

        void triggerSearchInspections({ patientId })
            .unwrap()
            .then(res => {
                const found = res?.find(i => i.id === previousInspectionId)

                if (found) {
                    const d = new Date(found.date)

                    const formatted =
                        `${String(d.getDate()).padStart(2, "0")}.` +
                        `${String(d.getMonth() + 1).padStart(2, "0")}.` +
                        `${d.getFullYear()} ` +
                        `${String(d.getHours()).padStart(2, "0")}:` +
                        `${String(d.getMinutes()).padStart(2, "0")}`

                    setSelectedPreviousInspection(found.id)
                    setSearchValue(`${formatted} ${found.diagnosis.code} - ${found.diagnosis.name}`)
                    setIsOptionSelected(true)
                }
            })
    }, [isRepeat, previousInspectionId, patientId, triggerSearchInspections])

    useEffect(() => {
        if (!isRepeat || !patientId || isOptionSelected) return

        const timeout = setTimeout(() => {
            void triggerSearchInspections({
                patientId,
                request: searchValue || undefined,
            })
        }, 2000)

        return () => clearTimeout(timeout)
    }, [searchValue, isRepeat, patientId, isOptionSelected, triggerSearchInspections])

    useEffect(() => {
        void fetchSpecialties().then(setSpecialties)
    }, [])

    useEffect(() => {
        void fetchIcd10("").then(setIcdList)
    }, [])

    useEffect(() => {
        const timeout = setTimeout(() => {
            void fetchIcd10(icdSearch).then(setIcdList)
        }, 300)

        return () => clearTimeout(timeout)
    }, [icdSearch])

    useEffect(() => {
        if (!isRepeat || !patientId || isOptionSelected) return

        const timeout = setTimeout(async () => {
            const dateRegex = /^(\d{2})\.(\d{2})\.(\d{4})$/
            const isDateSearch = dateRegex.test(searchValue.trim())

            let inspections: any[] = []

            if (isDateSearch) {
                const res = await triggerSearchInspections({ patientId }).unwrap()
                inspections = res || []
            } else {
                const res = await triggerSearchInspections({
                    patientId,
                    request: searchValue || undefined,
                }).unwrap()
                inspections = res || []
            }

            const filtered = inspections.filter(item => {
                const diagnosisCode = item.diagnosis.code.toLowerCase()
                const diagnosisName = item.diagnosis.name.toLowerCase()
                const searchLower = searchValue.toLowerCase().trim()

                const d = new Date(item.date)
                const formattedDate = `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`

                const matchesDiagnosis =
                    diagnosisCode.includes(searchLower) || diagnosisName.includes(searchLower)
                const matchesDate = formattedDate.includes(searchLower)

                return matchesDiagnosis || matchesDate
            })

            setFilteredResults(filtered)
        }, 1000)

        return () => clearTimeout(timeout)
    }, [searchValue, isRepeat, patientId, isOptionSelected, triggerSearchInspections])

    if (!state?.patientId) {
        return <Text>Ошибка: пациент не выбран</Text>
    }

    const handleSubmit = async () => {
        const newErrors: Record<string, boolean> = {}

        if (!date) newErrors.date = true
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

        if (conclusion === "Death" && hasDeathInspection) {
            newErrors.conclusion = true
        }

        const now = new Date()
        const inspectionDate = new Date(date)

        if (inspectionDate > now) {
            newErrors.date = true
        }

        if (needConsultation) {
            if (!consultations.length) {
                newErrors.consultations = true
                setConsultationsErrorText("Добавьте хотя бы одну консультацию")
            } else {
                const uniqueSpecs = new Set(consultations.map(c => c.specialityId))

                if (uniqueSpecs.size !== consultations.length) {
                    newErrors.consultations = true
                    setConsultationsErrorText(
                        "Нельзя добавлять несколько консультаций с одинаковой специальностью"
                    )
                }
            }
        }

        setErrors(newErrors)

        if (Object.keys(newErrors).length > 0) {
            return
        }

        const payload: any = {
            date: new Date(date).toISOString(),
            anamnesis,
            complaints,
            treatment,
            conclusion,
            diagnoses: diagnoses.map(d => ({
                icdDiagnosisId: d.icdDiagnosisId,
                description: d.description,
                type: d.type,
            })),
        }

        if (conclusion === "Disease") {
            payload.nextVisitDate = new Date(nextVisit).toISOString()
        }

        if (conclusion === "Death") {
            payload.deathDate = new Date(deathDate).toISOString()
        }

        if (isRepeat && selectedPreviousInspection) {
            payload.previousInspectionId = selectedPreviousInspection
        }

        if (consultations.length) {
            payload.consultations = consultations
        }

        try {
            await createInspection({
                patientId,
                data: payload,
            }).unwrap()

            alert("Осмотр создан успешно")
            await navigate(-1)
        } catch (err: any) {
            console.error(err)

            alert(err?.data?.message || err?.message || "Ошибка при создании осмотра")
        }
    }

    const handleAddDiagnosis = () => {
        if (!selectedIcdObj) return

        setDiagnoses(prev => [
            ...prev,
            {
                icdDiagnosisId: selectedIcdObj.id,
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

    const handleAddConsultation = () => {
        if (!selectedSpeciality || !consultationComment) return

        setConsultations(prev => [
            ...prev,
            {
                specialityId: selectedSpeciality,
                comment: { content: consultationComment },
            },
        ])

        setErrors(prev => ({
            ...prev,
            consultations: false,
        }))

        setConsultationComment("")
    }

    return (
        <Box {...createInspectionStyles.container}>
            <Text {...createInspectionStyles.pageHeader}>Создание осмотра</Text>

            <Box {...createInspectionStyles.card}>
                <Flex {...createInspectionStyles.flexBetween}>
                    <Flex align="center" gap="2">
                        <Text fontSize="lg" fontWeight="500">
                            {patient?.name}
                        </Text>

                        {patient?.gender === "Male" && <Icon as={FaMars} color="#317cb9" />}
                        {patient?.gender === "Female" && <Icon as={FaVenus} color="#317cb9" />}
                    </Flex>

                    <Text>
                        Дата рождения:{" "}
                        {patient ? new Date(patient.birthday).toLocaleDateString() : ""}
                    </Text>
                </Flex>

                <HStack mb={3}>
                    <Text {...(!isRepeat ? createInspectionStyles.picked : {})}>
                        Первичный осмотр
                    </Text>

                    <Switch
                        isChecked={isRepeat}
                        onChange={e => {
                            const checked = e.target.checked
                            setIsRepeat(checked)

                            if (!checked) {
                                setSelectedPreviousInspection("")
                            } else {
                                if (previousInspectionId) {
                                    setSelectedPreviousInspection(previousInspectionId)
                                }
                            }
                        }}
                    />

                    <Text {...(isRepeat ? createInspectionStyles.picked : {})}>
                        Повторный осмотр
                    </Text>
                </HStack>

                {isRepeat && (
                    <FormControl mb={3}>
                        <FormLabel {...createInspectionStyles.label}>Предыдущий осмотр</FormLabel>

                        <Box position="relative" w="40%">
                            <Input
                                placeholder="Введите диагноз или код..."
                                value={searchValue}
                                onChange={e => {
                                    setSearchValue(e.target.value)
                                    setIsOptionSelected(false)
                                    setShowDropdown(true)
                                }}
                                onFocus={() => setShowDropdown(true)}
                                onBlur={() => {
                                    setTimeout(() => setShowDropdown(false), 100)
                                }}
                                bg="white"
                            />

                            {showDropdown && filteredResults.length > 0 && (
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
                                    {filteredResults.map(item => {
                                        const d = new Date(item.date)

                                        const formatted =
                                            `${String(d.getDate()).padStart(2, "0")}.` +
                                            `${String(d.getMonth() + 1).padStart(2, "0")}.` +
                                            `${d.getFullYear()} ` +
                                            `${String(d.getHours()).padStart(2, "0")}:` +
                                            `${String(d.getMinutes()).padStart(2, "0")}`

                                        return (
                                            <Box
                                                key={item.id}
                                                px={3}
                                                py={2}
                                                cursor="pointer"
                                                _hover={{ bg: "gray.100" }}
                                                onClick={() => {
                                                    setSelectedPreviousInspection(item.id)
                                                    setSearchValue(
                                                        `${formatted} ${item.diagnosis.code} - ${item.diagnosis.name}`
                                                    )
                                                    setIsOptionSelected(true)
                                                    setShowDropdown(false)
                                                }}
                                            >
                                                {formatted} {item.diagnosis.code} -{" "}
                                                {item.diagnosis.name}
                                            </Box>
                                        )
                                    })}
                                </Box>
                            )}
                        </Box>
                    </FormControl>
                )}

                <FormControl isInvalid={errors.date}>
                    <FormLabel {...createInspectionStyles.label}>Дата осмотра</FormLabel>
                    <Input
                        w="40%"
                        type="datetime-local"
                        value={date}
                        onChange={e => {
                            setDate(e.target.value)
                            setErrors(prev => ({ ...prev, date: false }))
                        }}
                        {...createInspectionStyles.input}
                    />
                    <FormErrorMessage>Некорректная дата</FormErrorMessage>
                </FormControl>
            </Box>

            <FormControl isInvalid={errors.complaints} {...createInspectionStyles.card}>
                <Text {...createInspectionStyles.cardHeader}>Жалобы</Text>
                <Textarea
                    bg="white"
                    value={complaints}
                    onChange={e => {
                        setComplaints(e.target.value)
                        setErrors(prev => ({ ...prev, complaints: false }))
                    }}
                />
                <FormErrorMessage>Введите жалобы</FormErrorMessage>
            </FormControl>

            <FormControl isInvalid={errors.anamnesis} {...createInspectionStyles.card}>
                <Text {...createInspectionStyles.cardHeader}>Анамнез заболевания</Text>
                <Textarea
                    bg="white"
                    value={anamnesis}
                    onChange={e => {
                        setAnamnesis(e.target.value)
                        setErrors(prev => ({ ...prev, anamnesis: false }))
                    }}
                />
                <FormErrorMessage>Введите анамнез</FormErrorMessage>
            </FormControl>

            <FormControl isInvalid={errors.consultations}>
                <Box {...createInspectionStyles.card}>
                    <Text {...createInspectionStyles.cardHeader}>Консультация</Text>

                    <Box mt={3}>
                        {consultations.map((c, index) => {
                            const spec = specialties.find(s => s.id === c.specialityId)

                            return (
                                <Flex key={index} justify="space-between" mb={2} align="flex-start">
                                    <Box>
                                        <Text fontWeight="600">{spec?.name}</Text>

                                        <Text fontSize="sm" color="gray.500">
                                            Комментарий: {c.comment.content || "—"}
                                        </Text>
                                    </Box>

                                    <Button
                                        size="xs"
                                        onClick={() =>
                                            setConsultations(prev =>
                                                prev.filter((_, i) => i !== index)
                                            )
                                        }
                                    >
                                        Удалить
                                    </Button>
                                </Flex>
                            )
                        })}
                    </Box>

                    <Flex gap={4} align="center" mb={3}>
                        <Switch
                            size="md"
                            isChecked={needConsultation}
                            onChange={e => setNeedConsultation(e.target.checked)}
                        />
                        <Text whiteSpace="nowrap">Требуется консультация</Text>

                        <Select
                            placeholder="Специализация консультанта"
                            overflowY="auto"
                            value={selectedSpeciality}
                            isDisabled={!needConsultation}
                            onChange={e => {
                                setSelectedSpeciality(e.target.value)
                                setErrors(prev => ({ ...prev, consultations: false }))
                                setConsultationsErrorText("")
                            }}
                            {...createInspectionStyles.input}
                        >
                            {specialties.map(s => (
                                <option key={s.id} value={s.id}>
                                    {s.name}
                                </option>
                            ))}
                        </Select>
                    </Flex>

                    <FormControl>
                        <FormLabel {...createInspectionStyles.label}>Комментарий</FormLabel>
                        <Textarea
                            bg="white"
                            value={consultationComment}
                            onChange={e => {
                                setConsultationComment(e.target.value)
                                setErrors(prev => ({ ...prev, consultations: false }))
                                setConsultationsErrorText("")
                            }}
                        />
                    </FormControl>

                    <Button
                        mt={3}
                        {...createInspectionStyles.button}
                        isDisabled={!needConsultation}
                        onClick={handleAddConsultation}
                    >
                        + Добавить консультацию
                    </Button>

                    <FormErrorMessage>{consultationsErrorText}</FormErrorMessage>
                </Box>
            </FormControl>

            <FormControl
                isInvalid={errors.diagnoses || errors.mainDiagnosis || errors.multipleMain}
            >
                <Box {...createInspectionStyles.card}>
                    <Text {...createInspectionStyles.cardHeader}>Диагнозы</Text>

                    <Box>
                        {diagnoses.map((d, index) => (
                            <Flex key={index} justify="space-between" mb={2} align="flex-start">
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
                                        Расшифровка: {d.description || "—"}
                                    </Text>
                                </Box>

                                <Button
                                    size="xs"
                                    onClick={() =>
                                        setDiagnoses(prev => prev.filter((_, i) => i !== index))
                                    }
                                >
                                    Удалить
                                </Button>
                            </Flex>
                        ))}
                    </Box>

                    <FormControl mb={3}>
                        <FormLabel {...createInspectionStyles.label}>Болезни</FormLabel>
                        <Box position="relative">
                            <Input
                                placeholder="Введите болезнь..."
                                value={icdSearch}
                                onChange={e => {
                                    setIcdSearch(e.target.value)
                                    setShowIcdDropdown(true)
                                }}
                                onFocus={() => setShowIcdDropdown(true)}
                                {...createInspectionStyles.input}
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
                                                setErrors(prev => ({ ...prev, diagnoses: false }))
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
                        <FormLabel {...createInspectionStyles.label}>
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

                    <Button mt={3} {...createInspectionStyles.button} onClick={handleAddDiagnosis}>
                        + Добавить диагноз
                    </Button>

                    {errors.diagnoses && (
                        <FormErrorMessage>Добавьте хотя бы один диагноз</FormErrorMessage>
                    )}

                    {errors.mainDiagnosis && (
                        <FormErrorMessage>Нужен основной диагноз</FormErrorMessage>
                    )}

                    {errors.multipleMain && (
                        <FormErrorMessage>Может быть только один основной диагноз</FormErrorMessage>
                    )}
                </Box>
            </FormControl>

            <FormControl isInvalid={errors.treatment} {...createInspectionStyles.card}>
                <Text {...createInspectionStyles.cardHeader}>Рекомендации по лечению</Text>
                <Textarea
                    bg="white"
                    value={treatment}
                    onChange={e => {
                        setTreatment(e.target.value)
                        setErrors(prev => ({ ...prev, treatment: false }))
                    }}
                />
                <FormErrorMessage>Введите рекомендации по лечению</FormErrorMessage>
            </FormControl>

            <Box {...createInspectionStyles.card}>
                <Text {...createInspectionStyles.cardHeader}>Заключение</Text>

                <Flex gap="5">
                    <FormControl w="35%" isInvalid={errors.conclusion}>
                        <FormLabel {...createInspectionStyles.label}>Заключение</FormLabel>
                        <Select
                            bg="white"
                            value={conclusion}
                            onChange={e =>
                                setConclusion(e.target.value as "Disease" | "Recovery" | "Death")
                            }
                        >
                            <option value="Disease">Болезнь</option>
                            <option value="Recovery">Выздоровление</option>
                            <option value="Death">Смерть</option>
                        </Select>
                        {errors.conclusion && (
                            <FormErrorMessage>
                                У пациента уже есть осмотр с заключением &quot;Смерть&quot;
                            </FormErrorMessage>
                        )}
                    </FormControl>

                    {conclusion === "Disease" && (
                        <FormControl w="35%" isInvalid={errors.nextVisit}>
                            <FormLabel {...createInspectionStyles.label}>
                                Дата следующего визита
                            </FormLabel>
                            <Input
                                bg="white"
                                type="datetime-local"
                                value={nextVisit}
                                onChange={e => {
                                    setNextVisit(e.target.value)
                                    setErrors(prev => ({ ...prev, nextVisit: false }))
                                }}
                            />
                            <FormErrorMessage>Укажите дату визита</FormErrorMessage>
                        </FormControl>
                    )}

                    {conclusion === "Death" && (
                        <FormControl w="35%" isInvalid={errors.deathDate}>
                            <FormLabel {...createInspectionStyles.label}>
                                Дата и время смерти
                            </FormLabel>
                            <Input
                                bg="white"
                                type="datetime-local"
                                value={deathDate}
                                onChange={e => {
                                    setDeathDate(e.target.value)
                                    setErrors(prev => ({ ...prev, deathDate: false }))
                                }}
                            />
                            <FormErrorMessage>Укажите дату смерти</FormErrorMessage>
                        </FormControl>
                    )}
                </Flex>
            </Box>

            <Flex gap={3} w="25%" minW="250px" justifySelf="center">
                <Button {...createInspectionStyles.button} flex="0 0 60%" onClick={handleSubmit}>
                    Сохранить осмотр
                </Button>
                <Button {...createInspectionStyles.secondaryButton} flex="0 0 40%">
                    Отмена
                </Button>
            </Flex>
        </Box>
    )
}

export default CreateInspectionPage
