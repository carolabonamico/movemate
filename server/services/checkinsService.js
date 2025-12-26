const checkinsDAO = require('@dao/checkinsDAO'); 
const eventsDAO = require('@dao/eventsDAO');
const usersDAO = require('@dao/usersDAO');
const dayjs = require('dayjs');

class CheckinsService {
  async createCheckin(checkinData) {
    const { userId, mood, date } = checkinData;

    const currentCheckinDate = date ? dayjs(date) : dayjs();
    const user = await usersDAO.getUserById(userId);
    
    let newStreak = 1;

    if (user && user.lastCheckin) {
        const lastDate = dayjs(user.lastCheckin);
        const diffInDays = currentCheckinDate.startOf('day').diff(lastDate.startOf('day'), 'day');

        if (diffInDays === 0) {
            newStreak = user.streak;
        } else if (diffInDays === 1) {
            newStreak = (user.streak || 0) + 1;
        } else {
            newStreak = 1;
        }
    }

    await usersDAO.updateUserStreak(userId, newStreak, currentCheckinDate.toISOString());

    try {
        await checkinsDAO.createCheckin({ 
            userId, 
            mood: mood, 
            date: currentCheckinDate.toISOString() 
        });
    } catch (e) {
        console.warn("Check-in save warning:", e.message);
    }

    const suggestedEvents = await this.generateSuggestedEvents(mood, date);
    
    return { 
      message: 'Check-in saved', 
      moodDetected: mood, 
      streak: newStreak,
      suggestedEvents 
    };
  }

  async generateSuggestedEvents(frontendMood, checkinDate) {
    const allEvents = await eventsDAO.getUpcomingEvents();
    
    const referenceDate = checkinDate ? new Date(checkinDate) : new Date();

    let targetTypes = [];

    switch (frontendMood?.toLowerCase()) {
        case 'happy': 
            targetTypes = ['Party', 'Sports', 'Games'];
            break;
        case 'sad':
            targetTypes = ['Food & Drinks', 'Nature', 'Leisure'];
            break;
        case 'stressed':
            targetTypes = ['Wellness', 'Nature', 'Culture'];
            break;
        case 'neutral':
        default:
            targetTypes = ['Food & Drinks', 'Leisure', 'Culture', 'Games'];
            break;
    }

    let suggestions = allEvents.filter(event => {
        const isCorrectType = targetTypes.includes(event.type);
        
        const eventDate = new Date(event.date);
        const isFuture = eventDate > referenceDate;

        return isCorrectType && isFuture;
    });

    if (suggestions.length === 0) {
        suggestions = allEvents.filter(e => new Date(e.date) > referenceDate);
    }

    suggestions = suggestions.sort(() => 0.5 - Math.random());
    return suggestions.slice(0, 5);
  }
}

module.exports = new CheckinsService();