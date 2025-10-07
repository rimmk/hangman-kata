export class Hangman {

    private status: GameResult = GameResult.Ongoing
    private revealedWord: string = ''
    private error: GameError | null = null

    static startGame(args: { secretWord: string; trials: number }) {
        return new Hangman(args.secretWord, args.trials)
    }

    constructor(private secretWord: string, private trials: number) {
        this.error = this.trials <= 0 ? GameError.TrialsMustBePositive : this.secretWord.length === 0 ? GameError.SecretWordMustHaveAtLeastOneLetter : null
        this.revealedWord = this.secretWord.split('').map( _ => '_').join('')
    }

    tryTo(guess: Guess) {
        if(guess.getLetter().length > 1) {
            this.error = GameError.MultipleLettersNotAllowed
            return this
        }

        if(guess.getLetter().match(/[^a-z]/)) {
            this.error = GameError.InvalidCharacter
            return this
        }

        this.trials--;
        if(guess.getLetter() === this.secretWord) {
            this.status = GameResult.PlayerWins
        }
        else if(this.trials === 0) {
            this.status = GameResult.PlayerLoses
        }

        if(this.secretWord.includes(guess.getLetter())) {
            this.revealedWord = this.secretWord.split('').map(letter => {
                if(letter === guess.getLetter()) {
                    return letter
                }
                return '_'
            }).join('')
        }

        return this
    }

    isOver() {
        if(this.status !== GameResult.Ongoing && this.trials !== 0) {
            return true
        }
        return this.trials <= 0 || this.secretWord.length === 0
    }

    result() {
        return this.status
    }

    availableTrials() {
        return this.trials <= 0 ? 0 : this.trials
    }

    revealedSecret() {
        return this.revealedWord
    }

    isMisconfigured() {
        return this.error !== null
    }

    problem() {
        return this.error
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