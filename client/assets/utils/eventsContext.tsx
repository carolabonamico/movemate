import React, { createContext, useContext, useEffect, useState } from "react";
import { CheckIn, Event, NewEvent, ReviewStatus } from "../../app/data";
import { API_ENDPOINTS } from "./apiConfig";
import { CheckInContext, getOrganizer, UserContext } from "./userContext";

type EventsContextType = {
    upcomingEvents: Event[];
    pastEvents: Event[];
    suggestedEvents: Event[];
    loadUpcomingEvents: () => void;
    loadPastEvents: () => void;
    planEvent: (newEvent: NewEvent) => Promise<number | undefined>;
    getEventDetails: (eventID: number) => Promise<Event | undefined>;
    editEvent: (editedEvent: Event) => void;
    toggleJoinEvent: (eventID: number) => void;
    getParticipantStatus: (eventID: number, userID: number) => Promise<boolean>;
    checkIn: (payload: CheckIn) => void;
    loadSuggestedEvents: (mood: string) => void;
    reviewEvent: (eventID: number, score: number) => void;
    checkIfReviewed: (eventID: number, userID: number) => Promise<ReviewStatus>;
    deleteEvent: (eventID: number) => void;
};

export const EventsContext = createContext<EventsContextType | undefined >(undefined);

export const EventsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { user, reloadUser } = useContext(UserContext)!;
    const { checkInCompleted, userMood, setCheckInStatus } = useContext(CheckInContext);

    const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([]);
    const [pastEvents, setPastEvents] = useState<Event[]>([]);
    const [suggestedEvents, setSuggestedEvents] = useState<Event[]>([]);

    useEffect(() => {
        if (checkInCompleted && userMood && user?.id) {
            loadSuggestedEvents(userMood);
        }
    }, [checkInCompleted, userMood, user?.id]);
        
    const loadUpcomingEvents = async () => {
        try {
            const res = await fetch(`${API_ENDPOINTS.events}`);
            if (res.ok) {
                const events = await res.json() as Event[];
                setUpcomingEvents(events);
            }
            else{
                const error = await res.json();
                console.error("Error loading upcoming events:", error);
            }
        }
        catch (error) {
            console.error("Error loading upcoming events:", error);
        }
    };

    const loadPastEvents = async () => {
        if (!user?.id) return;
        try {
            const res = await fetch(`${API_ENDPOINTS.events}?type=history&userId=${user.id}`);
            if (res.ok) {
                const events = await res.json();
                setPastEvents(events);
            }
            else{
                const error = await res.json();
                console.error("Error loading past events:", error);
            }
        }
        catch (error) {
            console.error("Error loading past events:", error);
        }
    };

    const planEvent = async (newEvent: NewEvent): Promise<number | undefined> => {
        try {
            const res = await fetch(`${API_ENDPOINTS.events}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newEvent),
            });
            if (res.ok) {
                const createdEvent = await res.json();
                const organizer = await getOrganizer(createdEvent.organizerId);
                if (organizer) {
                    const eventWithOrganizer: Event = {
                        ...createdEvent,
                        organizerName: organizer.name,
                        organizerSurname: organizer.surname,
                        organizerScore: organizer.organizerScore,
                    };
                    setUpcomingEvents(prev => [...prev, eventWithOrganizer]);
                }
                
                return createdEvent.id;
            }
            else{
                const error = await res.json();
                console.error("Error planning new event:", error);
                return undefined;
            }
        }
        catch (error) {
            console.error("Error planning new event:", error);
            return undefined;
        }
    };

    const getEventDetails = async (eventID: number) => {
        try {
            const res = await fetch(`${API_ENDPOINTS.events}/${eventID}`);
            if (res.ok) {
                const event = await res.json();
                return event;
            }
            else {
                const error = await res.json();
                console.error("Error fetching event details:", error);
            }
        }
        catch (error) {
            console.error("Error fetching event details:", error);
        }
    };

    const editEvent = async (editedEvent: Event) => {
        const id = Number(editedEvent.id);
        try {
            const res = await fetch(`${API_ENDPOINTS.events}/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(editedEvent),
            });
            if (res.ok) {
                const updatedEvent = await res.json();
                setUpcomingEvents(prev => prev.map(e => e.id === id ? updatedEvent : e));
            }
            else{
                const error = await res.json();
                console.error("Error editing event:", error);
            }
        }
        catch (error) {
            console.error("Error editing event:", error);
        }
    };

    const toggleJoinEvent = async (eventID: number) => {
        try {
            const res = await fetch(`${API_ENDPOINTS.events}/${eventID}/join`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: user?.id  }),
            });
            if (res.ok) {
                const result = await res.json();
                console.log(result.joined ? "Joined event" : "Left event", result);
                await loadUpcomingEvents();
            }
            else{
                const error = await res.json();
                console.error("Error toggling event participation:", error);
            }
        }
        catch (error) {
            console.error("Error toggling event participation:", error);
        }
    };

    const getParticipantStatus = async (eventID : number, userID: number): Promise<boolean> => {
        try {
            const res = await fetch(`${API_ENDPOINTS.events}/${eventID}/status?userId=${userID}`);
            if (res.ok) {
                const status = await res.json();
                return status.joined;
            }
            else{
                const error = await res.json();
                console.error("Error fetching participant status:", error);
                return false;
            }
        }
        catch (error) {
            console.error("Error fetching participant status:", error);
            return false;
        }
    }

    const checkIn = async (payload : CheckIn) => {
        if (!payload.userId) {
            throw new Error("User not logged in");
        }
        try {
            const res = await fetch(`${API_ENDPOINTS.checkin}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            if (res.ok) {
                const result = await res.json();
                const suggested: Event[] = Array.isArray(result.suggestedEvents) ? result.suggestedEvents : [];
                
                setCheckInStatus(true, payload.mood);
                reloadUser(); // Reload user to get updated streak
                setSuggestedEvents(suggested);
                return result;
            }
            else{
                const error = await res.json();
                throw new Error(error.error || "Error during check-in");
            } 
        }
        catch (error) {
            console.error("Error during check-in:", error);
            throw error;
        }
    }

    const loadSuggestedEvents = async (mood: string) => {
        try {
            const res = await fetch(`${API_ENDPOINTS.suggestedEvents(user?.id || 0, mood)}`);
            if (res.ok) {
                const result = await res.json();
                const suggested: Event[] = Array.isArray(result.suggestedEvents) ? result.suggestedEvents : [];
                setSuggestedEvents(suggested);
            }
            else{
                const error = await res.json();
                console.error("Error loading suggested events:", error);
            }
        }
        catch (error) {
            console.error("Error loading suggested events:", error);
        }
    }

    const reviewEvent = async (eventID: number, score: number) => {
        try {
            const event = await getEventDetails(eventID);
            if (!event) {
                console.error("Event not found for review");
                return;
            }

            const payload = {
                eventId: eventID,
                reviewerId: user?.id,
                organizerId: event.organizerId,
                rating: score,
            }

            const res = await fetch(`${API_ENDPOINTS.reviews}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (res.ok) {
                await loadPastEvents();
            }
            else{
                const error = await res.json();
                console.error("Error submitting review:", error);
            }
        }
        catch (error) {
            console.error("Error submitting review:", error);
        }
    };

    const checkIfReviewed = async (eventID: number, userID: number): Promise<ReviewStatus> => {
        try {
            const res = await fetch(`${API_ENDPOINTS.reviews}/event/${eventID}`);
            if (res.ok) {
                const reviews = await res.json();
                const userReview = reviews.find((review: any) => review.reviewerId === userID);
                if (userReview) {
                    return {
                        reviewed: true,
                        rating: userReview.rating,
                    };
                }
                else{
                    return {
                        reviewed: false,
                        rating: -1,
                    };
                }
            }
            else{
                const error = await res.json();
                console.error("Error checking if event is reviewed:", error);
                return {
                    reviewed: false,
                    rating: -1,
                };
            }
        }
        catch (error) {
            console.error("Error checking if event is reviewed:", error);
            return {
                reviewed: false,
                rating: -1,
            };
        }
    };

    const deleteEvent = async (eventID: number) => {
        try {
            const res = await fetch(`${API_ENDPOINTS.events}/${eventID}`, {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: user?.id  }),
            });
            if (res.ok) {
                console.log("Event deleted successfully");
                await loadUpcomingEvents();
            } else {
                const error = await res.json();
                console.error("Error deleting event:", error);
            }
        } catch (error) {
            console.error("Error deleting event:", error);
        }
    };

    const contextValue = {
        upcomingEvents,
        pastEvents,
        suggestedEvents,
        loadUpcomingEvents,
        loadPastEvents,
        planEvent,
        getEventDetails,
        editEvent,
        toggleJoinEvent,
        getParticipantStatus,
        checkIn,
        loadSuggestedEvents,
        reviewEvent,
        checkIfReviewed,
        deleteEvent,
    };

    return (
        <EventsContext.Provider value={contextValue}>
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

