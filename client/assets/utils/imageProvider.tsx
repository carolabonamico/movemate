export function getImageFromTypology(typology: string): any {
    switch (typology) {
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