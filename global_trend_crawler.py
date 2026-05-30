# -*- coding: utf-8 -*-
"""
국내 이커머스 트렌드 스캐너 V4 - 구글 트렌드 자동 발굴 & 네이버 시장 검증 연동형
고정 키워드 리스트 없음. 매번 새롭게 발굴되는 데이터만 수집합니다.
"""
import sys, json, csv, re, time, random, urllib.parse, requests
from datetime import datetime, timedelta

# ── 네이버 API 키
NAVER_CLIENT_ID     = "M52jRbrxCJXGZNIRHxmT"
NAVER_CLIENT_SECRET = "CcXjc099Su"

OUTPUT_JSON = "trends.json"
OUTPUT_CSV  = "trends_report.csv"
SINGLE_HTML = "mvt_dashboard_single.html"

NAVER_HEADERS = {
    "X-Naver-Client-Id": NAVER_CLIENT_ID,
    "X-Naver-Client-Secret": NAVER_CLIENT_SECRET,
    "Content-Type": "application/json"
}

# 날짜 범위: 최근 30일
END_DATE   = datetime.today().strftime("%Y-%m-%d")
START_DATE = (datetime.today() - timedelta(days=30)).strftime("%Y-%m-%d")

# ── 번역 사전
CN_MAP = {
    "레고":"乐高积木","블록":"积木","자석":"磁性","피규어":"手办",
    "장난감":"玩具","완구":"玩具","인형":"玩偶","보드게임":"桌游",
    "RC":"遥控车","드론":"无人机","로봇":"机器人","물총":"水枪",
    "원목":"木制","나무":"木制","퍼즐":"拼图","또봇":"变形机器人",
    "티니핑":"动漫手办","포켓몬":"宝可梦","노즈워크":"嗅闻玩具",
    "강아지":"狗玩具","고양이":"猫玩具","반려동물":"宠物",
    "텀블러":"保温杯","에어프라이어":"空气炸锅","도마":"砧板",
    "식판":"餐盘","팬":"平底锅","그리들":"烤盘","무쇠":"铸铁",
    "실리콘":"硅胶","세라믹":"陶瓷","스테인리스":"不锈钢",
    "그릇":"碗碟","냄비":"锅","칼":"刀具","다이소":"多乐之日",
}

def get_cn(n): return " ".join(v for k,v in CN_MAP.items() if k in n) or "新奇特"
def link_1688(n): return f"https://s.1688.com/selloffer/offer_search.htm?keywords={urllib.parse.quote(get_cn(n))}&n=y&netType=1%2C2%2C16"
def link_naver(n): return f"https://search.shopping.naver.com/search/all?query={urllib.parse.quote(n)}&sort=rel"

def eval_kc(name):
    is_kitchen = any(x in name for x in ["도마","식판","그릇","컵","볼","텀블러","팬","그리들","무쇠","실리콘","세라믹","스테인리스","에어프라이어","냄비","칼"])
    is_pet     = any(x in name for x in ["강아지","고양이","반려동물","노즈워크","낚시대"])
    is_kidult  = any(x in name for x in ["피규어","보드게임","레고","포켓몬","드론"])
    is_wood    = any(x in name for x in ["원목","나무"])
    is_elec    = any(x in name for x in ["전동","RC","드론","에어프라이어","로봇","수압"])
    if is_kitchen:
        if is_wood:          return "식약처 정밀검사 (목재 식기)", 350000
        if "실리콘" in name: return "식약처 정밀검사 (실리콘)", 300000
        if "스테인리스" in name or "무쇠" in name: return "식약처 정밀검사 (금속)", 280000
        return "식약처 정밀검사 (일반 식기)", 250000
    if is_pet:    return "KC 면제 (반려동물용)", 0
    if is_kidult: return "KC 면제 (성인/키덜트)", 0
    if is_wood:   return "KC 안전확인 (원목 완구)", 1800000
    if is_elec:   return "KC 안전확인 + 전파인증", 3500000
    return "KC 안전확인 (일반 완구)", 1000000

def calc(price_cny, retail_krw, kc_cost, moq, name):
    if retail_krw <= 0:
        return 0, 0, 0, 0
    duty     = 0.0 if any(x in name for x in ["원목","나무"]) else 0.08
    import_c = price_cny * 195 * (1 + duty) + 500
    kc_unit  = kc_cost / moq
    is_pet   = any(x in name for x in ["강아지","고양이","반려동물","노즈워크"])
    fee      = retail_krw * (0.06 if is_pet else 0.12)
    delivery = 0 if is_pet else 3000
    net      = retail_krw - fee - delivery - import_c - kc_unit
    margin   = round(net / retail_krw * 100, 1) if retail_krw > 0 else 0
    bep      = int(retail_krw / net * 100) if net > 0 else 99999
    return int(import_c), int(net), margin, bep

def make_item(rank, name, cat, trend_score, search_ratio):
    # 확실하지 않은 예상 판매가는 입력하지 않고 0원으로 설정 (대시보드에서 직접 입력하도록 유도)
    retail_krw = 0 
    
    moq = 100 if any(x in name for x in ["원목","나무","무쇠"]) else 50
    kc_label, kc_cost = eval_kc(name)
    
    # 사입가도 추정이 불가하므로 기본값만 세팅 (마진 계산기능 사용을 위해)
    price_cny = 10.0
    import_c, net, margin, bep = calc(price_cny, retail_krw, kc_cost, moq, name)
    score = 95 if trend_score > 80 else (80 if trend_score > 40 else 60)
    
    return {
        "rank": rank, "name": name, "source": "Google+Naver 듀얼검증", "cat": cat,
        "retail_krw": retail_krw, "price_cny": price_cny,
        "import_cost": import_c, "net_profit": net,
        "margin_rate": margin, "bep_roas": bep,
        "kc_label": kc_label, "kc_cost": kc_cost,
        "cn_keyword": get_cn(name), "score": score,
        "trend_score": trend_score,
        "search_ratio": search_ratio, # 네이버 실제 조회 점수
        "link_1688": link_1688(name), "link_naver": link_naver(name),
    }

# ══════════════════════════════════════════════
# 1단계: Google Trends 급상승 키워드 무작위 발굴
# ══════════════════════════════════════════════
def discover_keywords():
    print("\n[단계 1] 구글 트렌드 급상승 키워드 실시간 발굴 중...")
    discovered = []
    try:
        from pytrends.request import TrendReq
        pytrends = TrendReq(hl="ko", tz=540)
        # 사장님 요청: 기존 장난감/주방용품 유지 + 신규 6대 황금 카테고리 추가
        seeds = [
            # 기존 유지
            ("toy", "장난감"), ("toy", "피규어"), ("toy", "보드게임"),
            ("kitchen", "주방용품"), ("kitchen", "조리도구"), 
            ("pet", "반려동물 용품"), ("pet", "강아지 장난감"),
            # 신규 꿀통 카테고리 추가
            ("camping", "캠핑용품"), ("camping", "차박용품"),
            ("car", "세차용품"), ("car", "자동차용품"),
            ("interior", "인테리어소품"), ("desk", "데스크테리어"),
            ("fitness", "홈트레이닝"), ("storage", "수납용품")
        ]
        
        seen = set()
        for cat, seed in seeds:
            try:
                pytrends.build_payload([seed], cat=0, timeframe="now 7-d", geo="KR")
                rising_df = pytrends.related_queries().get(seed, {}).get("rising")
                if rising_df is not None and not rising_df.empty:
                    for _, row in rising_df.iterrows():
                        name = str(row["query"]).strip()
                        # 너무 짧거나 의미없는 단어, 중복 제거
                        if name not in seen and len(name) > 2 and name != seed:
                            seen.add(name)
                            discovered.append({"name": name, "cat": cat, "google_score": int(row["value"])})
                            print(f"  발굴: {name} (구글 점수: {int(row['value'])})")
                time.sleep(2)
            except Exception as e:
                print(f"  {seed} 탐색 실패: {e}")
                time.sleep(2)
    except Exception as e:
        print(f"  구글 트렌드 접속 오류: {e}")
        
    print(f"  -> 총 {len(discovered)}개의 신규 키워드를 찾아냈습니다.")
    return discovered

# ══════════════════════════════════════════════
# 2단계: 네이버 데이터랩 교차 검증
# ══════════════════════════════════════════════
def validate_with_naver(discovered_items):
    if not discovered_items:
        return []
        
    print("\n[단계 2] 발굴된 키워드를 네이버 데이터랩으로 시장성 검증 중...")
    results = []
    seen = set()
    rank = 1

    # 한 번에 최대 5개 키워드 비교
    CHUNK = 5
    valid_scores = {}
    
    for i in range(0, len(discovered_items), CHUNK):
        chunk = discovered_items[i:i+CHUNK]
        body = {
            "startDate": START_DATE,
            "endDate":   END_DATE,
            "timeUnit":  "week",
            "keywordGroups": [{"groupName": item["name"], "keywords": [item["name"]]} for item in chunk]
        }
        try:
            r = requests.post(
                "https://openapi.naver.com/v1/datalab/search",
                headers=NAVER_HEADERS,
                data=json.dumps(body),
                timeout=10
            )
            if r.status_code == 200:
                data = r.json()
                for j, result in enumerate(data.get("results", [])):
                    kw_name = result["title"]
                    recent = result.get("data", [])[-2:]
                    avg = sum(d["ratio"] for d in recent) / len(recent) if recent else 0
                    
                    # 네이버에서 트렌드 점수가 1점 이상인 것만 유효한 것으로 판단
                    if avg >= 1.0:
                        original_item = chunk[j]
                        valid_scores[kw_name] = (avg, original_item["cat"], original_item["google_score"])
            else:
                print(f"  네이버 검증 오류: {r.status_code}")
            time.sleep(0.5)
        except Exception as e:
            print(f"  오류: {e}")

    # 네이버 점수 높은 순 정렬
    sorted_kws = sorted(valid_scores.items(), key=lambda x: x[1][0], reverse=True)
    
    for kw_name, (naver_score, cat, google_score) in sorted_kws:
        if kw_name not in seen:
            seen.add(kw_name)
            # 확실하지 않은 데이터 배제를 위해 trend_score를 네이버 점수 100%로 지정
            item = make_item(rank, kw_name, cat, google_score, naver_score)
            results.append(item)
            print(f"  #{rank} [{cat}] {kw_name} (네이버 지수: {naver_score:.1f}, 구글 지수: {google_score})")
            rank += 1

    print(f"  -> 검증 완료: 실제 국내 수요가 있는 키워드 {len(results)}개 최종 선정")
    return results

# ══════════════════════════════════════════════
# 메인
# ══════════════════════════════════════════════
def main():
    print("=" * 70)
    print("국내 이커머스 트렌드 스캐너 V4 - 자동 발굴 & 교차 검증 시스템")
    print(f"수집 기간: {START_DATE} ~ {END_DATE}")
    print("=" * 70)

    # 1. 고정 키워드 없이 구글 트렌드에서 무작위 급상승 키워드 발굴
    raw_keywords = discover_keywords()
    
    # 2. 발굴된 키워드들을 네이버에서 검증하여 유효한 키워드만 필터링
    final_items = validate_with_naver(raw_keywords)

    if not final_items:
        print("\n수집된 데이터가 없거나 유효한 트렌드가 없습니다.")
        return

    print(f"\n{'='*70}")
    print(f"처리 완료: 총 {len(final_items)}개 진짜 트렌드 상품 확보")
    print(f"{'='*70}")

    # CSV 저장
    rows = [["순위","출처","상품명","카테고리","네이버지수","구글지수","국내 판매가(미정)","1688 사입가(추정 CNY)",
             "수입 원가(KRW)","KC/식약처","순이익(KRW)","마진율(%)","BEP ROAS",
             "1688 소싱 링크","네이버 쇼핑 링크"]]
    for i, item in enumerate(final_items, 1):
        rows.append([
            i, item["source"], item["name"], item["cat"], 
            f"{item['search_ratio']:.1f}", item["trend_score"],
            "미정 (대시보드에서 입력)", f"{item['price_cny']} 위안",
            f"{item['import_cost']:,}원", item["kc_label"],
            "미정", "미정", "미정",
            item["link_1688"], item["link_naver"],
        ])
    with open(OUTPUT_CSV, "w", encoding="utf-8-sig", newline="") as f:
        csv.writer(f).writerows(rows)

    with open(OUTPUT_JSON, "w", encoding="utf-8") as f:
        json.dump(final_items, f, ensure_ascii=False, indent=2)

    # HTML 대시보드 빌드
    try:
        with open("index.html","r",encoding="utf-8") as f: html = f.read()
        with open("style.css", "r",encoding="utf-8") as f: css  = f.read()
        with open("app.js",    "r",encoding="utf-8") as f: js   = f.read()
        js_data = f"var trendsData = {json.dumps(final_items, ensure_ascii=False, indent=2)};"
        js   = re.sub(r"var trendsData\s*=\s*\[\s*\]\s*;", js_data, js)
        html = html.replace('<link rel="stylesheet" href="style.css">', f"<style>\n{css}\n</style>")
        html = html.replace('<script src="app.js"></script>', f"<script>\n{js}\n</script>")
        with open(SINGLE_HTML,"w",encoding="utf-8") as f: f.write(html)
        print(f"대시보드 빌드 완료: {SINGLE_HTML}")
    except FileNotFoundError as e:
        print(f"대시보드 빌드 생략: {e}")

    print(f"\n완료!")
    print(f"  -> {OUTPUT_CSV}  (엑셀로 열어보세요)")
    print(f"  -> {SINGLE_HTML}  (브라우저로 열어보세요)")

if __name__ == "__main__":
    main()
