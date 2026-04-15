import React, { useState } from "react"
import { useParams } from "react-router-dom"
import { Box, Button, Flex, Input, Text, Textarea, useDisclosure } from "@chakra-ui/react"

import type { Comment as ConsultationComment } from "../../../features/api/consultations/consultationsApi"
import {
    useAddCommentMutation,
    useEditCommentMutation,
    useGetConsultationByIdQuery,
} from "../../../features/api/consultations/consultationsApi"
import { useGetInspectionByIdQuery } from "../../../features/api/inspections/inspectionsApi"
import EditInspectionPage from "../EditInspectionPage/EditInspectionPage"

import { inspectionDetailsStyles } from "./InspectionDetailsPage.styles"

type CommentNode = ConsultationComment & {
    children: CommentNode[]
}

const CommentItem: React.FC<{
    comment: CommentNode
    consultation: any
}> = ({ comment, consultation }) => {
    const [isEditing, setIsEditing] = useState(false)
    const [editText, setEditText] = useState(comment.content)
    const [replyText, setReplyText] = useState("")
    const [showChildren, setShowChildren] = useState(false)
    const [showReply, setShowReply] = useState(false)

    const currentUserId = localStorage.getItem("userId") ?? ""

    const isEdited = comment.modifiedDate !== comment.createTime

    const isAuthor = String(comment.authorId) === currentUserId

    const [triggerEdit] = useEditCommentMutation()
    const [triggerAdd] = useAddCommentMutation()

    const handleReply = async () => {
        try {
            await triggerAdd({
                consultationId: consultation.id,
                content: replyText,
                parentId: comment.id,
            }).unwrap()

            setShowReply(false)
            setReplyText("")
        } catch (err: any) {
            alert(err?.data?.message || err?.message || "Ошибка при ответе")
        }
    }

    const handleEdit = async () => {
        try {
            await triggerEdit({
                consultationId: consultation.id,
                commentId: comment.id,
                content: editText,
            }).unwrap()

            setIsEditing(false)
        } catch (err: any) {
            alert(err?.data?.message || err?.message || "Ошибка при редактировании")
        }
    }

    return (
        <Box mt={3} pl={3}>
            <Text fontSize="sm" fontWeight="500">
                {comment.author}{" "}
                <Text as="span" color="gray.500" fontWeight="normal">
                    ({consultation.speciality.name})
                </Text>
            </Text>

            {!isEditing ? (
                <Text fontSize="sm" mt={1} pl={2}>
                    {comment.content}
                    {isEdited && (
                        <Text as="span" color="gray.500" ml={2}>
                            (изменено)
                        </Text>
                    )}
                </Text>
            ) : (
                <Box mt={2}>
                    <Textarea
                        value={editText}
                        onChange={e => setEditText(e.target.value)}
                        size="sm"
                    />
                    <Button size="xs" mt={1} onClick={handleEdit}>
                        Сохранить
                    </Button>
                </Box>
            )}

            <Flex align="center" gap={4} mt={2}>
                <Text {...inspectionDetailsStyles.grayText}>
                    {(() => {
                        const d = new Date(comment.modifiedDate)
                        const date = d.toLocaleDateString()
                        const time = d.toLocaleTimeString().slice(0, 5)
                        return `${date} ${time}`
                    })()}
                </Text>

                <Text {...inspectionDetailsStyles.link} onClick={() => setShowReply(v => !v)}>
                    Ответить
                </Text>

                {isAuthor && (
                    <Text {...inspectionDetailsStyles.link} onClick={() => setIsEditing(true)}>
                        Редактировать
                    </Text>
                )}

                {comment.children.length > 0 && (
                    <Text
                        {...inspectionDetailsStyles.link}
                        onClick={() => setShowChildren(v => !v)}
                    >
                        {showChildren
                            ? "Скрыть ответы"
                            : `Показать ответы (${comment.children.length})`}
                    </Text>
                )}
            </Flex>

            {showReply && (
                <Flex mt={2} gap={2}>
                    <Input
                        value={replyText}
                        bg="white"
                        onChange={e => setReplyText(e.target.value)}
                        placeholder="Оставить комментарий"
                        size="sm"
                    />

                    <Button
                        size="sm"
                        minW="200"
                        borderRadius="0"
                        {...inspectionDetailsStyles.button}
                        onClick={handleReply}
                    >
                        Оставить комментарий
                    </Button>
                </Flex>
            )}

            {showChildren &&
                comment.children.map(child => (
                    <CommentItem key={child.id} comment={child} consultation={consultation} />
                ))}
        </Box>
    )
}

const ConsultationCommentsBlock: React.FC<{ consultationId: string }> = ({ consultationId }) => {
    const buildCommentsTree = (comments: ConsultationComment[]): CommentNode[] => {
        const map = new Map<string, CommentNode>()

        comments.forEach(c => {
            map.set(c.id, { ...c, children: [] })
        })

        const roots: CommentNode[] = []

        comments.forEach(c => {
            if (c.parentId) {
                const parent = map.get(c.parentId)
                const child = map.get(c.id)
                if (parent && child) {
                    parent.children.push(child)
                }
            } else {
                const root = map.get(c.id)
                if (root) {
                    roots.push(root)
                }
            }
        })

        return roots
    }

    const { data, isLoading } = useGetConsultationByIdQuery(consultationId)

    if (isLoading || !data) return null

    const tree = buildCommentsTree(data.comments)

    return (
        <>
            {tree.map(root => (
                <CommentItem key={root.id} comment={root} consultation={data} />
            ))}
        </>
    )
}

const InspectionDetailsPage: React.FC = () => {
    const { id } = useParams()
    const { isOpen, onOpen, onClose } = useDisclosure()

    const {
        data: currentInspection,
        isLoading,
        refetch,
    } = useGetInspectionByIdQuery(id ?? "", { skip: !id })

    if (isLoading || !currentInspection) return null

    const dateObj = new Date(currentInspection.date)

    const date = dateObj.toLocaleDateString()
    const time = dateObj.toLocaleTimeString().slice(0, 5)

    return (
        <Box {...inspectionDetailsStyles.container}>
            <Box {...inspectionDetailsStyles.card}>
                <Flex justify="space-between">
                    <Text {...inspectionDetailsStyles.cardHeader} fontSize="2xl">
                        Амбулаторный осмотр от {date} - {time}
                    </Text>

                    <Button size="sm" {...inspectionDetailsStyles.button} onClick={onOpen}>
                        Редактировать осмотр
                    </Button>
                </Flex>

                <Text mt={3} fontWeight="500">
                    Пациент: {currentInspection.patient.name}
                </Text>

                <Text>
                    Пол: {currentInspection.patient.gender === "Male" ? "женский" : "мужской"}
                </Text>

                <Text>
                    Дата рождения:{" "}
                    {new Date(currentInspection.patient.birthday).toLocaleDateString()}
                </Text>

                <Text {...inspectionDetailsStyles.grayText} mt={3}>
                    Медицинский работник: {currentInspection.doctor.name}
                </Text>
            </Box>

            <Box {...inspectionDetailsStyles.card}>
                <Text {...inspectionDetailsStyles.cardHeader}>Жалобы</Text>
                <Text mt={2}>{currentInspection.complaints}</Text>
            </Box>

            <Box {...inspectionDetailsStyles.card}>
                <Text {...inspectionDetailsStyles.cardHeader}>Анамнез заболевания</Text>
                <Text mt={2}>{currentInspection.anamnesis}</Text>
            </Box>

            {currentInspection.consultations.map(c => {
                if (!c.rootComment) return null
                const root = c.rootComment

                return (
                    <Box key={c.id} {...inspectionDetailsStyles.card}>
                        <Text {...inspectionDetailsStyles.cardHeader}>Консультация</Text>

                        <Text mt={2} fontWeight="600">
                            Консультант: {root.author.name || "—"}
                        </Text>

                        <Text {...inspectionDetailsStyles.grayText}>
                            Специализация консультанта: {c.speciality.name}
                        </Text>

                        <Text fontWeight="600" mb={2} mt={4}>
                            Комментарии
                        </Text>

                        <ConsultationCommentsBlock consultationId={c.id} />
                    </Box>
                )
            })}

            <Box {...inspectionDetailsStyles.card}>
                <Text {...inspectionDetailsStyles.cardHeader}>Диагнозы</Text>
                {currentInspection.diagnoses.map(d => (
                    <Box key={d.id} mt={3}>
                        <Text fontWeight="600">
                            ({d.code}) {d.name}
                        </Text>

                        <Text mt={1} {...inspectionDetailsStyles.grayText}>
                            Тип в осмотре:{" "}
                            {d.type === "Main"
                                ? "Основной"
                                : d.type === "Concomitant"
                                  ? "Сопутствующий"
                                  : "Осложнение"}
                        </Text>

                        <Text {...inspectionDetailsStyles.grayText}>
                            Расшифровка: {d.description || "-"}
                        </Text>
                    </Box>
                ))}
            </Box>

            <Box {...inspectionDetailsStyles.card}>
                <Text {...inspectionDetailsStyles.cardHeader}>Рекомендации по лечению</Text>

                <Text mt={2}>{currentInspection.treatment}</Text>
            </Box>

            <Box {...inspectionDetailsStyles.card}>
                <Text {...inspectionDetailsStyles.cardHeader}>Заключение</Text>

                <Text fontWeight="600" mt={2}>
                    {currentInspection.conclusion === "Death"
                        ? "Смерть"
                        : currentInspection.conclusion === "Disease"
                          ? "Болезнь"
                          : "Выздоровление"}
                </Text>

                {currentInspection.conclusion === "Disease" && (
                    <Text mt={2}>
                        Дата следующего визита:{" "}
                        {(() => {
                            if (!currentInspection.nextVisitDate) return null
                            const d = new Date(currentInspection.nextVisitDate)
                            const date = d.toLocaleDateString()
                            const time = d.toLocaleTimeString().slice(0, 5)
                            return `${date} ${time}`
                        })()}
                    </Text>
                )}

                {currentInspection.conclusion === "Death" && (
                    <Text mt={2}>
                        Дата и время смерти:{" "}
                        {(() => {
                            if (!currentInspection.deathDate) return null
                            const d = new Date(currentInspection.deathDate)
                            const date = d.toLocaleDateString()
                            const time = d.toLocaleTimeString().slice(0, 5)
                            return `${date} ${time}`
                        })()}
                    </Text>
                )}
            </Box>
            <EditInspectionPage
                isOpen={isOpen}
                onClose={onClose}
                inspection={currentInspection}
                onSuccess={() => {
                    if (id) {
                        void refetch()
                    }
                }}
            />
        </Box>
    )
}

export default InspectionDetailsPage
