export type Task = {
  id: number;
  text: string;
  assignee: string;
  is_complete: boolean;
};
export type Segment = {
  id: number;
  start_seconds: number;
  end_seconds: number;
  speaker: string;
  text: string;
};
export type Meeting = {
  id: number;
  title: string;
  meeting_date: string;
  duration_seconds: number;
  participants: string[];
};
export type MeetingDetail = Meeting & {
  segments: Segment[];
  summary: {
    source: "local" | "ai";
    overview: string;
    topics: string[];
    chapters: { title: string; start_seconds: number }[];
  };
  action_items: Task[];
};
export function timestamp(seconds: number) {
  return (
    Math.floor(seconds / 60)
      .toString()
      .padStart(2, "0") +
    ":" +
    Math.floor(seconds % 60)
      .toString()
      .padStart(2, "0")
  );
}
