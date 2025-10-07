export class Hangman {

    private status: GameResult = GameResult.Ongoing
    private revealedWord: string = ''
    private error: GameError | null = null

    static startGame(args: { secretWord: string; trials: number }) {
        return new Hangman(args.secretWord, args.trials)
    }

    constructor(private secretWord: string, private trials: number) {
        this.validateGameConfiguration()
        this.initializeRevealedWord()
    }

    private initializeRevealedWord(): void {
        this.revealedWord = '_'.repeat(this.secretWord.length)
    }

    private validateGameConfiguration(): void {
        if (this.trials <= 0) {
            this.error = GameError.TrialsMustBePositive
            return
        }

        if (this.secretWord.length === 0) {
            this.error = GameError.SecretWordMustHaveAtLeastOneLetter
        }
    }

    tryTo(guess: Guess): Hangman {
        const validationError = this.validateGuess(guess)
        if (validationError) {
            this.error = validationError
            return this
        }

        if (this.isOver()) {
            return this
        }

        this.consumeTrial()
        this.processGuess(guess)
        this.updateGameStatus()

        return this
    }

    isOver(): boolean {
        return this.hasGameEnded() || this.hasNoTrialsLeft() || this.isInvalidConfiguration()
    }

    private hasGameEnded(): boolean {
        return this.status !== GameResult.Ongoing
    }

    private hasNoTrialsLeft(): boolean {
        return this.trials <= 0
    }

    private isInvalidConfiguration(): boolean {
        return this.secretWord.length === 0
    }

    result(): GameResult {
        return this.status
    }

    availableTrials(): number {
        return Math.max(0, this.trials)
    }

    revealedSecret(): string {
        return this.revealedWord
    }

    isMisconfigured(): boolean {
        return this.error !== null
    }

    problem(): GameError | null {
        return this.error
    }

    private validateGuess(guess: Guess): GameError | null {
        const letter = guess.getLetter()

        if (this.isMultipleLetters(letter)) {
            return GameError.MultipleLettersNotAllowed
        }

        if (this.isInvalidCharacter(letter)) {
            return GameError.InvalidCharacter
        }

        return null
    }

    private isMultipleLetters(letter: string): boolean {
        return letter.length > 1
    }

    private isInvalidCharacter(letter: string): boolean {
        return !/^[a-z]$/.test(letter)
    }

    private consumeTrial(): void {
        this.trials--
    }

    private processGuess(guess: Guess): void {
        const letter = guess.getLetter()

        if (this.isWordGuessed(letter)) {
            this.revealCompleteWord()
            return
        }

        if (this.isLetterInSecret(letter)) {
            this.revealLetter(letter)
        }
    }

    private isWordGuessed(letter: string): boolean {
        return letter === this.secretWord
    }

    private isLetterInSecret(letter: string): boolean {
        return this.secretWord.includes(letter)
    }

    private revealCompleteWord(): void {
        this.revealedWord = this.secretWord
    }

    private revealLetter(letter: string): void {
        this.revealedWord = this.secretWord
            .split('')
            .map((secretLetter, index) => {
                if (secretLetter === letter) {
                    return letter
                }
                return this.revealedWord[index]
            })
            .join('')
    }

    private updateGameStatus(): void {
        if (this.isAllLettersRevealed()) {
            this.status = GameResult.PlayerWins
        } else if (this.hasNoTrialsLeft()) {
            this.status = GameResult.PlayerLoses
        }
    }

    private isAllLettersRevealed(): boolean {
        return this.revealedWord === this.secretWord
    }
}

export class Guess {
    static letter(letter: string) {
        return new Guess(letter)
    }

    constructor(private letter: string) {
    }

    getLetter() {
        return this.letter
    }
}

export enum GameResult {
    PlayerWins = "PlayerWins",
    PlayerLoses = "PlayerLoses",
    Ongoing = "Ongoing"
}

export enum GameError {
    TrialsMustBePositive = "TrialsMustBePositive",
    SecretWordMustHaveAtLeastOneLetter = "SecretWordMustHaveAtLeastOneLetter",
    MultipleLettersNotAllowed = "MultipleLettersNotAllowed",
    InvalidCharacter = "InvalidCharacter"
}