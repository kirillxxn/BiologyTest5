export type Option = {
	label: string
	value: number
}

export type MatchingQuestion = {
	type: 'matching'
	id: string
	number: number
	text: string
	imageUrl?: string
	leftColumn: {
		title: string
		items: Option[]
	}
	rightColumn: {
		title: string
		items: Option[]
	}
	correctAnswer: [number, number, number] | [number, number]
}

export type SequenceQuestion = {
	type: 'sequence'
	id: string
	number: number
	text: string
	items: Option[]
	correctAnswer: number[]
}

export type Question = MatchingQuestion | SequenceQuestion

export type UserAnswer = {
	answer: [number, number, number] | [number, number] | number[]
	isCorrect: boolean
}

export type TestState = {
	currentQuestion: number
	answers: { [key: number]: UserAnswer }
	showResults: boolean
	timeSpent: number
	mode: 'test' | 'mistakes'
	mistakeQuestions: number[]
}

export type TestResults = {
	correct: number
	total: number
	percentage: number
	mistakes: number[]
}
