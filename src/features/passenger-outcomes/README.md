# Passenger outcomes

Chapter 6 compares counts of people and vehicles, then uses two bus schedules to explore waiting. [crossing.ts](model/crossing.ts) holds the crossing calculations. The [waiting model](model/model.ts) computes sample and average waits. [WaitingExperiment](ui/WaitingExperiment.tsx) presents sampled waits by timetable. The [shared timeline](ui/WaitingTimeline.tsx) plots one cycle per timetable on a common time scale, while the [lesson](lesson/lesson.ts) tracks progress toward synthesis.
