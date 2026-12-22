from typing import Annotated, Literal

from fastapi import APIRouter, Depends, Request
from pydantic import UUID4, BaseModel, ConfigDict

from app.accounts import MaybeAuth
from app.checkout_bridge import bridge
from app.config import get_settings
from app.db import Conn
from app.gateway import get_gateway
from app.gateway.base import BotGateway, NetworkStatus, Plan
from app.security import client_host, limiter

router = APIRouter()
Gateway = Annotated[BotGateway, Depends(get_gateway)]


@router.get("/plans")
async def plans(gw: Gateway) -> list[Plan]:
    if get_settings().site_checkout_enabled:
        return await bridge.catalog()
    return await gw.list_plans()


@router.get("/network")
async def network(gw: Gateway) -> NetworkStatus:
    return await gw.network_status()


class Visit(BaseModel):
    model_config = ConfigDict(extra="forbid")
    visit: UUID4
    event: Literal["home", "plan", "login", "checkout", "cabinet"]
    source: Literal[
        "telegram",
        "google",
        "yandex",
        "vk",
        "referral",
        "bot",
        "campaign",
        "direct",
        "internal",
        "search",
        "external",
    ]


@router.post("/funnel", status_code=204)
async def funnel(body: Visit, request: Request, conn: Conn, auth: MaybeAuth):
    limiter.hit("funnel", client_host(request))
    await conn.execute(
        "insert into web.funnel(visit,event,source,account_id) values($1,$2,$3,$4)"
        " on conflict(day,visit,event) do nothing",
        body.visit,
        body.event,
        body.source,
        auth.account_id if auth else None,
    )
