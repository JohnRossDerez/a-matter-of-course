# A Matter of Course

An interactive essay about traffic, design, and unintended consequences. Its experiments ask how individual choices and road constraints shape a shared commute. You can compare a single driver's route choice with a coordinated move, see what happens when a shortcut opens, and explore why two equally frequent bus timetables can give passengers different waits. The models use illustrative inputs.

## Explore the source

- [Chapter guide](src/features/README.md) lists the six experiments and the synthesis. Each chapter README points to its model, lesson logic, and interface.
- [App.tsx](src/App.tsx) handles scene navigation, focus, and reader preferences.
- [Shared UI](src/ui) contains controls used across chapters.

The essay uses React, TypeScript, and native SVG. Guided mode moves through one scene at a time. Reading mode shows the whole essay with its interactive controls.

## Running the essay

This repository is a source snapshot. Running the essay locally requires the full Vite project, including its build configuration, dependencies, and public assets.
