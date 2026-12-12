from datetime import date

from pydantic import BaseModel, ConfigDict, Field, field_validator


class MeetingMetadata(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    title: str = Field(min_length=1, max_length=200)
    meeting_date: date
    participants: list[str] = Field(min_length=1, max_length=30)

    @field_validator("participants")
    @classmethod
    def clean_names(cls, names):
        result = list(dict.fromkeys(n.strip() for n in names if n.strip()))
        if not result or any(len(n) > 100 for n in result):
            raise ValueError("Provide participant names of 1 to 100 characters")
        return result


class MeetingCreate(MeetingMetadata):
    transcript: str = Field(min_length=1, max_length=200000)


class TaskInput(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    text: str = Field(min_length=1, max_length=1000)
    assignee: str = Field(default="", max_length=100)
    is_complete: bool = False
