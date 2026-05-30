import sys, requests, json
sys.stdout.reconfigure(encoding='utf-8')

CLIENT_ID     = "M52jRbrxCJXGZNIRHxmT"
CLIENT_SECRET = "CcXjc099Su"
HEADERS = {
    "X-Naver-Client-Id": CLIENT_ID,
    "X-Naver-Client-Secret": CLIENT_SECRET,
    "Content-Type": "application/json"
}

# 1. 쇼핑 검색 API 테스트
print("=== 쇼핑 검색 API ===")
r = requests.get(
    "https://openapi.naver.com/v1/search/shop.json",
    headers=HEADERS,
    params={"query": "장난감", "display": 5, "sort": "sim"},
    timeout=8
)
print(f"status: {r.status_code}")
if r.status_code == 200:
    for item in r.json().get("items", [])[:3]:
        print(f"  {item['title'][:40]} - {item['lprice']}원")

# 2. 데이터랩 쇼핑인사이트 API 테스트
print("\n=== 데이터랩 쇼핑인사이트 API ===")
body = {
    "startDate": "2024-05-01",
    "endDate": "2024-05-30",
    "timeUnit": "date",
    "category": [
        {"name": "완구", "param": ["50000167"]},
        {"name": "주방", "param": ["50000803"]}
    ]
}
r2 = requests.post(
    "https://openapi.naver.com/v1/datalab/shopping/categories",
    headers=HEADERS,
    data=json.dumps(body),
    timeout=8
)
print(f"status: {r2.status_code}")
if r2.status_code == 200:
    data = r2.json()
    print(json.dumps(data, ensure_ascii=False, indent=2)[:500])
else:
    print(r2.text[:300])

# 3. 데이터랩 검색어트렌드 API 테스트
print("\n=== 데이터랩 검색어트렌드 API ===")
body3 = {
    "startDate": "2024-05-01",
    "endDate": "2024-05-30",
    "timeUnit": "date",
    "keywordGroups": [
        {"groupName": "텀블러", "keywords": ["텀블러", "스탠리"]},
        {"groupName": "장난감", "keywords": ["장난감", "완구"]}
    ]
}
r3 = requests.post(
    "https://openapi.naver.com/v1/datalab/search",
    headers=HEADERS,
    data=json.dumps(body3),
    timeout=8
)
print(f"status: {r3.status_code}")
if r3.status_code == 200:
    data3 = r3.json()
    print(json.dumps(data3, ensure_ascii=False, indent=2)[:500])
else:
    print(r3.text[:300])
