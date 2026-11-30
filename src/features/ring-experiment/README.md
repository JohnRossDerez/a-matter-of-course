# Ring experiment

Chapter 1 compares how the same initial slowdown develops under two car-following settings.

- [Simulation configuration](simulation/config.ts) defines the road, vehicle settings, and run duration. [The model](simulation/model.ts) calculates vehicle motion and records samples in simulation time.
- [RingChapter](ui/RingChapter.tsx) composes the prediction, comparison, explanation, and transfer scenes. [Playback](ui/usePlayback.ts) advances the recorded clock. [Preparation](ui/usePreparation.ts) starts when the lesson commits an attempt.
- [The ring diagram](ui/RingFigure.tsx) maps each recorded position onto the circle. Label placement and the opening arrow use fixed coordinates in the SVG view box.
- [Transfer logic](lesson/transfer.ts) prepares two snapshots and their slow regions. The diagram and answer check use the same evidence.
