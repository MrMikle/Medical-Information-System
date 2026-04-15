import React, { useEffect, useRef, useState } from "react"
import { FaSearch } from "react-icons/fa"
import { useDispatch, useSelector } from "react-redux"
import { Link as RouterLink, useNavigate, useSearchParams } from "react-router-dom"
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

import type { AppDispatch, RootState } from "../../app/store"
import type { ConsultationInspection } from "../../features/api/consultations/consultationsApi"
import {
    useGetConsultationsQuery,
    useLazyGetInspectionChainQuery,
} from "../../features/api/consultations/consultationsApi"
import {
    resetChains,
    resetExpanded,
    setChain,
    toggleExpanded,
} from "../../features/api/consultations/consultationsSlice"
import type { Icd } from "../../features/dictionary/icdRoots"
import { fetchIcd } from "../../features/dictionary/icdRoots"

import { ConsultationsPageStyles } from "./ConsultationsPage.styles"

const InspectionNode: React.FC<{
    inspection: ConsultationInspection
    depth: number
    grouped: boolean
    orderedChain: ConsultationInspection[]
    onToggleChain: (inspection: ConsultationInspection) => void
}> = ({ inspection, depth, grouped, orderedChain, onToggleChain }) => {
    const navigate = useNavigate()
    const expanded = useSelector((state: RootState) => state.consultations.expanded)

    const visualDepth = Math.min(depth, 2)
    const indent = 10

    const index = orderedChain.findIndex(i => i.id === inspection.id)
    const nextInspection = orderedChain[index + 1]

    const handleClick = () => {
        onToggleChain(inspection)
    }

    return (
        <>
            <GridItem
                key={inspection.id}
                {...ConsultationsPageStyles.card}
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
                        {grouped && (
                            <Button
                                size="sm"
                                {...ConsultationsPageStyles.createButton}
                                onClick={handleClick}
                            >
                                {expanded[inspection.id] ? "-" : "+"}
                            </Button>
                        )}

                        <Flex {...ConsultationsPageStyles.DateBox}>
                            <Text fontWeight="500" color="white" fontSize="sm">
                                {new Date(inspection.date).toLocaleDateString()}
                            </Text>
                        </Flex>

                        <Text fontWeight="bold" fontSize="lg">
                            Амбулаторный осмотр
                        </Text>
                    </Flex>

                    <Button
                        leftIcon={<FaSearch size={16} />}
                        {...ConsultationsPageStyles.extraButton}
                        size="sm"
                        onClick={() => navigate(`/inspection/${inspection.id}`)}
                    >
                        Детали осмотра
                    </Button>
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

                <Text as="span" {...ConsultationsPageStyles.label} fontSize="15px">
                    Медицинский работник: {inspection.doctor}
                </Text>
            </GridItem>

            {grouped && expanded[inspection.id] && nextInspection && (
                <InspectionNode
                    inspection={nextInspection}
                    depth={depth + 1}
                    grouped={grouped}
                    orderedChain={orderedChain}
                    onToggleChain={onToggleChain}
                />
            )}
        </>
    )
}

const ConsultationsPage: React.FC = () => {
    const menuButtonRef = useRef<HTMLButtonElement>(null)
    const [menuWidth, setMenuWidth] = useState<number | undefined>(undefined)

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

    const dispatch = useDispatch<AppDispatch>()

    const chains = useSelector((state: RootState) => state.consultations.chains)
    const [triggerGetChain] = useLazyGetInspectionChainQuery()

    const handleToggleChain = async (inspection: ConsultationInspection) => {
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

    const buildOrderedChain = (chainArray: ConsultationInspection[]): ConsultationInspection[] => {
        const byPrev = new Map<string | null, ConsultationInspection>()
        for (const i of chainArray) {
            byPrev.set(i.previousId ?? null, i)
        }

        const root = chainArray.find(i => i.previousId === null)
        if (!root) return chainArray

        const ordered: ConsultationInspection[] = []
        let current: ConsultationInspection | undefined = root
        const visited = new Set<string>()

        while (current && !visited.has(current.id)) {
            visited.add(current.id)
            ordered.push(current)
            current = byPrev.get(current.id)
        }

        return ordered
    }

    const pageParam = Number(searchParams.get("page"))
    const sizeParam = Number(searchParams.get("size"))

    const page = pageParam > 0 ? pageParam : 1
    const size = sizeParam > 0 ? sizeParam : 6

    const { data, isLoading } = useGetConsultationsQuery({
        page,
        size,
        grouped: groupedFromUrl,
        icdRoots: icdRootsFromUrl.length ? icdRootsFromUrl : undefined,
    })

    const inspections = data?.inspections ?? []
    const pagination = data?.pagination

    const [sizeFilter, setSizeFilter] = useState(size)

    useEffect(() => {
        setSizeFilter(size)
    }, [size])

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
        return `/consultations?${params.toString()}`
    }

    const handleSearch = () => {
        const params = new URLSearchParams()

        params.set("page", "1")
        params.set("size", String(sizeFilter))
        params.set("grouped", String(filterGrouped))

        filterSelectedIcd.forEach(id => params.append("icdRoots", id))

        dispatch(resetExpanded())
        setSearchParams(params)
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

    return (
        <Box {...ConsultationsPageStyles.container}>
            <Text {...ConsultationsPageStyles.pageHeader}>Консультации</Text>

            <Box {...ConsultationsPageStyles.filterBlock}>
                <Stack spacing={5}>
                    <HStack gap="20" w="100%" align="flex-end">
                        <FormControl w="50%">
                            <FormLabel {...ConsultationsPageStyles.secondaryText}>МКБ-10</FormLabel>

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
                            <FormLabel
                                {...ConsultationsPageStyles.secondaryText}
                                whiteSpace="nowrap"
                            >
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
                            {...ConsultationsPageStyles.createButton}
                            w="200px"
                            alignSelf="flex-end"
                            onClick={handleSearch}
                        >
                            Поиск
                        </Button>
                    </HStack>
                </Stack>
            </Box>

            {isLoading ? (
                <Flex justify="center" align="center" minH="200px">
                    <Spinner size="lg" />
                </Flex>
            ) : (
                <Grid
                    {...ConsultationsPageStyles.grid}
                    templateColumns={
                        searchParams.get("grouped") === "true"
                            ? "1fr"
                            : ConsultationsPageStyles.grid.templateColumns
                    }
                >
                    {inspections
                        .filter(i => (groupedFromUrl ? i.previousId === null : true))
                        .map(inspection => {
                            const orderedChain = chains[inspection.id]
                                ? chains[inspection.id]
                                : [inspection]

                            return (
                                <InspectionNode
                                    key={inspection.id}
                                    inspection={inspection}
                                    depth={0}
                                    grouped={groupedFromUrl}
                                    orderedChain={orderedChain}
                                    onToggleChain={handleToggleChain}
                                />
                            )
                        })}
                </Grid>
            )}

            <Flex {...ConsultationsPageStyles.pagination}>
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

export default ConsultationsPage
