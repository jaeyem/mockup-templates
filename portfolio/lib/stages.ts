/** The project timeline, shared by the dashboard, the admin and their client components. */
export const stages = ["discover", "design", "build", "launch", "live"] as const;

export type Stage = (typeof stages)[number];

export const stageLabels: Record<Stage, string> = {
  discover: "Discover",
  design: "Design",
  build: "Build",
  launch: "Launch",
  live: "Live",
};
