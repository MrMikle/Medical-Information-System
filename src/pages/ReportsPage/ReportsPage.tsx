import React, { useEffect, useRef, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { ChevronDownIcon } from "@chakra-ui/icons"
import {
    Box,
    Button,
    FormControl,
    FormLabel,
    HStack,
    Input,
    Menu,
    MenuButton,
    MenuItemOption,
    MenuList,
    MenuOptionGroup,
    Spinner,
    Table,
    TableContainer,
    Tbody,
    Td,
    Text,
    Th,
    Thead,
    Tr,
} from "@chakra-ui/react"

import { useLazyGetReportQuery } from "../../features/api/reports/reportsApi"
import { fetchIcd, type Icd } from "../../features/dictionary/icdRoots"

import { ReportsPageStyles } from "./ReportsPage.styles"

const ReportsPage: React.FC = () => {
    const menuButtonRef = useRef<HTMLButtonElement>(null)
    const [menuWidth, setMenuWidth] = useState<number | undefined>(undefined)
    const [triggerReport, { data, isLoading }] = useLazyGetReportQuery()

    const [icdList, setIcdList] = useState<Icd[]>([])

    const [dateError, setDateError] = useState({
        start: "",
        end: "",
        range: "",
    })

    const [searchParams, setSearchParams] = useSearchParams()
    const [selectedIcd, setSelectedIcd] = useState<string[]>(searchParams.getAll("icdRoots") || [])

    const [startDate, setStartDate] = useState(
        searchParams.get("start")
            ? new Date(searchParams.get("start") ?? "").toISOString().slice(0, 16)
            : ""
    )

    const [endDate, setEndDate] = useState(
        searchParams.get("end")
            ? new Date(searchParams.get("end") ?? "").toISOString().slice(0, 16)
            : ""
    )

    useEffect(() => {
        void fetchIcd().then(setIcdList)
    }, [])

    useEffect(() => {
        if (menuButtonRef.current) {
            setMenuWidth(menuButtonRef.current.offsetWidth)
        }
    }, [])

    const shiftToUtc = (value: string) => {
        const date = new Date(value)
        return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString()
    }

    const handleGenerate = async () => {
        setDateError({ start: "", end: "", range: "" })

        let hasError = false

        if (!startDate) {
            setDateError(prev => ({ ...prev, start: "Обязательное поле" }))
            hasError = true
        }

        if (!endDate) {
            setDateError(prev => ({ ...prev, end: "Обязательное поле" }))
            hasError = true
        }

        if (hasError) return

        if (new Date(startDate) > new Date(endDate)) {
            setDateError(prev => ({
                ...prev,
                range: "Дата 'с' не может быть позже даты 'по'",
            }))
            return
        }

        const startIso = shiftToUtc(startDate)
        const endIso = shiftToUtc(endDate)

        const payload = {
            start: startIso,
            end: endIso,
            icdRoots: selectedIcd.length ? selectedIcd : [],
        }

        try {
            await triggerReport(payload).unwrap()

            const params = new URLSearchParams()
            params.set("start", startIso)
            params.set("end", endIso)
            selectedIcd.forEach(id => params.append("icdRoots", id))
            setSearchParams(params)
        } catch (err: any) {
            alert(err?.data?.message || err?.message || "Ошибка загрузки отчета")
        }
    }

    return (
        <Box {...ReportsPageStyles.container}>
            <Text {...ReportsPageStyles.pageHeader}>Отчеты и статистика</Text>

            <Box display="flex" flexDirection="column" gap="5" {...ReportsPageStyles.filterBlock}>
                <Text {...ReportsPageStyles.filterHeader}>Статистика осмотров</Text>

                <HStack spacing={6} align="flex-end" w="100%">
                    <FormControl w="20%" isInvalid={!!dateError.start || !!dateError.range}>
                        <FormLabel {...ReportsPageStyles.secondaryText}>Дата с</FormLabel>
                        <Input
                            type="datetime-local"
                            value={startDate}
                            onChange={e => {
                                setStartDate(e.target.value)
                                setDateError({ start: "", end: "", range: "" })
                            }}
                            bg="white"
                        />
                    </FormControl>

                    <FormControl w="20%" isInvalid={!!dateError.end || !!dateError.range}>
                        <FormLabel {...ReportsPageStyles.secondaryText}>Дата по</FormLabel>
                        <Input
                            type="datetime-local"
                            value={endDate}
                            onChange={e => {
                                setEndDate(e.target.value)
                                setDateError({ start: "", end: "", range: "" })
                            }}
                            bg="white"
                        />
                    </FormControl>

                    <FormControl w="60%">
                        <FormLabel {...ReportsPageStyles.secondaryText}>МКБ-10</FormLabel>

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
                                    color={selectedIcd.length > 0 ? "black" : "grey"}
                                    display="inline-block"
                                >
                                    {selectedIcd.length > 0
                                        ? icdList
                                              .filter(i => selectedIcd.includes(i.id))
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
                                    value={selectedIcd}
                                    onChange={values => setSelectedIcd(values as string[])}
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
                </HStack>

                {(dateError.start || dateError.end || dateError.range) && (
                    <Box mt={2}>
                        {dateError.start && (
                            <Text color="red.500" fontSize="sm">
                                {dateError.start} (Дата с)
                            </Text>
                        )}

                        {dateError.end && (
                            <Text color="red.500" fontSize="sm">
                                {dateError.end} (Дата по)
                            </Text>
                        )}

                        {dateError.range && (
                            <Text color="red.500" fontSize="sm">
                                {dateError.range}
                            </Text>
                        )}
                    </Box>
                )}

                <Button {...ReportsPageStyles.createButton} w="200px" onClick={handleGenerate}>
                    Сохранить сводку
                </Button>
            </Box>

            {isLoading && <Spinner mt={4} />}

            {data &&
                (() => {
                    const roots = data.filters.icdRoots ?? []

                    return (
                        <Box {...ReportsPageStyles.tableWrapper}>
                            <TableContainer>
                                <Table {...ReportsPageStyles.table}>
                                    <Thead bg="gray.50">
                                        <Tr>
                                            <Th {...ReportsPageStyles.th}>Пациент</Th>

                                            {roots.map(root => (
                                                <Th
                                                    key={root}
                                                    textAlign="center"
                                                    {...ReportsPageStyles.th}
                                                >
                                                    {root}
                                                </Th>
                                            ))}
                                        </Tr>
                                    </Thead>

                                    <Tbody>
                                        {data.records.map((record, index) => (
                                            <Tr key={index}>
                                                <Td {...ReportsPageStyles.td}>
                                                    <Box>
                                                        <Box {...ReportsPageStyles.patientCell}>
                                                            {record.patientName}
                                                        </Box>
                                                        <Box {...ReportsPageStyles.subText}>
                                                            {new Date(
                                                                record.patientBirthdate
                                                            ).toLocaleDateString()}
                                                        </Box>
                                                    </Box>
                                                </Td>

                                                {roots.map(root => (
                                                    <Td
                                                        key={root}
                                                        textAlign="center"
                                                        {...ReportsPageStyles.td}
                                                    >
                                                        {record.visitsByRoot[root] ?? 0}
                                                    </Td>
                                                ))}
                                            </Tr>
                                        ))}

                                        <Tr {...ReportsPageStyles.summaryRow}>
                                            <Td {...ReportsPageStyles.td}>Итого</Td>

                                            {roots.map(root => (
                                                <Td
                                                    key={root}
                                                    textAlign="center"
                                                    {...ReportsPageStyles.td}
                                                >
                                                    {data.summaryByRoot[root] ?? 0}
                                                </Td>
                                            ))}
                                        </Tr>
                                    </Tbody>
                                </Table>
                            </TableContainer>
                        </Box>
                    )
                })()}
        </Box>
    )
}

export default ReportsPage
