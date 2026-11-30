# Chapter features

Each experiment keeps its model, lesson logic, and UI in one folder. The synthesis contains the closing prose and links back to the experiments. [App.tsx](../App.tsx) handles navigation between scenes, focus on scene changes, and reader preferences.

- **Model or simulation.** Look in `model/` or `simulation/` for scenario configuration, domain types, and calculations. Change authored inputs in the feature configuration so the model and UI can use the same values.
- **Lesson.** Look in `lesson/` for experiment steps, answer checks, and the evidence a scene needs.
- **UI.** Look in `ui/` for the scene, controls, and figures. Chapter prose and captions live in a `content.tsx` file or a `content/` folder.

Run `npm test` from the application root. Model and lesson tests sit next to the code they exercise.

## Feature directories

- [Ring experiment](ring-experiment/README.md)
- [Spillback](spillback-experiment/README.md)
- [Route choice](route-choice/README.md)
- [The shortcut](shortcut/README.md)
- [Responsive demand](responsive-demand/README.md)
- [Passenger outcomes](passenger-outcomes/README.md)
- [Synthesis](synthesis/README.md)
