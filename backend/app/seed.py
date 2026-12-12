import json
from datetime import date, timedelta

from sqlalchemy import select

from .database import SessionLocal
from .models import Meeting, SeedRun
from .schemas import MeetingCreate
from .services.meetings import create_meeting

SEEDS = [
    (
        "Product design weekly",
        ["Sarah Chen", "Alex Morgan", "Jordan Lee"],
        "Design system",
        "Finalize the onboarding experience and make the workspace easier to navigate.",
    ),
    (
        "Engineering sprint planning",
        ["Alex Morgan", "Priya Shah", "Sam Wilson"],
        "Engineering",
        "Prioritize API reliability, speed up search, and ship the next dashboard release.",
    ),
    (
        "Customer discovery with Acme",
        ["Sarah Chen", "Emma Davis"],
        "Customer research",
        "Understand how distributed teams find decisions and follow up after meetings.",
    ),
    (
        "Q4 marketing strategy",
        ["Jordan Lee", "Emma Davis", "Priya Shah"],
        "Marketing",
        "Align on launch messaging, the customer story, and campaign ownership.",
    ),
    (
        "Website launch retrospective",
        ["Sam Wilson", "Sarah Chen", "Alex Morgan"],
        "Retrospective",
        "Review the launch outcomes and improve the release checklist.",
    ),
    (
        "Team Friday catch up",
        ["Priya Shah", "Jordan Lee"],
        "Team",
        "Share progress across teams and agree on priorities for next week.",
    ),
]


def seed():
    with SessionLocal() as db:
        if db.get(SeedRun, "initial-demo"):
            return
        if db.scalar(select(Meeting.id).limit(1)):
            db.add(SeedRun(name="initial-demo"))
            db.commit()
            return
        for index, (title, names, topic, overview) in enumerate(SEEDS):
            lines = [
                f"{names[0]}: Thanks for joining everyone. Today we are focusing on {topic.lower()}. {overview}",
                f"{names[1]}: The customer feedback is consistent. People want fewer steps and a clearer view of what happens next.",
                f"{names[0]}: Let’s start with the current experience. The first screen needs to make the most useful information easy to find.",
                f"{names[-1]}: We reviewed the recent sessions and found that search and navigation were the main points of friction.",
                f"{names[1]}: I suggest we keep the first release focused. We can improve the core workflow before adding more options.",
                f"{names[0]}: Agreed. Our success measure should be whether someone can find a decision and its owner without asking a teammate.",
                f"{names[-1]}: I will document the open questions and share the updated proposal with the team tomorrow.",
                f"{names[1]}: I will prepare a prototype for review on Thursday, including the empty state and error messages.",
                f"{names[0]}: We also need to consider accessibility. Clear labels, keyboard navigation, and readable contrast are part of the release.",
                f"{names[-1]}: The timeline looks achievable if we resolve the outstanding questions this week and keep the review focused.",
                f"{names[1]}: Let’s follow up with three customers after the review and use their feedback to guide the next iteration.",
                f"{names[0]}: Great. We have clear owners and next steps. Thank you everyone, we’ll review progress at our next meeting.",
            ]
            m = create_meeting(
                db,
                MeetingCreate(
                    title=title,
                    meeting_date=date.today() - timedelta(days=index),
                    participants=names,
                    transcript="\n".join(lines),
                ),
            )
            m.summary.overview = (
                overview
                + " The team reviewed feedback, agreed on a focused first release, and assigned owners for the next review."
            )
            m.summary.topics_json = json.dumps([topic, "Customer feedback", "Next steps"])
            m.summary.chapters_json = json.dumps(
                [
                    {"title": "Context and goals", "start_seconds": 0},
                    {
                        "title": "Feedback and priorities",
                        "start_seconds": m.segments[3].start_seconds,
                    },
                    {
                        "title": "Decisions and next steps",
                        "start_seconds": m.segments[6].start_seconds,
                    },
                ]
            )
            db.commit()

        db.add(SeedRun(name="initial-demo"))
        db.commit()
