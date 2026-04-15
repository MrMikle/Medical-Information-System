import React, { useEffect, useState } from "react"
import { Link as RouterLink, useSearchParams } from "react-router-dom"
import { ChevronLeftIcon, ChevronRightIcon } from "@chakra-ui/icons"
import {
    Box,
    Button,
    Flex,
    FormControl,
    FormLabel,
    Grid,
    GridItem,
    HStack,
    Input,
    Select,
    Spinner,
    Stack,
    Switch,
    Text,
} from "@chakra-ui/react"

import { useGetPatientsQuery } from "../../features/api/patients/patientsApi"

import CreatePatient from "./CreatePatient"
import { patientsStyles } from "./PatientsPage.styles"

const PatientsPage: React.FC = () => {
    const [isCreateOpen, setIsCreateOpen] = useState(false)

    const [searchParams, setSearchParams] = useSearchParams()
    const [name, setName] = useState(searchParams.get("name") ?? "")
    const [conclusion, setConclusion] = useState(searchParams.get("conclusions") ?? "")
    const [onlyMine, setOnlyMine] = useState(searchParams.get("onlyMine") === "true")
    const [scheduledVisits, setScheduledVisits] = useState(
        searchParams.get("scheduledVisits") === "true"
    )
    const [sorting, setSorting] = useState(searchParams.get("sorting") ?? "")

    const pageParam = Number(searchParams.get("page"))
    const sizeParam = Number(searchParams.get("size"))

    const page = pageParam > 0 ? pageParam : 1
    const size = sizeParam > 0 ? sizeParam : 6

    const [sizeFilter, setSizeFilter] = useState(size)

    useEffect(() => {
        setSizeFilter(size)
    }, [size])
    const { data, isLoading, isFetching } = useGetPatientsQuery({
        page,
        size,
        name: searchParams.get("name") || undefined,
        conclusions: searchParams.get("conclusions") || undefined,
        onlyMine: searchParams.get("onlyMine") === "true",
        scheduledVisits: searchParams.get("scheduledVisits") === "true",
        sorting: searchParams.get("sorting") || undefined,
    })

    const handleSearch = () => {
        const params: any = { page: 1, size: sizeFilter }

        if (name) params.name = name
        if (conclusion) params.conclusions = conclusion
        if (sorting) params.sorting = sorting
        if (onlyMine) params.onlyMine = true
        if (scheduledVisits) params.scheduledVisits = true

        setSearchParams(params)
    }

    const createPageLink = (newPage: number) => {
        const params = new URLSearchParams(searchParams)
        params.set("page", String(newPage))
        params.set("size", String(size))
        return `/patients?${params.toString()}`
    }

    const totalPages = data?.pagination?.count ?? 1

    const maxVisible = 5

    let startPage = Math.max(1, page - Math.floor(maxVisible / 2))
    let endPage = startPage + maxVisible - 1

    if (endPage > totalPages) {
        endPage = totalPages
        startPage = Math.max(1, endPage - maxVisible + 1)
    }

    const pages = []
    for (let i = startPage; i <= endPage; i++) {
        pages.push(i)
    }

    const prevPage = Math.max(1, page - 1)
    const nextPage = Math.min(totalPages, page + 1)

    return (
        <Box {...patientsStyles.container}>
            <Flex justify="space-between" mb={4} mx={4}>
                <Text {...patientsStyles.pageHeader}>Пациенты</Text>
                <Button {...patientsStyles.createButton} onClick={() => setIsCreateOpen(true)}>
                    Регистрация нового пациента
                </Button>
            </Flex>

            <Box {...patientsStyles.filterBlock}>
                <Stack spacing={5}>
                    <Text {...patientsStyles.pageHeader}>Фильтры и сортировка</Text>

                    <HStack gap="5" w="100%">
                        <FormControl>
                            <FormLabel {...patientsStyles.secondaryText}>Имя</FormLabel>
                            <Input
                                bg="white"
                                placeholder="Иванов Иван Иванович"
                                value={name}
                                onChange={e => setName(e.target.value)}
                            />
                        </FormControl>

                        <FormControl>
                            <FormLabel {...patientsStyles.secondaryText}>
                                Имеющиеся заключения
                            </FormLabel>
                            <Select
                                bg="white"
                                placeholder="Выберите заключение"
                                value={conclusion}
                                onChange={e => setConclusion(e.target.value)}
                            >
                                <option value="Disease">Болезнь</option>
                                <option value="Recovery">Выздоровление</option>
                                <option value="Death">Смерть</option>
                            </Select>
                        </FormControl>
                    </HStack>

                    <HStack justify="space-between" align="center" wrap="wrap" gap={6}>
                        <FormControl
                            display="flex"
                            alignItems="center"
                            w="auto"
                            gap="2"
                            alignSelf="flex-end"
                        >
                            <Switch
                                size="lg"
                                isChecked={scheduledVisits}
                                onChange={e => setScheduledVisits(e.target.checked)}
                            />
                            <FormLabel mb="0">Есть запланированные визиты</FormLabel>
                        </FormControl>

                        <FormControl
                            display="flex"
                            alignItems="center"
                            w="auto"
                            gap="2"
                            alignSelf="flex-end"
                        >
                            <Switch
                                size="lg"
                                isChecked={onlyMine}
                                onChange={e => setOnlyMine(e.target.checked)}
                            />
                            <FormLabel mb="0">Мои пациенты</FormLabel>
                        </FormControl>

                        <FormControl maxW="300px">
                            <FormLabel {...patientsStyles.secondaryText}>
                                Сортировка пациентов
                            </FormLabel>
                            <Select
                                defaultValue="NameAsc"
                                bg="white"
                                value={sorting}
                                onChange={e => setSorting(e.target.value)}
                            >
                                <option value="NameAsc">По имени (А-Я)</option>
                                <option value="NameDesc">По имени (Я-А)</option>
                                <option value="CreateDesc">Сначала новые пациенты</option>
                                <option value="CreateAsc">Сначала старые пациенты</option>
                                <option value="InspectionDesc">Сначала новые осмотры</option>
                                <option value="InspectionAsc">Сначала старые осмотры</option>
                            </Select>
                        </FormControl>
                    </HStack>

                    <HStack justify="space-between" align="center" wrap="wrap" gap={4}>
                        <FormControl maxW="230px">
                            <FormLabel {...patientsStyles.secondaryText} whiteSpace="nowrap">
                                Число пациентов на странице
                            </FormLabel>
                            <Select
                                defaultValue="6"
                                bg="white"
                                value={sizeFilter}
                                onChange={e => setSizeFilter(Number(e.target.value))}
                            >
                                <option value="4">4</option>
                                <option value="6">6</option>
                                <option value="8">8</option>
                                <option value="10">10</option>
                                <option value="20">20</option>
                            </Select>
                        </FormControl>

                        <Button
                            {...patientsStyles.createButton}
                            w="200px"
                            onClick={handleSearch}
                            alignSelf="flex-end"
                        >
                            Поиск
                        </Button>
                    </HStack>
                </Stack>
            </Box>

            {isLoading || isFetching ? (
                <Flex justify="center" align="center" minH="200px">
                    <Spinner size="lg" />
                </Flex>
            ) : (
                <Grid {...patientsStyles.grid}>
                    {data?.patients.map(patient => (
                        <GridItem
                            as={RouterLink}
                            to={`/patient/${patient.id}`}
                            key={patient.id}
                            {...patientsStyles.card}
                        >
                            <Text fontWeight="bold">{patient.name}</Text>
                            <Text>
                                <Text as="span" color="grey">
                                    {" "}
                                    Пол –{" "}
                                </Text>
                                {patient.gender === "Male" ? "Мужчина" : "Женщина"}
                            </Text>
                            <Text>
                                <Text as="span" color="grey">
                                    {" "}
                                    Дата рождения –{" "}
                                </Text>
                                {new Date(patient.birthday).toLocaleDateString()}
                            </Text>
                        </GridItem>
                    ))}
                </Grid>
            )}

            <Flex {...patientsStyles.pagination}>
                <Button
                    as={page > 1 ? RouterLink : undefined}
                    to={page > 1 ? createPageLink(prevPage) : undefined}
                    isDisabled={page <= 1}
                    w="40px"
                >
                    <ChevronLeftIcon boxSize={5} />
                </Button>

                {pages.map(pageNumber => (
                    <Button
                        key={pageNumber}
                        as={pageNumber !== page ? RouterLink : undefined}
                        to={pageNumber !== page ? createPageLink(pageNumber) : undefined}
                        variant={pageNumber === page ? "solid" : "ghost"}
                    >
                        {pageNumber}
                    </Button>
                ))}

                <Button
                    as={page < totalPages ? RouterLink : undefined}
                    to={page < totalPages ? createPageLink(nextPage) : undefined}
                    isDisabled={page >= totalPages}
                    w="40px"
                >
                    <ChevronRightIcon boxSize={5} />
                </Button>
            </Flex>

            <CreatePatient isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} />
        </Box>
    )
}

export default PatientsPage
