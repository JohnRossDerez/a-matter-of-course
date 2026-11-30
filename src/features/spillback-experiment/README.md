# Spillback experiment

Chapter 2 uses a road with a signal and a downstream exit. Closing the exit lets a queue build back toward the signal. The experiment compares the flow through the green light with the flow leaving the road.

- [Simulation configuration](simulation/config.ts) defines the cells and time step. [The model](simulation/model.ts) calculates how much traffic moves between cells and how much waits outside.
- [Experiment steps](lesson/experiment.ts) advance the road and save the checkpoint used for replay. Both junction exercises use the same [sampling function](lesson/junction-sample.ts).
- [SpillbackScene](ui/SpillbackScene.tsx) renders the road, readings, and controls. [Chapter copy](ui/content.tsx) contains the instructions and the handoff to route choice.
