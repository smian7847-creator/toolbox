"""
Pydantic schemas for Ad Banner management and slot rendering.
"""

from __future__ import annotations

import uuid
from datetime import datetime
from typing import Literal, Optional
from pydantic import BaseModel, ConfigDict, Field, HttpUrl


# Every ad position on the platform. Numbers are stored with each ad, so never reuse one.
STANDARD_SLOTS = [
    {
        "slot_number": 1,
        "project": "docs",
        "name": "Left side",
        "placement": "Tool pages, left of the tool",
        "orientation": "vertical",
        "suggested_size": "300x900",
    },
    {
        "slot_number": 2,
        "project": "docs",
        "name": "Right side",
        "placement": "Tool pages, right of the tool",
        "orientation": "vertical",
        "suggested_size": "300x900",
    },
    {
        "slot_number": 3,
        "project": "docs",
        "name": "Top banner",
        "placement": "Tool pages, above the tool",
        "orientation": "horizontal",
        "suggested_size": "1200x180",
    },
    {
        "slot_number": 4,
        "project": "docs",
        "name": "Bottom banner",
        "placement": "Tool pages, below the tool",
        "orientation": "horizontal",
        "suggested_size": "1200x300",
    },
    {
        "slot_number": 5,
        "project": "docs",
        "name": "Home: below hero",
        "placement": "Docs home page, below the hero",
        "orientation": "horizontal",
        "suggested_size": "1200x180",
    },
    {
        "slot_number": 6,
        "project": "docs",
        "name": "Home: below tools",
        "placement": "Docs home page, below the tools grid",
        "orientation": "horizontal",
        "suggested_size": "1200x180",
    },
    {
        "slot_number": 7,
        "project": "docs",
        "name": "Home: above footer",
        "placement": "Docs home page, above the footer",
        "orientation": "horizontal",
        "suggested_size": "1200x180",
    },
    {
        "slot_number": 8,
        "project": "media",
        "name": "Home: below link box",
        "placement": "Media home page, below the link box",
        "orientation": "horizontal",
        "suggested_size": "1200x180",
    },
    {
        "slot_number": 9,
        "project": "media",
        "name": "Home: above footer",
        "placement": "Media home page, above the footer",
        "orientation": "horizontal",
        "suggested_size": "1200x180",
    },
    {
        "slot_number": 10,
        "project": "media",
        "name": "Music & albums",
        "placement": "Music and album pages, below the link box",
        "orientation": "horizontal",
        "suggested_size": "1200x180",
    },
    {
        "slot_number": 11,
        "project": "media",
        "name": "Choose quality",
        "placement": "Quality options page, below the formats",
        "orientation": "horizontal",
        "suggested_size": "1200x180",
    },
    {
        "slot_number": 12,
        "project": "media",
        "name": "While downloading",
        "placement": "Progress page, below the progress panel",
        "orientation": "horizontal",
        "suggested_size": "1200x180",
    },
    {
        "slot_number": 13,
        "project": "media",
        "name": "Download ready",
        "placement": "Download ready page, below the file",
        "orientation": "horizontal",
        "suggested_size": "1200x180",
    },
    {
        "slot_number": 14,
        "project": "qr",
        "name": "Home: below generator",
        "placement": "QR home page, below the generator",
        "orientation": "horizontal",
        "suggested_size": "1200x180",
    },
    {
        "slot_number": 15,
        "project": "qr",
        "name": "Home: middle",
        "placement": "QR home page, below the list of types",
        "orientation": "horizontal",
        "suggested_size": "1200x180",
    },
    {
        "slot_number": 16,
        "project": "qr",
        "name": "Create page",
        "placement": "Create page, below the generator",
        "orientation": "horizontal",
        "suggested_size": "1200x180",
    },
    {
        "slot_number": 17,
        "project": "qr",
        "name": "Guide sidebar",
        "placement": "QR type guides, beside the text",
        "orientation": "box",
        "suggested_size": "600x500",
    },
    {
        "slot_number": 18,
        "project": "qr",
        "name": "Guides and FAQ",
        "placement": "QR types list and FAQ, below the text",
        "orientation": "horizontal",
        "suggested_size": "1200x180",
    },
]


class AdBannerBase(BaseModel):
    slot_number: int = Field(..., ge=1, description="Ad position, see STANDARD_SLOTS")
    slot_name: str = Field(..., max_length=120)
    media_type: Literal["image", "video"] = "image"
    media_url: str = Field(..., max_length=500)
    target_url: str = Field(..., max_length=500, description="Click destination URL")
    headline: Optional[str] = Field(None, max_length=255)
    badge_text: Optional[str] = Field("Featured", max_length=50)
    is_active: bool = True


class AdBannerCreate(BaseModel):
    slot_number: int = Field(..., ge=1)
    slot_name: Optional[str] = None
    target_url: str
    headline: Optional[str] = None
    badge_text: Optional[str] = "Featured"
    is_active: bool = True


class AdBannerUpdate(BaseModel):
    target_url: Optional[str] = None
    headline: Optional[str] = None
    badge_text: Optional[str] = None
    is_active: Optional[bool] = None


class AdBannerRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    slot_number: int
    slot_name: str
    media_type: str
    media_url: str
    target_url: str
    headline: Optional[str] = None
    badge_text: Optional[str] = "Featured"
    is_active: bool
    click_count: int = 0
    impression_count: int = 0
    created_at: datetime
    updated_at: datetime


class AdSlotInfo(BaseModel):
    slot_number: int
    project: str
    name: str
    placement: str
    orientation: str
    suggested_size: str
    active_ad: Optional[AdBannerRead] = None
