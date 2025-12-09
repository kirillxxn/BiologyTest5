/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect, useRef } from 'react'
import MatchingQuestionComp from '../MatchingQuestion/MatchingQuestion'
import SequenceQuestionComp from '../SequenceQuestion/SequenceQuestion'
import { questions } from '../../data/questions'
import type {
	TestState,
	UserAnswer,
	Question as QuestionType,
	SequenceQuestion,
	MatchingQuestion,
} from '../../types/test'
import styles from './TestComponent.module.css'

const TestComponent: React.FC = () => {
	const [testState, setTestState] = useState<TestState>({
		currentQuestion: 0,
		answers: {},
		showResults: false,
		timeSpent: 0,
		mode: 'test',
		mistakeQuestions: [],
	})

	const [showAnswers, setShowAnswers] = useState<boolean>(false)
	const testContainerRef = useRef<HTMLDivElement>(null)

	const scrollToTop = () => {
		if (testContainerRef.current) {
			testContainerRef.current.scrollIntoView({
				behavior: 'smooth',
				block: 'start',
			})
		} else {
			window.scrollTo({ top: 0, behavior: 'smooth' })
		}
	}

	useEffect(() => {
		scrollToTop()
	}, [testState.currentQuestion])

	useEffect(() => {
		if (testState.showResults) {
			scrollToTop()
		}
	}, [testState.showResults])

	useEffect(() => {
		if (!testState.showResults) {
			const timer = setInterval(() => {
				setTestState(prev => ({
					...prev,
					timeSpent: prev.timeSpent + 1,
				}))
			}, 1000)
			return () => clearInterval(timer)
		}
	}, [testState.showResults])

	const handleAnswer = (answer: any) => {
		const currentQuestionData = getCurrentQuestion()
		const questionIndex = getCurrentQuestionIndex()
		const isSequence = currentQuestionData.type === 'sequence'

		let isCorrect: boolean

		if (isSequence) {
			const userAnswer = answer as number[]
			const correctAnswer = currentQuestionData.correctAnswer as number[]

			isCorrect =
				userAnswer.length === correctAnswer.length &&
				userAnswer.every((val, idx) => val === correctAnswer[idx])
		} else {
			const userAnswer = answer as [number, number] | [number, number, number]
			const correctAnswer = currentQuestionData.correctAnswer as
				| [number, number]
				| [number, number, number]

			isCorrect = userAnswer.every((val, idx) => val === correctAnswer[idx])
		}

		setTestState(prev => ({
			...prev,
			answers: {
				...prev.answers,
				[questionIndex]: {
					answer,
					isCorrect,
				},
			},
		}))
	}

	const getCurrentQuestion = (): QuestionType => {
		if (testState.mode === 'mistakes') {
			const mistakeIndex = testState.mistakeQuestions[testState.currentQuestion]
			return questions[mistakeIndex]
		}
		return questions[testState.currentQuestion]
	}

	const getCurrentQuestionIndex = (): number => {
		if (testState.mode === 'mistakes') {
			return testState.mistakeQuestions[testState.currentQuestion]
		}
		return testState.currentQuestion
	}

	const getTotalQuestions = () => {
		if (testState.mode === 'mistakes') {
			return testState.mistakeQuestions.length
		}
		return questions.length
	}

	const nextQuestion = () => {
		const total = getTotalQuestions()
		if (testState.currentQuestion < total - 1) {
			setTestState(prev => ({
				...prev,
				currentQuestion: prev.currentQuestion + 1,
			}))
		} else {
			if (testState.mode === 'test') {
				calculateResults()
			} else {
				setTestState(prev => ({
					...prev,
					showResults: true,
				}))
			}
		}
	}

	const prevQuestion = () => {
		if (testState.currentQuestion > 0) {
			setTestState(prev => ({
				...prev,
				currentQuestion: prev.currentQuestion - 1,
			}))
		}
	}

	const goToQuestion = (index: number) => {
		setTestState(prev => ({
			...prev,
			currentQuestion: index,
		}))
	}

	const calculateResults = () => {
		const mistakes: number[] = []

		questions.forEach((_, index: number) => {
			const answer = testState.answers[index]
			if (!answer || !answer.isCorrect) {
				mistakes.push(index)
			}
		})

		setTestState(prev => ({
			...prev,
			showResults: true,
			mistakeQuestions: mistakes,
		}))
	}

	const startMistakesReview = () => {
		if (testState.mistakeQuestions.length === 0) {
			alert('У вас нет ошибок для повторения! 🎉')
			return
		}

		setTestState({
			currentQuestion: 0,
			answers: {},
			showResults: false,
			timeSpent: 0,
			mode: 'mistakes',
			mistakeQuestions: testState.mistakeQuestions,
		})
		setShowAnswers(false)
	}

	const restartTest = () => {
		setTestState({
			currentQuestion: 0,
			answers: {},
			showResults: false,
			timeSpent: 0,
			mode: 'test',
			mistakeQuestions: [],
		})
		setShowAnswers(false)
	}

	const formatTime = (seconds: number): string => {
		const mins = Math.floor(seconds / 60)
		const secs = seconds % 60
		return `${mins}:${secs < 10 ? '0' : ''}${secs}`
	}

	const toggleShowAnswers = () => {
		setShowAnswers(prev => !prev)
	}

	const getQuestionStatus = (
		index: number
	): 'correct' | 'incorrect' | 'unanswered' | 'current' => {
		if (testState.mode === 'mistakes') {
			const originalIndex = testState.mistakeQuestions[index]
			if (index === testState.currentQuestion) return 'current'
			if (!testState.answers[originalIndex]) return 'unanswered'
			return testState.answers[originalIndex].isCorrect
				? 'correct'
				: 'incorrect'
		}

		if (index === testState.currentQuestion) return 'current'
		if (!testState.answers[index]) return 'unanswered'
		return testState.answers[index].isCorrect ? 'correct' : 'incorrect'
	}

	const getQuestionNumber = (index: number): number => {
		if (testState.mode === 'mistakes') {
			return testState.mistakeQuestions[index] + 1
		}
		return index + 1
	}

	const renderQuestionGrid = () => {
		const totalQuestions = getTotalQuestions()

		if (testState.mode === 'mistakes') {
			return (
				<div className={styles.questionGridCompact}>
					{Array.from({ length: totalQuestions }, (_, index) => (
						<button
							key={index}
							onClick={() => goToQuestion(index)}
							className={`
                ${styles.questionButton} 
                ${styles[getQuestionStatus(index)]}
              `}
							title={`Вопрос ${getQuestionNumber(index)}`}
						>
							{getQuestionNumber(index)}
						</button>
					))}
				</div>
			)
		}

		return (
			<div className={styles.questionGridFull}>
				{Array.from({ length: totalQuestions }, (_, index) => (
					<button
						key={index}
						onClick={() => goToQuestion(index)}
						className={`
              ${styles.questionButton} 
              ${styles[getQuestionStatus(index)]}
            `}
						title={`Вопрос ${getQuestionNumber(index)}`}
					>
						{getQuestionNumber(index)}
					</button>
				))}
			</div>
		)
	}

	const renderMatchingAnswerComparison = (
		question: MatchingQuestion,
		userAnswer: UserAnswer | undefined,
		isCorrect: boolean
	) => {
		// Если нет ответа пользователя
		if (!userAnswer || !userAnswer.answer) {
			return (
				<div className={styles.noAnswer}>
					<strong>Ваш ответ:</strong> — Не отвечено
				</div>
			)
		}

		const isTwoAnswer = question.correctAnswer.length === 2
		const answerLabels = isTwoAnswer ? ['А', 'Б'] : ['А', 'Б', 'В']
		const columns = isTwoAnswer ? 2 : 3
		const userAnswerArray = userAnswer.answer as number[]

		return (
			<div className={styles.matchingAnswer}>
				<div className={styles.answerComparison}>
					<div className={styles.answerColumn}>
						<strong>Ваш ответ:</strong>
						<div className={styles.answerTable} data-columns={columns}>
							<div className={styles.tableHeader}>
								{answerLabels.map(label => (
									<div key={label} className={styles.tableCell}>
										{label}
									</div>
								))}
							</div>
							<div className={styles.tableRow}>
								{userAnswerArray.map((value: number, index: number) => (
									<div
										key={index}
										className={`
                    ${styles.tableCell} 
                    ${
											!isCorrect && value !== question.correctAnswer[index]
												? styles.wrongAnswer
												: ''
										}
                  `}
									>
										{value || '—'}
									</div>
								))}
							</div>
						</div>
					</div>

					{!isCorrect && (
						<div className={styles.answerColumn}>
							<strong className={styles.correctAnswerTitle}>
								Правильный ответ:
							</strong>
							<div className={styles.answerTable} data-columns={columns}>
								<div className={styles.tableHeader}>
									{answerLabels.map(label => (
										<div key={label} className={styles.tableCell}>
											{label}
										</div>
									))}
								</div>
								<div className={styles.tableRow}>
									{question.correctAnswer.map(
										(value: number, index: number) => (
											<div
												key={index}
												className={`${styles.tableCell} ${styles.correctAnswer}`}
											>
												{value}
											</div>
										)
									)}
								</div>
							</div>
						</div>
					)}
				</div>
			</div>
		)
	}

	const renderSequenceAnswerComparison = (
		question: SequenceQuestion,
		userAnswer: UserAnswer | undefined,
		isCorrect: boolean
	) => {
		// Если нет ответа пользователя
		if (!userAnswer || !userAnswer.answer) {
			return (
				<div className={styles.noAnswer}>
					<strong>Ваш ответ:</strong> — Не отвечено
				</div>
			)
		}

		const userSeq = userAnswer.answer as number[]
		const correctSeq = question.correctAnswer as number[]

		return (
			<div className={styles.sequenceAnswerComparison}>
				<div className={styles.answerColumn}>
					<strong>Ваш ответ:</strong>
					<div className={styles.sequenceList}>
						{userSeq.length === 0 ? (
							<div className={styles.noAnswer}>— Не отвечено</div>
						) : (
							<ol className={styles.answerSequence}>
								{userSeq.map((value: number, index: number) => {
									const item = question.items.find(i => i.value === value)
									const isWrong = correctSeq[index] !== value

									return (
										<li
											key={index}
											className={`${styles.sequenceItem} ${
												isWrong ? styles.wrongItem : ''
											}`}
										>
											{item?.label}
											{isWrong && (
												<span className={styles.correctIndicator}>
													(правильно:{' '}
													{
														question.items.find(
															i => i.value === correctSeq[index]
														)?.label
													}
													)
												</span>
											)}
										</li>
									)
								})}
							</ol>
						)}
					</div>
				</div>

				{!isCorrect && (
					<div className={styles.answerColumn}>
						<strong className={styles.correctAnswerTitle}>
							Правильный ответ:
						</strong>
						<div className={styles.sequenceList}>
							<ol className={styles.correctSequence}>
								{correctSeq.map((value: number, index: number) => {
									const item = question.items.find(i => i.value === value)
									return (
										<li key={index} className={styles.sequenceItem}>
											{item?.label}
										</li>
									)
								})}
							</ol>
						</div>
					</div>
				)}
			</div>
		)
	}

	if (testState.showResults) {
		const total = questions.length
		const correct = total - testState.mistakeQuestions.length
		const percentage = Math.round((correct / total) * 100)

		return (
			<div className={styles.results} ref={testContainerRef}>
				<h2>Результаты теста</h2>
				<div className={styles.resultStats}>
					<div className={styles.resultItem}>
						<span className={styles.resultLabel}>Правильных ответов:</span>
						<span className={styles.resultValue}>
							{correct} из {total}
						</span>
					</div>
					<div className={styles.resultItem}>
						<span className={styles.resultLabel}>Процент выполнения:</span>
						<span
							className={styles.resultValue}
							style={{
								color:
									percentage >= 80
										? '#27ae60'
										: percentage >= 60
										? '#f39c12'
										: '#e74c3c',
							}}
						>
							{percentage}%
						</span>
					</div>
					<div className={styles.resultItem}>
						<span className={styles.resultLabel}>Время выполнения:</span>
						<span className={styles.resultValue}>
							{formatTime(testState.timeSpent)}
						</span>
					</div>
					<div className={styles.resultItem}>
						<span className={styles.resultLabel}>Ошибок:</span>
						<span className={styles.resultValue}>
							{testState.mistakeQuestions.length}
						</span>
					</div>
				</div>

				<div className={styles.resultsActions}>
					{testState.mistakeQuestions.length > 0 && (
						<button
							onClick={startMistakesReview}
							className={styles.mistakesButton}
						>
							Проработать ошибки
						</button>
					)}
					<button
						onClick={toggleShowAnswers}
						className={styles.showAnswersButton}
					>
						{showAnswers ? 'Скрыть ответы' : 'Показать ответы'}
					</button>

					<button onClick={restartTest} className={styles.restartButton}>
						Начать заново
					</button>
				</div>

				{showAnswers && (
					<div className={styles.answersReview}>
						<h3>Проверка ответов</h3>
						<div className={styles.answersList}>
							{questions.map((question: QuestionType, index: number) => {
								const userAnswer = testState.answers[index]
								const isCorrect = userAnswer?.isCorrect || false
								const isMistake = testState.mistakeQuestions.includes(index)

								return (
									<div
										key={`answer-${question.id}-${index}`}
										className={`${styles.answerItem} ${
											isMistake ? styles.mistakeItem : ''
										}`}
									>
										<div className={styles.answerHeader}>
											<span className={styles.questionNumber}>
												Вопрос {index + 1} (
												{question.type === 'sequence'
													? 'последовательность'
													: 'соответствие'}
												)
											</span>
											<span
												className={`
                          ${styles.answerStatus} 
                          ${
														userAnswer
															? isCorrect
																? styles.correct
																: styles.incorrect
															: styles.unanswered
													}
                        `}
											>
												{userAnswer
													? isCorrect
														? '✓ Правильно'
														: '✗ Неправильно'
													: 'Не отвечено'}
											</span>
										</div>

										<div className={styles.questionText}>{question.text}</div>

										{question.type === 'sequence' ? (
											<div className={styles.questionSequencePreview}>
												<strong>Элементы для упорядочивания:</strong>
												<div className={styles.sequenceItemsPreview}>
													{(question as SequenceQuestion).items.map(item => (
														<div
															key={item.value}
															className={styles.sequenceItemPreview}
														>
															{item.label}
														</div>
													))}
												</div>

												{renderSequenceAnswerComparison(
													question as SequenceQuestion,
													userAnswer,
													isCorrect
												)}
											</div>
										) : (
											<div className={styles.questionColumnsPreview}>
												<div className={styles.previewColumn}>
													<strong>
														{(question as MatchingQuestion).leftColumn.title}
													</strong>
													{(question as MatchingQuestion).leftColumn.items.map(
														item => (
															<div
																key={item.value}
																className={styles.previewItem}
															>
																{item.label}
															</div>
														)
													)}
												</div>
												<div className={styles.previewColumn}>
													<strong>
														{(question as MatchingQuestion).rightColumn.title}
													</strong>
													{(question as MatchingQuestion).rightColumn.items.map(
														item => (
															<div
																key={item.value}
																className={styles.previewItem}
															>
																{item.label}
															</div>
														)
													)}
												</div>

												{renderMatchingAnswerComparison(
													question as MatchingQuestion,
													userAnswer,
													isCorrect
												)}
											</div>
										)}
									</div>
								)
							})}
						</div>
					</div>
				)}
			</div>
		)
	}

	const currentQuestionData = getCurrentQuestion()
	const questionIndex = getCurrentQuestionIndex()

	const currentAnswer =
		testState.answers[questionIndex]?.answer ||
		(currentQuestionData.type === 'sequence'
			? []
			: (currentQuestionData as MatchingQuestion).correctAnswer.length === 2
			? [0, 0]
			: [0, 0, 0])

	const totalQuestions = getTotalQuestions()
	const currentNumber = questionIndex + 1

	return (
		<div className={styles.testContainer} ref={testContainerRef}>
			<div className={styles.header}>
				<h1>
					{testState.mode === 'mistakes'
						? 'Работа над ошибками'
						: 'Тест по биологии 5'}
					{testState.mode === 'mistakes' && (
						<span className={styles.mistakesBadge}>
							{testState.mistakeQuestions.length} вопросов
						</span>
					)}
				</h1>
				<div className={styles.stats}>
					<div className={styles.progress}>
						Вопрос {currentNumber} из {questions.length}
					</div>
					<div className={styles.timer}>
						Время: {formatTime(testState.timeSpent)}
					</div>
				</div>
			</div>

			<div className={styles.progressBar}>
				<div
					className={styles.progressFill}
					style={{
						width: `${
							((testState.currentQuestion + 1) / totalQuestions) * 100
						}%`,
					}}
				></div>
			</div>

			{currentQuestionData.type === 'sequence' ? (
				<SequenceQuestionComp
					key={`sequence-${questionIndex}-${currentQuestionData.id}`}
					question={{
						...(currentQuestionData as SequenceQuestion),
						number: currentNumber,
					}}
					answer={currentAnswer as number[]}
					onAnswerChange={answer => handleAnswer(answer)}
				/>
			) : (
				<MatchingQuestionComp
					key={`matching-${questionIndex}-${currentQuestionData.id}`}
					question={{
						...(currentQuestionData as MatchingQuestion),
						number: currentNumber,
					}}
					answer={currentAnswer as [number, number] | [number, number, number]}
					onAnswerChange={answer => handleAnswer(answer)}
				/>
			)}

			<div className={styles.navigation}>
				<button
					onClick={prevQuestion}
					disabled={testState.currentQuestion === 0}
					className={styles.navButton}
				>
					← Назад
				</button>

				{renderQuestionGrid()}

				<button onClick={nextQuestion} className={styles.navButton}>
					{testState.currentQuestion === totalQuestions - 1
						? 'Завершить'
						: 'Далее →'}
				</button>
			</div>

			{testState.mode === 'mistakes' && (
				<div className={styles.mistakesInfo}>
					<strong>Режим работы над ошибками:</strong>
					<br />
					Вы повторяете вопросы, в которых допустили ошибки в основном тесте
				</div>
			)}
		</div>
	)
}

export default TestComponent
