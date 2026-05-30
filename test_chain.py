import sys, requests, json, time
sys.stdout.reconfigure(encoding='utf-8')
from pytrends.request import TrendReq
from datetime import datetime, timedelta

NAVER_CLIENT_ID     = "M52jRbrxCJXGZNIRHxmT"
NAVER_CLIENT_SECRET = "CcXjc099Su"
NAVER_HEADERS = {
    "X-Naver-Client-Id": NAVER_CLIENT_ID,
    "X-Naver-Client-Secret": NAVER_CLIENT_SECRET,
    "Content-Type": "application/json"
}

START_DATE = (datetime.today() - timedelta(days=30)).strftime("%Y-%m-%d")
END_DATE   = datetime.today().strftime("%Y-%m-%d")

print("1. 구글 트렌드 급상승 검색어 가져오기 (키워드: 장난감)")
pytrends = TrendReq(hl="ko", tz=540)
pytrends.build_payload(["장난감"], cat=0, timeframe="now 7-d", geo="KR")
related = pytrends.related_queries()
rising_df = related.get("장난감", {}).get("rising")

keywords = []
if rising_df is not None and not rising_df.empty:
    for _, row in rising_df.head(5).iterrows():
        name = str(row["query"])
        keywords.append(name)
        print(f"  발견: {name}")
else:
    print("  검색어 없음")

if keywords:
    print("\n2. 발견된 키워드를 네이버 데이터랩에 질의하기")
    body = {
        "startDate": START_DATE,
        "endDate":   END_DATE,
        "timeUnit":  "week",
        "keywordGroups": [{"groupName": kw, "keywords": [kw]} for kw in keywords]
    }
    r = requests.post(
        "https://openapi.naver.com/v1/datalab/search",
        headers=NAVER_HEADERS,
        data=json.dumps(body),
        timeout=10
    )
    if r.status_code == 200:
        data = r.json()
        for result in data.get("results", []):
            kw_name = result["title"]
            recent = result.get("data", [])[-2:]
            avg = sum(d["ratio"] for d in recent) / len(recent) if recent else 0
            print(f"  [네이버] {kw_name} -> 트렌드 지수: {avg:.1f}")
    else:
        print(f"  네이버 API 오류: {r.status_code}")
