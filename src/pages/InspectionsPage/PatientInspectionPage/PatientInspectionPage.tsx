import React, { useEffect, useMemo, useRef, useState } from "react"
import { FaEdit, FaMars, FaSearch, FaVenus } from "react-icons/fa"
import { useDispatch, useSelector } from "react-redux"
import { Link as RouterLink, useNavigate, useParams, useSearchParams } from "react-router-dom"
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from "@chakra-ui/icons"
import {
    Box,
    Button,
    Flex,
    FormControl,
    FormLabel,
    Grid,
    GridItem,
    HStack,
    Icon,
    Menu,
    MenuButton,
    MenuItemOption,
    MenuList,
    MenuOptionGroup,
    Radio,
    RadioGroup,
    Select,
    Spinner,
    Stack,
    Text,
} from "@chakra-ui/react"

import type { AppDispatch, RootState } from "../../../app/store"
import type { Inspection } from "../../../features/api/inspections/inspectionsApi"
import {
    useGetInspectionsQuery,
    useLazyGetInspectionChainQuery,
} from "../../../features/api/inspections/inspectionsApi"
import {
    resetChains,
    resetExpanded,
    setChain,
    toggleExpanded,
} from "../../../features/api/inspections/inspectionsSlice"
import { useGetPatientByIdQuery } from "../../../features/api/patients/patientsApi"
import type { Icd } from "../../../features/dictionary/icdRoots"
import { fetchIcd } from "../../../features/dictionary/icdRoots"

import { inspectionsStyles } from "./PatientInspectionPage.styles"

const PatientsInspectionPage: React.FC = () => {
    const navigate = useNavigate()

    const menuButtonRef = useRef<HTMLButtonElement>(null)
    const [menuWidth, setMenuWidth] = useState<number | undefined>(undefined)
    const { id } = useParams()

    const [icdList, setIcdList] = React.useState<Icd[]>([])

    const [searchParams, setSearchParams] = useSearchParams()

    const [filterSelectedIcd, setFilterSelectedIcd] = React.useState<string[]>(
        searchParams.getAll("icdRoots").length ? searchParams.getAll("icdRoots") : []
    )
    const [filterGrouped, setFilterGrouped] = React.useState(searchParams.get("grouped") === "true")

    const groupedFromUrl = searchParams.get("grouped") === "true"
    const icdRootsFromUrl = searchParams.getAll("icdRoots")

    useEffect(() => {
        void fetchIcd().then(setIcdList)
    }, [])

    const { data: patient } = useGetPatientByIdQuery(id ?? "", { skip: !id })

    const dispatch = useDispatch<AppDispatch>()

    const expanded = useSelector((state: RootState) => state.inspections.expanded)
    const chains = useSelector((state: RootState) => state.inspections.chains)
    const [triggerGetChain] = useLazyGetInspectionChainQuery()

    const buildOrderedChain = (chainArray: Inspection[]): Inspection[] => {
        const byPrev = new Map<string | null, Inspection>()
        for (const i of chainArray) {
            byPrev.set(i.previousId ?? null, i)
        }

        const root = chainArray.find(i => i.previousId === null)
        if (!root) return chainArray

        const ordered: Inspection[] = []
        let current: Inspection | undefined = root
        const visited = new Set<string>()

        while (current && !visited.has(current.id)) {
            visited.add(current.id)
            ordered.push(current)
            current = byPrev.get(current.id)
        }

        return ordered
    }

    const handleToggleChain = async (inspection: Inspection) => {
        if (!inspection.hasNested) {
            dispatch(toggleExpanded(inspection.id))
            return
        }

        if (inspection.previousId === null && !chains[inspection.id]) {
            const { data } = await triggerGetChain(inspection.id)
            if (data) {
                const orderedChain = buildOrderedChain(data)
                dispatch(setChain({ rootId: inspection.id, chain: orderedChain }))
            }
        }

        dispatch(toggleExpanded(inspection.id))
    }

    const pageParam = Number(searchParams.get("page"))
    const sizeParam = Number(searchParams.get("size"))

    const page = pageParam > 0 ? pageParam : 1
    const size = sizeParam > 0 ? sizeParam : 6

    const [sizeFilter, setSizeFilter] = useState(size)

    useEffect(() => {
        setSizeFilter(size)
    }, [size])

    const { data, isLoading: loading } = useGetInspectionsQuery(
        {
            id: id ?? "",
            page,
            size,
            grouped: groupedFromUrl,
            icdRoots: icdRootsFromUrl.length ? icdRootsFromUrl : undefined,
        },
        {
            skip: !id,
        }
    )

    const inspections = useMemo(() => data?.inspections ?? [], [data?.inspections])
    const pagination = data?.pagination

    const hasDeathInspection = useMemo(() => {
        return inspections.some(i => i.conclusion === "Death")
    }, [inspections])

    useEffect(() => {
        setFilterSelectedIcd(
            searchParams.getAll("icdRoots").length ? searchParams.getAll("icdRoots") : []
        )

        setFilterGrouped(searchParams.get("grouped") === "true")
    }, [searchParams])

    useEffect(() => {
        if (groupedFromUrl === false) {
            dispatch(resetExpanded())
            dispatch(resetChains())
        }
    }, [groupedFromUrl, dispatch])

    useEffect(() => {
        if (menuButtonRef.current) {
            setMenuWidth(menuButtonRef.current.offsetWidth)
        }
    }, [])

    const createPageLink = (newPage: number) => {
        const params = new URLSearchParams(searchParams)
        params.set("page", String(newPage))
        params.set("size", String(size))
        return `/patient/${id}?${params.toString()}`
    }

    const handleSearch = () => {
        const params = new URLSearchParams()

        params.set("page", "1")
        params.set("size", String(sizeFilter))
        params.set("grouped", String(filterGrouped))

        filterSelectedIcd.forEach(id => params.append("icdRoots", id))

        setSearchParams(params)

        dispatch(resetExpanded())
        dispatch(resetChains())
    }

    const totalPages = pagination?.count ?? 1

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

    const renderInspectionCard = (
        inspection: Inspection,
        groupedFromSearch: boolean,
        orderedChain: Inspection[],
        depth = 0
    ): React.ReactNode[] => {
        const items: React.ReactNode[] = []
        const visualDepth = Math.min(depth, 2)
        const indent = 10

        items.push(
            <GridItem
                key={inspection.id}
                {...inspectionsStyles.card}
                ml={visualDepth * indent}
                position="relative"
                {...(inspection.conclusion === "Death" && { bg: "#ffefe8" })}
            >
                {depth > 0 && depth <= 2 && (
                    <Box
                        position="absolute"
                        left={-indent}
                        top="0"
                        height="25%"
                        width={`${indent + 10}px`}
                        borderLeft="2px solid #CBD5E0"
                        borderBottom="2px solid #CBD5E0"
                    />
                )}

                <Flex justify="space-between" align="center" pb="3">
                    <Flex align="center" gap="2">
                        {groupedFromSearch && (
                            <Button
                                size="sm"
                                {...inspectionsStyles.createButton}
                                onClick={() => handleToggleChain(inspection)}
                            >
                                {expanded[inspection.id] ? "-" : "+"}
                            </Button>
                        )}

                        <Flex {...inspectionsStyles.DateBox}>
                            <Text fontWeight="500" color="white" fontSize="sm">
                                {new Date(inspection.date).toLocaleDateString()}
                            </Text>
                        </Flex>

                        <Text fontWeight="bold" fontSize="lg">
                            Амбулаторный осмотр
                        </Text>
                    </Flex>

                    <Flex gap="1">
                        {inspection.conclusion !== "Death" && !inspection.hasNested && (
                            <Button
                                leftIcon={<FaEdit size={20} />}
                                {...inspectionsStyles.extraButton}
                                size="sm"
                                onClick={() =>
                                    navigate("/inspection/create", {
                                        state: {
                                            patientId: id,
                                            isRepeat: true,
                                            previousInspectionId: inspection.id,
                                            hasDeathInspection,
                                        },
                                    })
                                }
                            >
                                Добавить осмотр
                            </Button>
                        )}

                        <Button
                            leftIcon={<FaSearch size={16} />}
                            {...inspectionsStyles.extraButton}
                            size="sm"
                            onClick={() => navigate(`/inspection/${inspection.id}`)}
                        >
                            Детали осмотра
                        </Button>
                    </Flex>
                </Flex>

                <Flex gap="1" align="center" fontSize="15px" pb="2">
                    <Text>Заключение: </Text>
                    <Text fontWeight={inspection.conclusion === "Death" ? "500" : "normal"}>
                        {inspection.conclusion === "Death"
                            ? "смерть"
                            : inspection.conclusion === "Disease"
                              ? "болезнь"
                              : "выздоровление"}
                    </Text>
                </Flex>

                <Flex gap="1" align="center" fontSize="15px" pb="2">
                    <Text>Основной диагноз: </Text>
                    <Flex fontWeight="500" flexWrap="nowrap">
                        {inspection.diagnosis?.name} ({inspection.diagnosis.code})
                    </Flex>
                </Flex>

                <Text as="span" {...inspectionsStyles.label} fontSize="15px">
                    Медицинский работник: {inspection.doctor}
                </Text>
            </GridItem>
        )

        if (groupedFromSearch && expanded[inspection.id]) {
            const index = orderedChain.findIndex(i => i.id === inspection.id)
            const nextInspection = orderedChain[index + 1]

            if (nextInspection) {
                items.push(
                    ...renderInspectionCard(
                        nextInspection,
                        groupedFromSearch,
                        orderedChain,
                        depth + 1
                    )
                )
            }
        }

        return items
    }

    return (
        <Box {...inspectionsStyles.container}>
            <Flex {...inspectionsStyles.BoxHeaders}>
                <Text {...inspectionsStyles.pageHeader}>Медицинская карта пациента</Text>

                <Button
                    {...inspectionsStyles.createButton}
                    onClick={() =>
                        navigate("/inspection/create", {
                            state: {
                                patientId: id,
                                isRepeat: false,
                                previousInspectionId: null,
                                hasDeathInspection,
                            },
                        })
                    }
                >
                    Добавить осмотр
                </Button>
            </Flex>

            <Flex {...inspectionsStyles.BoxHeaders}>
                <Text
                    {...inspectionsStyles.pageSubTitle}
                    display="flex"
                    alignItems="center"
                    gap="1"
                >
                    {patient?.name}
                    {patient?.gender === "Male" && <Icon as={FaMars} color="#317cb9" />}
                    {patient?.gender === "Female" && <Icon as={FaVenus} color="#317cb9" />}
                </Text>

                <Text>
                    Дата рождения: {patient ? new Date(patient.birthday).toLocaleDateString() : ""}
                </Text>
            </Flex>

            <Box {...inspectionsStyles.filterBlock}>
                <Stack spacing={5}>
                    <HStack gap="20" w="100%" align="flex-end">
                        <FormControl w="50%">
                            <FormLabel {...inspectionsStyles.secondaryText}>МКБ-10</FormLabel>

                            <Menu closeOnSelect={false}>
                                <MenuButton
                                    as={Button}
                                    ref={menuButtonRef}
                                    rightIcon={<ChevronDownIcon />}
                                    bg="white"
                                    textAlign="left"
                                    w="100%"
                                    minW="0"
                                >
                                    <Box
                                        as="span"
                                        maxW="95%"
                                        overflow="hidden"
                                        textOverflow="ellipsis"
                                        color={filterSelectedIcd.length > 0 ? "black" : "grey"}
                                        display="inline-block"
                                    >
                                        {filterSelectedIcd.length > 0
                                            ? icdList
                                                  .filter(i => filterSelectedIcd.includes(i.id))
                                                  .map(i => i.code)
                                                  .join(", ")
                                            : "Выбрать"}
                                    </Box>
                                </MenuButton>

                                <MenuList
                                    maxH="300px"
                                    overflowY="auto"
                                    w={menuWidth}
                                    sx={{
                                        "&::-webkit-scrollbar": {
                                            width: "0px",
                                            background: "transparent",
                                        },
                                    }}
                                >
                                    <MenuOptionGroup
                                        type="checkbox"
                                        value={filterSelectedIcd}
                                        onChange={values =>
                                            setFilterSelectedIcd(values as string[])
                                        }
                                    >
                                        {icdList.map(item => (
                                            <MenuItemOption key={item.id} value={item.id}>
                                                {item.code} — {item.name}
                                            </MenuItemOption>
                                        ))}
                                    </MenuOptionGroup>
                                </MenuList>
                            </Menu>
                        </FormControl>

                        <RadioGroup
                            value={filterGrouped ? "grouped" : "all"}
                            onChange={val => setFilterGrouped(val === "grouped")}
                        >
                            <HStack gap="20" h="40px" align="center">
                                <Radio size="lg" value="grouped">
                                    Сгруппировать по повторным
                                </Radio>

                                <Radio size="lg" value="all" flexShrink={0}>
                                    Показать все
                                </Radio>
                            </HStack>
                        </RadioGroup>
                    </HStack>

                    <HStack justify="space-between" align="center" wrap="wrap" gap={4}>
                        <FormControl maxW="230px">
                            <FormLabel {...inspectionsStyles.secondaryText} whiteSpace="nowrap">
                                Число осмотров на странице
                            </FormLabel>
                            <Select
                                value={sizeFilter || 6}
                                onChange={e => setSizeFilter(Number(e.target.value))}
                                bg="white"
                            >
                                <option value="4">4</option>
                                <option value="6">6</option>
                                <option value="8">8</option>
                                <option value="10">10</option>
                                <option value="20">20</option>
                            </Select>
                        </FormControl>

                        <Button
                            {...inspectionsStyles.createButton}
                            w="200px"
                            alignSelf="flex-end"
                            onClick={handleSearch}
                        >
                            Поиск
                        </Button>
                    </HStack>
                </Stack>
            </Box>

            {loading ? (
                <Flex justify="center" align="center" minH="200px">
                    <Spinner size="lg" />
                </Flex>
            ) : (
                <Grid
                    {...inspectionsStyles.grid}
                    templateColumns={
                        searchParams.get("grouped") === "true"
                            ? "1fr"
                            : inspectionsStyles.grid.templateColumns
                    }
                >
                    {inspections
                        .filter(i => (groupedFromUrl ? i.previousId === null : true))
                        .map(inspection => {
                            const orderedChain = chains[inspection.id]
                                ? chains[inspection.id]
                                : [inspection]

                            return renderInspectionCard(inspection, groupedFromUrl, orderedChain, 0)
                        })}
                </Grid>
            )}

            <Flex {...inspectionsStyles.pagination}>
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
        </Box>
    )
}

export default PatientsInspectionPage
