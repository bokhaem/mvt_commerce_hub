import sys, requests, re
sys.stdout.reconfigure(encoding='utf-8')
from bs4 import BeautifulSoup

headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124.0.0.0 Safari/537.36'}

# 11번가 카테고리별 베스트 직접 URL 테스트
# 완구 카테고리 코드: 10009273, 주방 카테고리: 10009211
urls = [
    ("완구/취미_베스트", "https://www.11st.co.kr/browsing/BestSeller.tmall?method=getBestSellerMain&dispCtgrNo=10009273"),
    ("주방용품_베스트", "https://www.11st.co.kr/browsing/BestSeller.tmall?method=getBestSellerMain&dispCtgrNo=10009211"),
    ("완구_search", "https://search.11st.co.kr/SearchPrdAction.tmall?method=searchPrdList&searchQuery=%EC%9E%A5%EB%82%9C%EA%B0%90&sortCd=3&filterDisplayYn=N"),
]

for label, url in urls:
    try:
        r = requests.get(url, headers=headers, timeout=10)
        soup = BeautifulSoup(r.text, 'html.parser')
        product_links = [a for a in soup.find_all('a') if 'SellerProductDetail' in str(a.get('href', ''))]
        print(f"\n[{label}] status={r.status_code}, 상품링크={len(product_links)}개")
        for a in product_links[:5]:
            print(f"  -> {a.get_text(strip=True)[:60]}")
    except Exception as e:
        print(f"[{label}] 오류: {e}")
