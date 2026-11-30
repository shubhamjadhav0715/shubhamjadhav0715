"""Collect public GitHub dashboard data and atomically replace the snapshot."""
import concurrent.futures
from collections import Counter
from datetime import date, timedelta, datetime, timezone
from html.parser import HTMLParser
import json
import os
from pathlib import Path
import re
from urllib.parse import urlencode
from urllib.request import Request, urlopen

USER = "shubhamjadhav0715"
API = "https://api.github.com"


def fetch(url):
    headers = {"User-Agent": "SJ-Universe-Dashboard"}
    if url.startswith(API + "/"):
        headers["Accept"] = "application/vnd.github+json"
        if token := os.getenv("GH_TOKEN"):
            headers["Authorization"] = f"Bearer {token}"
    with urlopen(Request(url, headers=headers), timeout=25) as response:
        return response.read().decode()


def api(path):
    return json.loads(fetch(API + path))


class Calendar(HTMLParser):
    """Match each GitHub calendar cell to its GitHub-provided tooltip."""
    def __init__(self):
        super().__init__()
        self.cells = {}
        self.counts = {}
        self.tooltip = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "td" and "ContributionCalendar-day" in attrs.get("class", ""):
            self.cells[attrs["id"]] = (attrs["data-date"], int(attrs["data-level"]))
        if tag == "tool-tip" and attrs.get("for") in self.cells:
            self.tooltip = attrs["for"]

    def handle_endtag(self, tag):
        if tag == "tool-tip":
            self.tooltip = None

    def handle_data(self, data):
        if self.tooltip and (match := re.search(r'^(No|[\d,]+) contributions?\b', data.strip())):
            value = match[1]
            self.counts[self.tooltip] = 0 if value == "No" else int(value.replace(",", ""))


def contribution_days():
    parser = Calendar()
    parser.feed(fetch(f"https://github.com/users/{USER}/contributions"))
    result = sorted([day, parser.counts[key], level]
                    for key, (day, level) in parser.cells.items())
    if not 360 <= len(result) <= 372:
        raise ValueError(f"Unexpected GitHub calendar length: {len(result)}")
    first = date.fromisoformat(result[0][0])
    if any(date.fromisoformat(d[0]) != first + timedelta(days=i) for i, d in enumerate(result)):
        raise ValueError("GitHub calendar returned missing or duplicate dates")
    return result


def repositories():
    result = []
    for page in range(1, 101):
        batch = api(f"/users/{USER}/repos?type=owner&per_page=100&page={page}")
        result.extend(repo for repo in batch if not repo["private"])
        if len(batch) < 100:
            return result
    raise ValueError("Could not retrieve the full public repository list")


def language_bytes(repositories, executor):
    paths = [f'/repos/{repo["full_name"]}/languages'
             for repo in repositories if not repo["fork"]]
    totals = Counter()
    for languages in executor.map(api, paths):
        totals.update(languages)
    return dict(totals.most_common())


def commits():
    query = urlencode({"q": f"author:{USER} is:public", "per_page": 1})
    response = api(f"/search/commits?{query}")
    if response["incomplete_results"]:
        raise ValueError("GitHub commit search returned incomplete results")
    return response["total_count"]


def main():
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as executor:
        calendar = executor.submit(contribution_days)
        commit_count = executor.submit(commits)
        repos = repositories()
        snapshot = {
            "updated": datetime.now(timezone.utc).isoformat(timespec="seconds"),
            "repos": len(repos),
            "stars": sum(repo["stargazers_count"] for repo in repos),
            "commits": commit_count.result(),
            "languages": language_bytes(repos, executor),
            "days": calendar.result(),
        }
    path = Path(__file__).resolve().parents[1] / "docs" / "github-data.json"
    temp = path.with_suffix(".tmp")
    temp.write_text(json.dumps(snapshot, separators=(",", ":")) + "\n")
    temp.replace(path)


if __name__ == "__main__":
    main()
