# Route choice

Chapter 3 compares a single traveler switching routes with a group moving together. The [route model](model/model.ts) calculates travel times for a given split. [RouteChoiceChapter](ui/RouteChoiceChapter.tsx) presents the road and group experiment. [RouteTransfer](ui/RouteTransfer.tsx) presents the individual-switch exercise, and the group question. The [lesson](lesson/transfer.ts) derives the group move from the model and tracks submitted answers. Edit choice labels and feedback in [transfer-content.ts](lesson/transfer-content.ts).
