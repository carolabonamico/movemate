import React, { createContext, useContext, useState } from "react";
import { UserContext } from "../../app/_layout";
import { Event, myPastEvents, mySuggestedEvents, myUpcomingEvents } from "../../app/data";

type EventsContextType = {
    upcomingEvents: Event[];
    pastEvents: Event[];
    suggestedEvents: Event[];
    findEvent: (eventID: number) => Event | undefined;
    checkIfEventAlreadyExists: (event: Event) => boolean;
    joinEvent: (eventID: number) => void;
    quitEvent: (eventID: number) => void;
    editEvent: (editedEvent: Event) => void;
    planEvent: (newEvent: Event) => void;
    reviewEvent: (eventID: number, score: number) => void;
    refreshEvents: () => void;
};

export const EventsContext = createContext<EventsContextType | undefined >(undefined);

export const EventsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const user = useContext(UserContext);

    const [upcomingEvents, setUpcomingEvents] = useState<Event[]>(myUpcomingEvents);
    const [pastEvents, setPastEvents] = useState<Event[]>(myPastEvents);
    const [suggestedEvents, setSuggestedEvents] = useState<Event[]>(mySuggestedEvents);

    const findEvent = (eventID: number): Event | undefined => {
        return [...upcomingEvents, ...pastEvents, ...suggestedEvents].find(e => e.id === eventID);
    }

    const checkIfEventAlreadyExists = (event : Event): boolean => {
        const eventID = Number(event.id);

        const found = (e : Event ) =>
            e.title === event.title &&
            e.date === event.date &&
            e.time === event.time &&
            e.locationName === event.locationName &&
            e.eventCreator === event.eventCreator;

        return [...upcomingEvents, ...pastEvents, ...suggestedEvents].some(e => Number(e.id) === eventID && found(e) );
    }

    const joinEvent = (eventID: number) => {
        const eventIndex = suggestedEvents.findIndex(e => e.id === eventID);
        if (eventIndex !== -1) {
            const event = {...suggestedEvents[eventIndex], joined: true, numParticipants: suggestedEvents[eventIndex].numParticipants + 1};
            setSuggestedEvents(prev => prev.filter(e => e.id !== eventID));
            setUpcomingEvents(prev => [...prev, event]);
        }
    };

    const quitEvent = (eventID: number) => {
        const eventIndex = upcomingEvents.findIndex(e => e.id === eventID);
        if (eventIndex !== -1) {
            const event = {...upcomingEvents[eventIndex], joined: false, numParticipants: upcomingEvents[eventIndex].numParticipants - 1};
            setUpcomingEvents(prev => prev.filter(e => e.id !== eventID));
            
            if (event.eventCreator !== user) {
                setSuggestedEvents(prev => [...prev, event]);
            }
        }
    };

    const editEvent = (editedEvent: Event) => {
        const id = Number(editedEvent.id);

        setUpcomingEvents(prev => {
            let found = false;
            const updated = prev.map(e => {
                if (Number(e.id) === id) {
                    found = true;
                    return { ...e, ...editedEvent };
                }
                return e;
            });
            return updated;
        });
    };

    const planEvent = (newEvent: Event) => {
        setUpcomingEvents(prev => [...prev, newEvent]);
    };

    const reviewEvent = (eventID: number, score: number) => {
        const eventIndex = pastEvents.findIndex(e => e.id === eventID);
        if (eventIndex !== -1) {
            pastEvents[eventIndex].reviewed = true;
            pastEvents[eventIndex].reviewScore = score;
            setPastEvents([...pastEvents]);
        }
    };

    const refreshEvents = () => {
        setUpcomingEvents([...myUpcomingEvents]);
        setPastEvents([...myPastEvents]);
        setSuggestedEvents([...mySuggestedEvents]);
    };

    return (
        <EventsContext.Provider value={{ upcomingEvents, pastEvents, suggestedEvents, findEvent, checkIfEventAlreadyExists, joinEvent, quitEvent, editEvent, reviewEvent, planEvent, refreshEvents }}>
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

