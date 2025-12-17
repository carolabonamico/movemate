import React, { createContext, useContext, useState } from "react";
import { Event, myPastEvents, mySuggestedEvents, myUpcomingEvents } from "../../app/data";

type EventsContextType = {
    upcomingEvents: Event[];
    pastEvents: Event[];
    suggestedEvents: Event[];
    joinEvent: (eventID: number) => void;
    quitEvent: (eventID: number) => void;
    createEvent: (newEvent: Event) => void;
    reviewEvent: (eventID: number, score: number) => void;
    refreshEvents: () => void;
};

export const EventsContext = createContext<EventsContextType | undefined >(undefined);

export const EventsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [upcomingEvents, setUpcomingEvents] = useState<Event[]>(myUpcomingEvents);
    const [pastEvents, setPastEvents] = useState<Event[]>(myPastEvents);
    const [suggestedEvents, setSuggestedEvents] = useState<Event[]>(mySuggestedEvents);

    const joinEvent = (eventID: number) => {
        const eventIndex = suggestedEvents.findIndex(e => e.id === eventID);
        if (eventIndex !== -1) {
            const event = {...suggestedEvents[eventIndex], joined: true, num_participants: suggestedEvents[eventIndex].num_participants + 1};
            setSuggestedEvents(prev => prev.filter(e => e.id !== eventID));
            setUpcomingEvents(prev => [...prev, event]);
        }
    };

    const quitEvent = (eventID: number) => {
        const eventIndex = upcomingEvents.findIndex(e => e.id === eventID);
        if (eventIndex !== -1) {
            const event = {...upcomingEvents[eventIndex], joined: false, num_participants: upcomingEvents[eventIndex].num_participants - 1};
            setUpcomingEvents(prev => prev.filter(e => e.id !== eventID));
            setSuggestedEvents(prev => [...prev, event]);
        }
    };

    const reviewEvent = (eventID: number, score: number) => {
        const eventIndex = pastEvents.findIndex(e => e.id === eventID);
        if (eventIndex !== -1) {
            pastEvents[eventIndex].reviewed = true;
            pastEvents[eventIndex].reviewScore = score;
            setPastEvents([...pastEvents]);
        }
    };

    const createEvent = (newEvent: Event) => {
        setUpcomingEvents(prev => [...prev, newEvent]);
    };

    const refreshEvents = () => {
        setUpcomingEvents([...myUpcomingEvents]);
        setPastEvents([...myPastEvents]);
        setSuggestedEvents([...mySuggestedEvents]);
    };

    return (
        <EventsContext.Provider value={{ upcomingEvents, pastEvents, suggestedEvents, joinEvent, quitEvent, reviewEvent, createEvent, refreshEvents }}>
            {children}
        </EventsContext.Provider>
    );
};

export const useEvents = () => {
    const context = useContext(EventsContext);
    if (!context) {
        throw new Error("useEvents must be used within an EventsProvider");
    }
    return context;
};

