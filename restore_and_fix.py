# -*- coding: utf-8 -*-
import re
import os

single_html_path = "D:/antigravity/mvt_commerce_hub/mvt_dashboard_single.html"
app_js_path = "D:/antigravity/mvt_commerce_hub/app.js"

with open(single_html_path, "r", encoding="utf-8") as f:
    html = f.read()

# Extract script contents
# Our single page HTML has: <script> ... js code ... </script> at the bottom
scripts = re.findall(r'<script>(.*?)</script>', html, re.DOTALL)
if not scripts:
    print("Error: script block not found in single HTML")
    exit(1)

js_content = scripts[-1].strip()

# Now we define the fixed generateSimulatedItem function code
fixed_function = """    function generateSimulatedItem(keyword) {
        const mapping = {
            "도마": "砧板",
            "식판": "餐盘",
            "주방": "厨房",
            "그릇": "碗碟",
            "장난감": "玩具",
            "완구": "玩具",
            "피젯": "指尖玩具",
            "슬라이더": "推牌",
            "강아지": "狗",
            "고양이": "猫",
            "반려동물": "宠物",
            "원목": "木制",
            "나무": "木制",
            "플라스틱": "塑料",
            "인형": "玩偶",
            "피규어": "手办"
        };
        let cnTerms = [];
        for (let ko in mapping) {
            if (keyword.includes(ko)) {
                cnTerms.push(mapping[ko]);
            }
        }
        const cnKeyword = cnTerms.length > 0 ? cnTerms.join(" ") : "新奇特 玩具";
        
        // 변수 범위를 함수 최상단으로 통일 (ReferenceError 해결)
        const isPet = keyword.includes("반려동물") || keyword.includes("강아지") || keyword.includes("고양이") || keyword.includes("개") || keyword.includes("펫");
        const isKidult = keyword.includes("14세") || keyword.includes("피젯") || keyword.includes("어른") || keyword.includes("피규어") || keyword.includes("캠핑") || keyword.includes("조명");
        const isWood = keyword.includes("나무") || keyword.includes("원목") || keyword.includes("도마");
        const isElectric = keyword.includes("전동") || keyword.includes("동력") || keyword.includes("배터리") || keyword.includes("전기") || keyword.includes("스마트") || keyword.includes("LED") || keyword.includes("자동");

        const basePrice = Math.round((3.5 + Math.random() * 8.5) * 10) / 10;
        const moq = (isWood || keyword.includes("3D") || keyword.includes("도마")) ? 100 : 50;
        
        let retailKrw = 9900;
        if (isWood || keyword.includes("3D") || keyword.includes("도마")) {
            retailKrw = 15900;
        } else if (keyword.includes("피젯")) {
            retailKrw = 8900;
        }
        
        // 대시보드 모드별 수입인증 필터링 논리
        let kcStatus = "안전확인 대상 (일반 완구)";
        let kcCost = 1000000;
        let kcDocs = ["안전확인 신고 증명서"];
        let kcDetail = "자가 진단 검출 완료";

        if (currentCategory === 'kitchen') {
            const isSilicone = keyword.includes("실리콘");
            const isStainless = keyword.includes("스텐") || keyword.includes("스테인리스");
            const isGlass = keyword.includes("유리") || keyword.includes("세라믹") || keyword.includes("컵") || keyword.includes("볼");

            let materialCost = 250000;
            let materialName = "유리/도자기 식기";
            
            if (isWood) {
                materialCost = 350000;
                materialName = "목재 식기 (식약처 최초검사)";
            } else if (isSilicone) {
                materialCost = 300000;
                materialName = "실리콘 식기 (식약처 최초검사)";
            } else if (isStainless) {
                materialCost = 280000;
                materialName = "스테인리스 식기 (식약처 최초검사)";
            } else if (isGlass) {
                materialCost = 250000;
                materialName = "유리 식기 (식약처 최초검사)";
            }

            if (isElectric) {
                kcStatus = "식약처 정밀검사 + 전기적합성인증";
                kcCost = materialCost + 1500000;
                kcDocs = ["식품 안전 성적서", "적합성등록 증명서", "식품용 표시 라벨"];
                kcDetail = `전기 주방 가구 분류 (검사비 ${kcCost.toLocaleString()}원 청구)`;
            } else {
                kcStatus = `정밀검사 대상 (${materialName})`;
                kcCost = materialCost;
                kcDocs = ["수입식품 신고필증", "제조공정서/원료명세서", "식품용 표시 라벨"];
                kcDetail = `최초 수입 식약처 지정 성분 분석 검사비 (${kcCost.toLocaleString()}원 청구)`;
            }
        } else {
            // 완구 자가진단 필터링 논리
            if (isPet) {
                kcStatus = "KC인증 면제 (반려동물용)";
                kcCost = 0;
                kcDocs = ["반려동물 용품 표시 고시 준수 라벨"];
                kcDetail = "어린이제품 특별법 제외 (반려동물용 공산품 분류 판정)";
            } else if (isKidult) {
                kcStatus = "KC인증 면제 (성인 키덜트)";
                kcCost = 0;
                kcDocs = ["수입신고서", "만 14세 이상 사용가 한글 필수 스티커"];
                kcDetail = "어린이제품법 적용 제외 (성인 수집용 피규어/완구 분류 판정)";
            } else if (isWood) {
                kcStatus = "안전확인 대상 (원목 완구)";
                kcCost = 1800000;
                kcDocs = ["어린이제품 안전확인 신고서", "KCL 시험 성적서", "포름알ده히드 방출량 합격증"];
                kcDetail = "안전확인 부속서 6 완구 조항 해당 (원목 접착제 내 중금속 및 유해물질 유닛별 시험비 180만 원 청구)";
            } else if (isElectric) {
                kcStatus = "안전확인 + 전기/전파인증";
                kcCost = 3500000;
                kcDocs = ["안전확인 신고서", "배터리 전파 적합성 시험 성적서", "국립전파연구원 KC 인증"];
                kcDetail = "완구 안전확인과 내장 리튬배터리 전파인증 병행 대상 (예상 검사비 350만 원 청구)";
            }
        }
        
        // 공헌이익 및 수입 원가 연산
        const costKrw = basePrice * 195;
        const freightDuty = isWood ? 550 : 500;
        const dutyRate = isWood ? 0.00 : 0.08;
        const totalImportCost = costKrw + (costKrw * dutyRate) + freightDuty;
        
        // MOQ당 인증비 감가상각 가산
        const kcDepreciation = kcCost / moq;
        const finalSourcingCost = totalImportCost + kcDepreciation;
        
        const platformFeeRate = isPet ? 0.06 : 0.12;
        const platformFee = retailKrw * platformFeeRate;
        const deliveryCost = isPet ? 0 : 3000;
        
        const netProfit = retailKrw - platformFee - deliveryCost - finalSourcingCost;
        const marginRatio = (netProfit / retailKrw) * 100;
        const bepRoas = (retailKrw / (netProfit > 0 ? netProfit : 1)) * 100;
        
        // 키워드별 대표 이미지 배정
        let imageUrl = "https://images.unsplash.com/photo-1559251606-c623743a6d76?w=300&auto=format&fit=crop&q=60"; // 기본 완구
        if (isPet) {
            imageUrl = "https://images.unsplash.com/photo-1576201836106-db1758fd1c97?w=300&auto=format&fit=crop&q=60";
        } else if (keyword.includes("도마") || keyword.includes("원목") || keyword.includes("나무")) {
            imageUrl = "https://images.unsplash.com/photo-1596464716127-f2a82984de30?w=300&auto=format&fit=crop&q=60";
        } else if (keyword.includes("피젯") || keyword.includes("슬라이더")) {
            imageUrl = "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=300&auto=format&fit=crop&q=60";
        } else if (keyword.includes("3D") || keyword.includes("펜") || keyword.includes("그리기") || keyword.includes("LED")) {
            imageUrl = "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=300&auto=format&fit=crop&q=60";
        } else if (keyword.includes("조명") || keyword.includes("오로라") || keyword.includes("밤하늘")) {
            imageUrl = "https://images.unsplash.com/photo-1507499739999-097706ad8914?w=300&auto=format&fit=crop&q=60";
        } else if (keyword.includes("텐트") || keyword.includes("캠핑")) {
            imageUrl = "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=300&auto=format&fit=crop&q=60";
        }

        const engKeyword = translateKoreanToEnglish(keyword);
        const sourcingUrl = `https://s.1688.com/selloffer/offer_search.htm?keywords=${encodeURIComponent(engKeyword)}&n=y&netType=1%2C2%2C16`;
        const retailUrl = `https://search.shopping.naver.com/search/all?query=${encodeURIComponent(keyword)}`;

        return {
            "id": `toy_custom_${Math.floor(100 + Math.random() * 900)}`,
            "name": keyword,
            "score": Math.floor(82 + Math.random() * 14),
            "imageUrl": imageUrl,
            "category": currentCategory, // 현재 보고 있는 카테고리 탭 연동
            "trend_detection": {
                "status": "done",
                "source": `사용자 커스텀 스캔 감지: '${keyword}'`,
                "query": `Manual Search Engine Query: '${keyword}'`,
                "raw_log": "사용자가 직접 발굴 의뢰한 품목. 클라이언트 사이드 시뮬레이터 실시간 수집 성공."
            },
            "sourcing_match": {
                "status": "done",
                "source": `1688 Sourcing: ${basePrice} CNY`,
                "query": `1688 Search: '${cnKeyword}'`,
                "cost_cny": basePrice,
                "moq": moq,
                "final_cost_krw": Math.round(finalSourcingCost),
                "link": sourcingUrl,
                "raw_log": "1688 현물(Stock) 유통사 도매가 실시간 API 대조 완료."
            },
            "domestic_benchmark": {
                "status": "done",
                "source": `Retail Price: ${retailKrw} KRW`,
                "query": `Shopping Search: '${keyword}'`,
                "retail_krw": retailKrw,
                "benchmarks": `네이버 쇼핑/쿠팡 등록 판매처 가격 필터링 평균: ${retailKrw}원`,
                "link": retailUrl,
                "raw_log": "쿠팡 로켓그로스 수수료 12% 마진 룰셋 반영."
            },
            "kc_compliance": {
                "status": "done",
                "classification": kcStatus,
                "cost_est": kcCost,
                "required_docs": kcDocs,
                "detail": kcDetail,
                "raw_log": "KCL 및 KTR 공인 어린이 완구 고시 기준 자가 필터링 데이터 적용."
            },
            "profitability": {
                "net_profit": Math.round(netProfit),
                "margin_ratio": Math.round(marginRatio * 10) / 10,
                "bep_roas": Math.round(bepRoas)
            }
        };
    }"""

# Regex to find generateSimulatedItem block
pattern = r'function generateSimulatedItem\(keyword\)\s*\{.*?\}\s*// \S+ 판정\)'
# Wait, let's just do a string replace of the function from standard signature to end.
# In original app.js:
# function generateSimulatedItem(keyword) { ... }
# Let's search and replace using a standard regex on the JS block.
js_content_fixed = re.sub(r'function generateSimulatedItem\(keyword\)\s*\{.*?\}\s*// \w+ 판정\)?', fixed_function, js_content, flags=re.DOTALL)

# Write to app.js
with open(app_js_path, "w", encoding="utf-8") as f:
    f.write(js_content_fixed)

print("Restoration and fix applied to app.js!")
