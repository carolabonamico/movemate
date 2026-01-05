export function getImageFromType(type: string): any {
    switch (type) {
        case "Nature":
            return require('../../assets/images/feather.png');
        case "Sports":
            return require('../../assets/images/basketball.png');
        case "Culture":
            return require('../../assets/images/closed-book.png');
        case "Party":
            return require('../../assets/images/musical-note.png');
        case "Leisure":
            return require('../../assets/images/film-projector.png');
        case "Food & Drinks":
            return require('../../assets/images/hot-beverage.png');
        case "Wellness":
            return require('../../assets/images/heart-suit.png');
        case "Games":
            return require('../../assets/images/video-game.png');
    }
}

export function getMoodEmoji(mood: string): any {
    switch (mood.toLowerCase()) {
        case "happy":
            return require('../../assets/images/happy.png');
        case "sad":
            return require('../../assets/images/sad.png');
        case "stressed":
            return require('../../assets/images/stressed.png');
        case "neutral":
            return require('../../assets/images/neutral.png');
    }
}