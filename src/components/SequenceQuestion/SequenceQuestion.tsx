import React, { useState } from 'react'
import type { SequenceQuestion } from '../../types/test'
import styles from './SequenceQuestion.module.css'

type Props = {
	question: SequenceQuestion & { number: number }
	answer: number[]
	onAnswerChange: (answer: number[]) => void
}

const SequenceQuestionComp: React.FC<Props> = ({
	question,
	answer,
	onAnswerChange,
}) => {
	// Инициализируем состояние текущим ответом
	const [order, setOrder] = useState<number[]>(answer || [])

	const handleItemToggle = (value: number) => {
		let newOrder: number[]

		if (order.includes(value)) {
			newOrder = order.filter(item => item !== value)
		} else {
			newOrder = [...order, value]
		}

		setOrder(newOrder)
		onAnswerChange(newOrder)
	}

	const handleMoveUp = (index: number) => {
		if (index === 0) return

		const newOrder = [...order]
		const temp = newOrder[index]
		newOrder[index] = newOrder[index - 1]
		newOrder[index - 1] = temp

		setOrder(newOrder)
		onAnswerChange(newOrder)
	}

	const handleMoveDown = (index: number) => {
		if (index === order.length - 1) return

		const newOrder = [...order]
		const temp = newOrder[index]
		newOrder[index] = newOrder[index + 1]
		newOrder[index + 1] = temp

		setOrder(newOrder)
		onAnswerChange(newOrder)
	}

	const handleClear = () => {
		const newOrder: number[] = []
		setOrder(newOrder)
		onAnswerChange(newOrder)
	}

	return (
		<div className={styles.container}>
			<h3 className={styles.questionNumber}>Вопрос {question.number}</h3>
			<div className={styles.questionText}>{question.text}</div>

			<div className={styles.selectionArea}>
				<div className={styles.availableItems}>
					<h4>Выберите элементы в правильном порядке:</h4>
					<div className={styles.itemsGrid}>
						{question.items.map(item => (
							<button
								key={item.value}
								onClick={() => handleItemToggle(item.value)}
								className={`${styles.itemButton} ${
									order.includes(item.value) ? styles.selected : ''
								}`}
								disabled={order.includes(item.value)}
							>
								{item.label}
							</button>
						))}
					</div>
				</div>
				<div className={styles.selectedSequence}>
					<h4>
						Ваша последовательность:
						{order.length > 0 && (
							<button onClick={handleClear} className={styles.clearButton}>
								Очистить
							</button>
						)}
					</h4>

					{order.length === 0 ? (
						<div className={styles.emptySequence}>
							Нажмите на элементы выше, чтобы добавить их в последовательность
						</div>
					) : (
						<div className={styles.sequenceList}>
							{order.map((value, index) => {
								const item = question.items.find(i => i.value === value)
								return (
									<div
										key={`${value}-${index}`}
										className={styles.sequenceItem}
									>
										<span className={styles.itemNumber}>{index + 1}</span>
										<span className={styles.itemLabel}>{item?.label}</span>
										<div className={styles.controls}>
											<button
												onClick={() => handleMoveUp(index)}
												disabled={index === 0}
												className={styles.moveButton}
												title='Переместить выше'
											>
												↑
											</button>
											<button
												onClick={() => handleMoveDown(index)}
												disabled={index === order.length - 1}
												className={styles.moveButton}
												title='Переместить ниже'
											>
												↓
											</button>
											<button
												onClick={() => {
													const newOrder = order.filter((_, i) => i !== index)
													setOrder(newOrder)
													onAnswerChange(newOrder)
												}}
												className={styles.removeButton}
												title='Удалить'
											>
												×
											</button>
										</div>
									</div>
								)
							})}
						</div>
					)}
				</div>
			</div>
		</div>
	)
}

export default SequenceQuestionComp
