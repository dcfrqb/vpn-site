from uuid import uuid4

from tests.conftest import register, run_sql


def test_visit_is_deduplicated_and_identity_is_server_side(client):
    body = {"visit": str(uuid4()), "source": "telegram", "event": "home"}
    for _ in range(2):
        assert client.post("/api/funnel", json=body).status_code == 204
    assert len(run_sql("select * from web.funnel where account_id is null")) == 1
    assert client.post("/api/funnel", json={**body, "account_id": str(uuid4())}).status_code >= 400
    assert client.post("/api/funnel", json={**body, "source": "bad/url"}).status_code >= 400
    register(client)
    assert client.post("/api/funnel", json={**body, "event": "checkout"}).status_code == 204
    assert len(run_sql("select * from web.funnel where account_id is not null")) == 1
