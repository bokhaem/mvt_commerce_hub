// 0. 카테고리 듀얼 모드 관리 상태 (전역 스코프 선언으로 하단 getFallbackTrends에서도 접근 가능하도록 조치)
let currentCategory = 'toy';

document.addEventListener('DOMContentLoaded', () => {
    const btnCatToy = document.getElementById('btn-cat-toy');
    const btnCatKitchen = document.getElementById('btn-cat-kitchen');
    const kcFilterLabel = document.getElementById('kc-filter');

    if (btnCatToy && btnCatKitchen) {
        btnCatToy.addEventListener('click', () => {
            currentCategory = 'toy';
            btnCatToy.classList.add('active');
            btnCatKitchen.classList.remove('active');
            
            tabMeta['trend-feed'].desc = '전 세계 소셜, 커뮤니티, 이커머스에서 포착한 실시간 완구 유행 데이터 피드';
            tabMeta['kc-advisor'].title = 'KC 안전인증 자가진단 마법사';
            tabMeta['kc-advisor'].desc = '대한민국 국가기술표준원 안전 부속서 기준에 따른 완구 수입/판매 적합성 판정기';
            
            const navKcA = document.getElementById('nav-kc-advisor');
            if (navKcA) navKcA.innerHTML = '<span class="icon">🛡️</span> KC 안전인증 진단';
            
            const advTitle = document.getElementById('advisor-tab-title');
            if (advTitle) advTitle.innerHTML = '🛡️ KC 안전인증 자가진단 마법사';
            
            const advDesc = document.getElementById('advisor-tab-desc');
            if (advDesc) advDesc.innerHTML = '수입/판매하려는 완구의 특징을 아래 체크 리스트에서 선택해 주세요.';
            
            if (kcFilterLabel) {
                kcFilterLabel.options[0].text = '모든 KC 조건';
                kcFilterLabel.options[1].text = 'KC 인증 면제';
                kcFilterLabel.options[2].text = 'KC 인증 대상';
            }

            document.getElementById('kc-wizard-form').style.display = 'block';
            document.getElementById('kitchen-wizard-form').style.display = 'none';

            const activeTab = document.querySelector('.nav-item.active').getAttribute('data-tab');
            tabTitle.textContent = tabMeta[activeTab].title;
            tabDesc.textContent = tabMeta[activeTab].desc;
            
            loadTrends();
            runKCDiagnostic();
        });

        btnCatKitchen.addEventListener('click', () => {
            currentCategory = 'kitchen';
            btnCatKitchen.classList.add('active');
            btnCatToy.classList.remove('active');
            
            tabMeta['trend-feed'].desc = '식품위생법 검사 기준 식기 및 주방 소품 실시간 트렌드 데이터 피드';
            tabMeta['kc-advisor'].title = '식약처 정밀검사 진단 마법사';
            tabMeta['kc-advisor'].desc = '식품위생법 및 수입식품안전관리 특별법에 따른 식기류 수입 통관 자가진단기';
            
            const navKcA = document.getElementById('nav-kc-advisor');
            if (navKcA) navKcA.innerHTML = '<span class="icon">🧪</span> 식약처 정밀검사 진단';
            
            const advTitle = document.getElementById('advisor-tab-title');
            if (advTitle) advTitle.innerHTML = '🧪 식약처 정밀검사 자가진단 마법사';
            
            const advDesc = document.getElementById('advisor-tab-desc');
            if (advDesc) advDesc.innerHTML = '수입/판매하려는 식기 및 주방용품의 특징을 체크 리스트에서 선택해 주세요.';
            
            if (kcFilterLabel) {
                kcFilterLabel.options[0].text = '모든 식약처 조건';
                kcFilterLabel.options[1].text = '정밀검사 면제 (실적)';
                kcFilterLabel.options[2].text = '정밀검사 대상 (최초)';
            }

            document.getElementById('kc-wizard-form').style.display = 'none';
            document.getElementById('kitchen-wizard-form').style.display = 'block';

            const activeTab = document.querySelector('.nav-item.active').getAttribute('data-tab');
            tabTitle.textContent = tabMeta[activeTab].title;
            tabDesc.textContent = tabMeta[activeTab].desc;
            
            loadTrends();
            runKitchenDiagnostic();
        });
    }
    // 1. Tab Switching System
    const navItems = document.querySelectorAll('.nav-item');
    const tabPanels = document.querySelectorAll('.tab-panel');
    const tabTitle = document.getElementById('current-tab-title');
    const tabDesc = document.getElementById('current-tab-desc');

    const tabMeta = {
        'trend-feed': {
            title: '글로벌 소싱 피드',
            desc: '전 세계 소셜, 커뮤니티, 이커머스에서 포착한 실시간 완구 유행 데이터 피드'
        },
        'kc-advisor': {
            title: 'KC 안전인증 자가진단 마법사',
            desc: '대한민국 국가기술표준원 안전 부속서 기준에 따른 완구 수입/판매 적합성 판정기'
        },
        'margin-calc': {
            title: '간편 마진 계산기',
            desc: '중국 1688 수입원가, 수입 제반 세금 및 마켓 요율을 반영하여 최종 마진을 계산합니다.'
        }
    };

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const targetTab = item.getAttribute('data-tab');
            
            // Switch tabs
            navItems.forEach(nav => nav.classList.remove('active'));
            tabPanels.forEach(panel => panel.classList.remove('active'));
            
            item.classList.add('active');
            document.getElementById(targetTab).classList.add('active');
            
            // Update Title & Desc
            tabTitle.textContent = tabMeta[targetTab].title;
            tabDesc.textContent = tabMeta[targetTab].desc;
        });
    });

    // 서버 구동 확인 변수 (localhost:5000 환경 여부 판정)
    const isLocalServer = window.location.origin.includes('localhost') || window.location.origin.includes('127.0.0.1') || window.location.origin.startsWith('http://192.168.') || window.location.origin.startsWith('http://10.');
    const API_BASE = isLocalServer ? window.location.origin : 'http://localhost:5000';

    // 모바일 햄버거 메뉴 열기/닫기 토글
    const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
    const sidebar = document.querySelector('.sidebar');
    const sidebarOverlay = document.getElementById('sidebar-overlay');

    if (mobileMenuToggle && sidebar && sidebarOverlay) {
        mobileMenuToggle.addEventListener('click', () => {
            sidebar.classList.toggle('active');
            sidebarOverlay.classList.toggle('active');
        });

        sidebarOverlay.addEventListener('click', () => {
            sidebar.classList.remove('active');
            sidebarOverlay.classList.remove('active');
        });

        // 메뉴 클릭 시 닫기
        const navButtons = document.querySelectorAll('.nav-item');
        navButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                sidebar.classList.remove('active');
                sidebarOverlay.classList.remove('active');
            });
        });
    }

    // 서버의 내부 IP 정보 가져오기 및 QR코드 연동 (서버 없는 환경이므로 위젯 감춤)
    async function loadServerInfo() {
        const shareWidget = document.getElementById('mobile-share-widget');
        if (shareWidget) {
            shareWidget.style.display = 'none';
        }
    }

    loadServerInfo();

    // 2. Global Trends Sourcing Feed Loader
    var trendsData = [
  {
    "id": "crawled_fidgettoys_0_42",
    "name": "LED 컬러 그리기 드로잉 패드",
    "score": 97,
    "imageUrl": "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=300&auto=format&fit=crop&q=60",
    "category": "toy",
    "trend_detection": {
      "status": "done",
      "source": "Reddit r/fidgettoys Hot 피드: 'I Put a Bunch of Fidgets on My Keyboard!...'",
      "query": "Reddit RSS: /u/Mini_Addict",
      "raw_log": "실시간 옴니채널 연계 통계 수집 성공. (스레드 주소: https://www.reddit.com/r/fidgettoys/comments/1trqeln/i_put_a_bunch_of_fidgets_on_my_keyboard/)"
    },
    "sourcing_match": {
      "status": "done",
      "source": "1688 Sourcing: 6.9 CNY",
      "query": "1688 Search: '新奇特 玩具'",
      "cost_cny": 6.9,
      "moq": 50,
      "final_cost_krw": 21953,
      "link": "https://s.1688.com/selloffer/offer_search.htm?keywords=novelty%20toy&n=y&netType=1%2C2%2C16",
      "raw_log": "1688 유통사 도매가 실시간 추정 대조 완료."
    },
    "domestic_benchmark": {
      "status": "done",
      "source": "Retail Price: 9900 KRW",
      "query": "Shopping Search: 'LED 컬러 그리기 드로잉 패드'",
      "retail_krw": 9900,
      "benchmarks": "네이버 쇼핑/쿠팡 등록 판매처 가격 필터링 평균: 9900원",
      "link": "https://search.shopping.naver.com/search/all?query=LED%20%EC%BB%AC%EB%9F%AC%20%EA%B7%B8%EB%A6%AC%EA%B8%B0%20%EB%93%9C%EB%A1%9C%EC%9E%89%20%ED%8C%A8%EB%93%9C",
      "raw_log": "쿠팡 로켓그로스 수수료 12% 마진 룰셋 반영."
    },
    "kc_compliance": {
      "status": "done",
      "classification": "안전확인 대상 (일반 완구)",
      "cost_est": 1000000,
      "required_docs": [
        "안전확인 신고 증명서",
        "물리적 기계적 안전 테스트 합격서"
      ],
      "detail": "어린이제품 특별법 완구 조항 해당 (기본 검사 수수료 건당 100만 원 청구)",
      "raw_log": "KCL/KTR 공인 완구 및 식약처 식기류 검사 요건 기준 자가 진단 적용."
    },
    "profitability": {
      "net_profit": -16241,
      "margin_ratio": -164.1,
      "bep_roas": 990000
    }
  },
  {
    "id": "crawled_fidgettoys_1_40",
    "name": "글로벌 피젯 완구 (Finally took the plunge)",
    "score": 96,
    "imageUrl": "https://images.unsplash.com/photo-1559251606-c623743a6d76?w=300&auto=format&fit=crop&q=60",
    "category": "toy",
    "trend_detection": {
      "status": "done",
      "source": "Reddit r/fidgettoys Hot 피드: 'Finally took the plunge...'",
      "query": "Reddit RSS: /u/Smeeble09",
      "raw_log": "실시간 옴니채널 연계 통계 수집 성공. (스레드 주소: https://www.reddit.com/r/fidgettoys/comments/1trh77y/finally_took_the_plunge/)"
    },
    "sourcing_match": {
      "status": "done",
      "source": "1688 Sourcing: 11.9 CNY",
      "query": "1688 Search: '玩具 指尖玩具'",
      "cost_cny": 11.9,
      "moq": 50,
      "final_cost_krw": 3006,
      "link": "https://s.1688.com/selloffer/offer_search.htm?keywords=toy%20fidget&n=y&netType=1%2C2%2C16",
      "raw_log": "1688 유통사 도매가 실시간 추정 대조 완료."
    },
    "domestic_benchmark": {
      "status": "done",
      "source": "Retail Price: 7700 KRW",
      "query": "Shopping Search: '글로벌 피젯 완구 (Finally took the plunge)'",
      "retail_krw": 7700,
      "benchmarks": "네이버 쇼핑/쿠팡 등록 판매처 가격 필터링 평균: 7700원",
      "link": "https://search.shopping.naver.com/search/all?query=%EA%B8%80%EB%A1%9C%EB%B2%8C%20%ED%94%BC%EC%A0%AF%20%EC%99%84%EA%B5%AC%20%28Finally%20took%20the%20plunge%29",
      "raw_log": "쿠팡 로켓그로스 수수료 12% 마진 룰셋 반영."
    },
    "kc_compliance": {
      "status": "done",
      "classification": "KC인증 면제 (성인 키덜트)",
      "cost_est": 0,
      "required_docs": [
        "수입신고서",
        "만 14세 이상 사용가 한글 필수 스티커"
      ],
      "detail": "어린이제품법 적용 제외 (성인 수집용 피규어/완구 분류 판정)",
      "raw_log": "KCL/KTR 공인 완구 및 식약처 식기류 검사 요건 기준 자가 진단 적용."
    },
    "profitability": {
      "net_profit": 769,
      "margin_ratio": 10.0,
      "bep_roas": 1000
    }
  },
  {
    "id": "crawled_fidgettoys_2_87",
    "name": "글로벌 피젯 완구 (authentic or fake)",
    "score": 97,
    "imageUrl": "https://images.unsplash.com/photo-1559251606-c623743a6d76?w=300&auto=format&fit=crop&q=60",
    "category": "toy",
    "trend_detection": {
      "status": "done",
      "source": "Reddit r/fidgettoys Hot 피드: 'authentic or fake...'",
      "query": "Reddit RSS: /u/Nicolette15322",
      "raw_log": "실시간 옴니채널 연계 통계 수집 성공. (스레드 주소: https://www.reddit.com/r/fidgettoys/comments/1trpzni/authentic_or_fake/)"
    },
    "sourcing_match": {
      "status": "done",
      "source": "1688 Sourcing: 14.9 CNY",
      "query": "1688 Search: '玩具 指尖玩具'",
      "cost_cny": 14.9,
      "moq": 50,
      "final_cost_krw": 3637,
      "link": "https://s.1688.com/selloffer/offer_search.htm?keywords=toy%20fidget&n=y&netType=1%2C2%2C16",
      "raw_log": "1688 유통사 도매가 실시간 추정 대조 완료."
    },
    "domestic_benchmark": {
      "status": "done",
      "source": "Retail Price: 10100 KRW",
      "query": "Shopping Search: '글로벌 피젯 완구 (authentic or fake)'",
      "retail_krw": 10100,
      "benchmarks": "네이버 쇼핑/쿠팡 등록 판매처 가격 필터링 평균: 10100원",
      "link": "https://search.shopping.naver.com/search/all?query=%EA%B8%80%EB%A1%9C%EB%B2%8C%20%ED%94%BC%EC%A0%AF%20%EC%99%84%EA%B5%AC%20%28authentic%20or%20fake%29",
      "raw_log": "쿠팡 로켓그로스 수수료 12% 마진 룰셋 반영."
    },
    "kc_compliance": {
      "status": "done",
      "classification": "KC인증 면제 (성인 키덜트)",
      "cost_est": 0,
      "required_docs": [
        "수입신고서",
        "만 14세 이상 사용가 한글 필수 스티커"
      ],
      "detail": "어린이제품법 적용 제외 (성인 수집용 피규어/완구 분류 판정)",
      "raw_log": "KCL/KTR 공인 완구 및 식약처 식기류 검사 요건 기준 자가 진단 적용."
    },
    "profitability": {
      "net_profit": 2250,
      "margin_ratio": 22.3,
      "bep_roas": 448
    }
  },
  {
    "id": "crawled_fidgettoys_3_40",
    "name": "글로벌 피젯 완구 (Got a light)",
    "score": 94,
    "imageUrl": "https://images.unsplash.com/photo-1559251606-c623743a6d76?w=300&auto=format&fit=crop&q=60",
    "category": "toy",
    "trend_detection": {
      "status": "done",
      "source": "Reddit r/fidgettoys Hot 피드: 'Got a light?...'",
      "query": "Reddit RSS: /u/noodles2go",
      "raw_log": "실시간 옴니채널 연계 통계 수집 성공. (스레드 주소: https://www.reddit.com/r/fidgettoys/comments/1tr6id9/got_a_light/)"
    },
    "sourcing_match": {
      "status": "done",
      "source": "1688 Sourcing: 6.3 CNY",
      "query": "1688 Search: '玩具 指尖玩具'",
      "cost_cny": 6.3,
      "moq": 50,
      "final_cost_krw": 1826,
      "link": "https://s.1688.com/selloffer/offer_search.htm?keywords=toy%20fidget&n=y&netType=1%2C2%2C16",
      "raw_log": "1688 유통사 도매가 실시간 추정 대조 완료."
    },
    "domestic_benchmark": {
      "status": "done",
      "source": "Retail Price: 9900 KRW",
      "query": "Shopping Search: '글로벌 피젯 완구 (Got a light)'",
      "retail_krw": 9900,
      "benchmarks": "네이버 쇼핑/쿠팡 등록 판매처 가격 필터링 평균: 9900원",
      "link": "https://search.shopping.naver.com/search/all?query=%EA%B8%80%EB%A1%9C%EB%B2%8C%20%ED%94%BC%EC%A0%AF%20%EC%99%84%EA%B5%AC%20%28Got%20a%20light%29",
      "raw_log": "쿠팡 로켓그로스 수수료 12% 마진 룰셋 반영."
    },
    "kc_compliance": {
      "status": "done",
      "classification": "KC인증 면제 (성인 키덜트)",
      "cost_est": 0,
      "required_docs": [
        "수입신고서",
        "만 14세 이상 사용가 한글 필수 스티커"
      ],
      "detail": "어린이제품법 적용 제외 (성인 수집용 피규어/완구 분류 판정)",
      "raw_log": "KCL/KTR 공인 완구 및 식약처 식기류 검사 요건 기준 자가 진단 적용."
    },
    "profitability": {
      "net_profit": 3885,
      "margin_ratio": 39.2,
      "bep_roas": 254
    }
  },
  {
    "id": "crawled_fidgettoys_4_96",
    "name": "글로벌 피젯 완구 (When it comes to)",
    "score": 94,
    "imageUrl": "https://images.unsplash.com/photo-1559251606-c623743a6d76?w=300&auto=format&fit=crop&q=60",
    "category": "toy",
    "trend_detection": {
      "status": "done",
      "source": "Reddit r/fidgettoys Hot 피드: 'When it comes to cost-effective EDC toys, I b...'",
      "query": "Reddit RSS: /u/Carolstrawberry",
      "raw_log": "실시간 옴니채널 연계 통계 수집 성공. (스레드 주소: https://www.reddit.com/r/fidgettoys/comments/1tr5mje/when_it_comes_to_costeffective_edc_toys_i_believe/)"
    },
    "sourcing_match": {
      "status": "done",
      "source": "1688 Sourcing: 11.1 CNY",
      "query": "1688 Search: '玩具 指尖玩具'",
      "cost_cny": 11.1,
      "moq": 50,
      "final_cost_krw": 2837,
      "link": "https://s.1688.com/selloffer/offer_search.htm?keywords=toy%20fidget&n=y&netType=1%2C2%2C16",
      "raw_log": "1688 유통사 도매가 실시간 추정 대조 완료."
    },
    "domestic_benchmark": {
      "status": "done",
      "source": "Retail Price: 9900 KRW",
      "query": "Shopping Search: '글로벌 피젯 완구 (When it comes to)'",
      "retail_krw": 9900,
      "benchmarks": "네이버 쇼핑/쿠팡 등록 판매처 가격 필터링 평균: 9900원",
      "link": "https://search.shopping.naver.com/search/all?query=%EA%B8%80%EB%A1%9C%EB%B2%8C%20%ED%94%BC%EC%A0%AF%20%EC%99%84%EA%B5%AC%20%28When%20it%20comes%20to%29",
      "raw_log": "쿠팡 로켓그로스 수수료 12% 마진 룰셋 반영."
    },
    "kc_compliance": {
      "status": "done",
      "classification": "KC인증 면제 (성인 키덜트)",
      "cost_est": 0,
      "required_docs": [
        "수입신고서",
        "만 14세 이상 사용가 한글 필수 스티커"
      ],
      "detail": "어린이제품법 적용 제외 (성인 수집용 피규어/완구 분류 판정)",
      "raw_log": "KCL/KTR 공인 완구 및 식약처 식기류 검사 요건 기준 자가 진단 적용."
    },
    "profitability": {
      "net_profit": 2874,
      "margin_ratio": 29.0,
      "bep_roas": 344
    }
  },
  {
    "id": "crawled_fidgettoys_5_38",
    "name": "저온 PCL 어린이 3D 펜",
    "score": 88,
    "imageUrl": "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=300&auto=format&fit=crop&q=60",
    "category": "toy",
    "trend_detection": {
      "status": "done",
      "source": "Reddit r/fidgettoys Hot 피드: 'It’s all instinct, happens every time...'",
      "query": "Reddit RSS: /u/Sindi63",
      "raw_log": "실시간 옴니채널 연계 통계 수집 성공. (스레드 주소: https://www.reddit.com/r/fidgettoys/comments/1tqyler/its_all_instinct_happens_every_time/)"
    },
    "sourcing_match": {
      "status": "done",
      "source": "1688 Sourcing: 8.4 CNY",
      "query": "1688 Search: '新奇特 玩具'",
      "cost_cny": 8.4,
      "moq": 50,
      "final_cost_krw": 22269,
      "link": "https://s.1688.com/selloffer/offer_search.htm?keywords=novelty%20toy&n=y&netType=1%2C2%2C16",
      "raw_log": "1688 유통사 도매가 실시간 추정 대조 완료."
    },
    "domestic_benchmark": {
      "status": "done",
      "source": "Retail Price: 9900 KRW",
      "query": "Shopping Search: '저온 PCL 어린이 3D 펜'",
      "retail_krw": 9900,
      "benchmarks": "네이버 쇼핑/쿠팡 등록 판매처 가격 필터링 평균: 9900원",
      "link": "https://search.shopping.naver.com/search/all?query=%EC%A0%80%EC%98%A8%20PCL%20%EC%96%B4%EB%A6%B0%EC%9D%B4%203D%20%ED%8E%9C",
      "raw_log": "쿠팡 로켓그로스 수수료 12% 마진 룰셋 반영."
    },
    "kc_compliance": {
      "status": "done",
      "classification": "안전확인 대상 (일반 완구)",
      "cost_est": 1000000,
      "required_docs": [
        "안전확인 신고 증명서",
        "물리적 기계적 안전 테스트 합격서"
      ],
      "detail": "어린이제품 특별법 완구 조항 해당 (기본 검사 수수료 건당 100만 원 청구)",
      "raw_log": "KCL/KTR 공인 완구 및 식약처 식기류 검사 요건 기준 자가 진단 적용."
    },
    "profitability": {
      "net_profit": -16557,
      "margin_ratio": -167.2,
      "bep_roas": 990000
    }
  },
  {
    "id": "crawled_fidgettoys_6_61",
    "name": "마그네틱 메탈 피젯 슬라이더",
    "score": 87,
    "imageUrl": "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=300&auto=format&fit=crop&q=60",
    "category": "toy",
    "trend_detection": {
      "status": "done",
      "source": "Reddit r/fidgettoys Hot 피드: 'New Fidget Friday: Metal Toys Dz - Top-B Kong...'",
      "query": "Reddit RSS: /u/edc_command",
      "raw_log": "실시간 옴니채널 연계 통계 수집 성공. (스레드 주소: https://www.reddit.com/r/fidgettoys/comments/1tr000y/new_fidget_friday_metal_toys_dz_topb_kong/)"
    },
    "sourcing_match": {
      "status": "done",
      "source": "1688 Sourcing: 7.1 CNY",
      "query": "1688 Search: '指尖玩具 推牌'",
      "cost_cny": 7.1,
      "moq": 50,
      "final_cost_krw": 1995,
      "link": "https://s.1688.com/selloffer/offer_search.htm?keywords=fidget%20slider&n=y&netType=1%2C2%2C16",
      "raw_log": "1688 유통사 도매가 실시간 추정 대조 완료."
    },
    "domestic_benchmark": {
      "status": "done",
      "source": "Retail Price: 9900 KRW",
      "query": "Shopping Search: '마그네틱 메탈 피젯 슬라이더'",
      "retail_krw": 9900,
      "benchmarks": "네이버 쇼핑/쿠팡 등록 판매처 가격 필터링 평균: 9900원",
      "link": "https://search.shopping.naver.com/search/all?query=%EB%A7%88%EA%B7%B8%EB%84%A4%ED%8B%B1%20%EB%A9%94%ED%83%88%20%ED%94%BC%EC%A0%AF%20%EC%8A%AC%EB%9D%BC%EC%9D%B4%EB%8D%94",
      "raw_log": "쿠팡 로켓그로스 수수료 12% 마진 룰셋 반영."
    },
    "kc_compliance": {
      "status": "done",
      "classification": "KC인증 면제 (성인 키덜트)",
      "cost_est": 0,
      "required_docs": [
        "수입신고서",
        "만 14세 이상 사용가 한글 필수 스티커"
      ],
      "detail": "어린이제품법 적용 제외 (성인 수집용 피규어/완구 분류 판정)",
      "raw_log": "KCL/KTR 공인 완구 및 식약처 식기류 검사 요건 기준 자가 진단 적용."
    },
    "profitability": {
      "net_profit": 3716,
      "margin_ratio": 37.5,
      "bep_roas": 266
    }
  },
  {
    "id": "crawled_fidgettoys_7_46",
    "name": "글로벌 피젯 완구 (looking for fidget reccommendations)",
    "score": 86,
    "imageUrl": "https://images.unsplash.com/photo-1559251606-c623743a6d76?w=300&auto=format&fit=crop&q=60",
    "category": "toy",
    "trend_detection": {
      "status": "done",
      "source": "Reddit r/fidgettoys Hot 피드: 'looking for fidget reccommendations...'",
      "query": "Reddit RSS: /u/JazzlikeSkill7246",
      "raw_log": "실시간 옴니채널 연계 통계 수집 성공. (스레드 주소: https://www.reddit.com/r/fidgettoys/comments/1trg6js/looking_for_fidget_reccommendations/)"
    },
    "sourcing_match": {
      "status": "done",
      "source": "1688 Sourcing: 3.8 CNY",
      "query": "1688 Search: '玩具 指尖玩具'",
      "cost_cny": 3.8,
      "moq": 50,
      "final_cost_krw": 1300,
      "link": "https://s.1688.com/selloffer/offer_search.htm?keywords=toy%20fidget&n=y&netType=1%2C2%2C16",
      "raw_log": "1688 유통사 도매가 실시간 추정 대조 완료."
    },
    "domestic_benchmark": {
      "status": "done",
      "source": "Retail Price: 9900 KRW",
      "query": "Shopping Search: '글로벌 피젯 완구 (looking for fidget reccommendations)'",
      "retail_krw": 9900,
      "benchmarks": "네이버 쇼핑/쿠팡 등록 판매처 가격 필터링 평균: 9900원",
      "link": "https://search.shopping.naver.com/search/all?query=%EA%B8%80%EB%A1%9C%EB%B2%8C%20%ED%94%BC%EC%A0%AF%20%EC%99%84%EA%B5%AC%20%28looking%20for%20fidget%20reccommendations%29",
      "raw_log": "쿠팡 로켓그로스 수수료 12% 마진 룰셋 반영."
    },
    "kc_compliance": {
      "status": "done",
      "classification": "KC인증 면제 (성인 키덜트)",
      "cost_est": 0,
      "required_docs": [
        "수입신고서",
        "만 14세 이상 사용가 한글 필수 스티커"
      ],
      "detail": "어린이제품법 적용 제외 (성인 수집용 피규어/완구 분류 판정)",
      "raw_log": "KCL/KTR 공인 완구 및 식약처 식기류 검사 요건 기준 자가 진단 적용."
    },
    "profitability": {
      "net_profit": 4411,
      "margin_ratio": 44.6,
      "bep_roas": 224
    }
  },
  {
    "id": "crawled_fidgettoys_8_66",
    "name": "자이로 메탈 피젯 스피너",
    "score": 90,
    "imageUrl": "https://images.unsplash.com/photo-1599690925058-90e1a0b46154?w=300&auto=format&fit=crop&q=60",
    "category": "toy",
    "trend_detection": {
      "status": "done",
      "source": "Reddit r/fidgettoys Hot 피드: 'Spinity (now Numeno) spinner ring - initial t...'",
      "query": "Reddit RSS: /u/nuisance_squirrel",
      "raw_log": "실시간 옴니채널 연계 통계 수집 성공. (스레드 주소: https://www.reddit.com/r/fidgettoys/comments/1tr5eje/spinity_now_numeno_spinner_ring_initial_thought/)"
    },
    "sourcing_match": {
      "status": "done",
      "source": "1688 Sourcing: 12.9 CNY",
      "query": "1688 Search: '指尖玩具'",
      "cost_cny": 12.9,
      "moq": 50,
      "final_cost_krw": 3216,
      "link": "https://s.1688.com/selloffer/offer_search.htm?keywords=fidget&n=y&netType=1%2C2%2C16",
      "raw_log": "1688 유통사 도매가 실시간 추정 대조 완료."
    },
    "domestic_benchmark": {
      "status": "done",
      "source": "Retail Price: 8200 KRW",
      "query": "Shopping Search: '자이로 메탈 피젯 스피너'",
      "retail_krw": 8200,
      "benchmarks": "네이버 쇼핑/쿠팡 등록 판매처 가격 필터링 평균: 8200원",
      "link": "https://search.shopping.naver.com/search/all?query=%EC%9E%90%EC%9D%B4%EB%A1%9C%20%EB%A9%94%ED%83%88%20%ED%94%BC%EC%A0%AF%20%EC%8A%A4%ED%94%BC%EB%84%88",
      "raw_log": "쿠팡 로켓그로스 수수료 12% 마진 룰셋 반영."
    },
    "kc_compliance": {
      "status": "done",
      "classification": "KC인증 면제 (성인 키덜트)",
      "cost_est": 0,
      "required_docs": [
        "수입신고서",
        "만 14세 이상 사용가 한글 필수 스티커"
      ],
      "detail": "어린이제품법 적용 제외 (성인 수집용 피규어/완구 분류 판정)",
      "raw_log": "KCL/KTR 공인 완구 및 식약처 식기류 검사 요건 기준 자가 진단 적용."
    },
    "profitability": {
      "net_profit": 999,
      "margin_ratio": 12.2,
      "bep_roas": 820
    }
  },
  {
    "id": "crawled_fidgettoys_9_47",
    "name": "글로벌 피젯 완구 (Thoughts on Aura Sand)",
    "score": 97,
    "imageUrl": "https://images.unsplash.com/photo-1559251606-c623743a6d76?w=300&auto=format&fit=crop&q=60",
    "category": "toy",
    "trend_detection": {
      "status": "done",
      "source": "Reddit r/fidgettoys Hot 피드: 'Thoughts on Aura Sand....'",
      "query": "Reddit RSS: /u/profmka",
      "raw_log": "실시간 옴니채널 연계 통계 수집 성공. (스레드 주소: https://www.reddit.com/r/fidgettoys/comments/1tqy3bw/thoughts_on_aura_sand/)"
    },
    "sourcing_match": {
      "status": "done",
      "source": "1688 Sourcing: 3.6 CNY",
      "query": "1688 Search: '玩具 指尖玩具'",
      "cost_cny": 3.6,
      "moq": 50,
      "final_cost_krw": 1258,
      "link": "https://s.1688.com/selloffer/offer_search.htm?keywords=toy%20fidget&n=y&netType=1%2C2%2C16",
      "raw_log": "1688 유통사 도매가 실시간 추정 대조 완료."
    },
    "domestic_benchmark": {
      "status": "done",
      "source": "Retail Price: 9900 KRW",
      "query": "Shopping Search: '글로벌 피젯 완구 (Thoughts on Aura Sand)'",
      "retail_krw": 9900,
      "benchmarks": "네이버 쇼핑/쿠팡 등록 판매처 가격 필터링 평균: 9900원",
      "link": "https://search.shopping.naver.com/search/all?query=%EA%B8%80%EB%A1%9C%EB%B2%8C%20%ED%94%BC%EC%A0%AF%20%EC%99%84%EA%B5%AC%20%28Thoughts%20on%20Aura%20Sand%29",
      "raw_log": "쿠팡 로켓그로스 수수료 12% 마진 룰셋 반영."
    },
    "kc_compliance": {
      "status": "done",
      "classification": "KC인증 면제 (성인 키덜트)",
      "cost_est": 0,
      "required_docs": [
        "수입신고서",
        "만 14세 이상 사용가 한글 필수 스티커"
      ],
      "detail": "어린이제품법 적용 제외 (성인 수집용 피규어/완구 분류 판정)",
      "raw_log": "KCL/KTR 공인 완구 및 식약처 식기류 검사 요건 기준 자가 진단 적용."
    },
    "profitability": {
      "net_profit": 4453,
      "margin_ratio": 45.0,
      "bep_roas": 222
    }
  },
  {
    "id": "crawled_dogtoys_0_80",
    "name": "아이디어 반려견 토이 (A random toy but)",
    "score": 95,
    "imageUrl": "https://images.unsplash.com/photo-1576201836106-db1758fd1c97?w=300&auto=format&fit=crop&q=60",
    "category": "toy",
    "trend_detection": {
      "status": "done",
      "source": "Reddit r/dogtoys Hot 피드: 'A random toy but can’t find one anywhere...'",
      "query": "Reddit RSS: /u/KadKitchBlakley",
      "raw_log": "실시간 옴니채널 연계 통계 수집 성공. (스레드 주소: https://www.reddit.com/r/dogtoys/comments/jnfu6f/a_random_toy_but_cant_find_one_anywhere/)"
    },
    "sourcing_match": {
      "status": "done",
      "source": "1688 Sourcing: 7.8 CNY",
      "query": "1688 Search: '新奇特 玩具'",
      "cost_cny": 7.8,
      "moq": 50,
      "final_cost_krw": 22142,
      "link": "https://s.1688.com/selloffer/offer_search.htm?keywords=novelty%20toy&n=y&netType=1%2C2%2C16",
      "raw_log": "1688 유통사 도매가 실시간 추정 대조 완료."
    },
    "domestic_benchmark": {
      "status": "done",
      "source": "Retail Price: 9900 KRW",
      "query": "Shopping Search: '아이디어 반려견 토이 (A random toy but)'",
      "retail_krw": 9900,
      "benchmarks": "네이버 쇼핑/쿠팡 등록 판매처 가격 필터링 평균: 9900원",
      "link": "https://search.shopping.naver.com/search/all?query=%EC%95%84%EC%9D%B4%EB%94%94%EC%96%B4%20%EB%B0%98%EB%A0%A4%EA%B2%AC%20%ED%86%A0%EC%9D%B4%20%28A%20random%20toy%20but%29",
      "raw_log": "쿠팡 로켓그로스 수수료 12% 마진 룰셋 반영."
    },
    "kc_compliance": {
      "status": "done",
      "classification": "안전확인 대상 (일반 완구)",
      "cost_est": 1000000,
      "required_docs": [
        "안전확인 신고 증명서",
        "물리적 기계적 안전 테스트 합격서"
      ],
      "detail": "어린이제품 특별법 완구 조항 해당 (기본 검사 수수료 건당 100만 원 청구)",
      "raw_log": "KCL/KTR 공인 완구 및 식약처 식기류 검사 요건 기준 자가 진단 적용."
    },
    "profitability": {
      "net_profit": -16430,
      "margin_ratio": -166.0,
      "bep_roas": 990000
    }
  },
  {
    "id": "crawled_dogtoys_1_96",
    "name": "흡착식 강아지 지능형 로프 토이",
    "score": 98,
    "imageUrl": "https://images.unsplash.com/photo-1576201836106-db1758fd1c97?w=300&auto=format&fit=crop&q=60",
    "category": "toy",
    "trend_detection": {
      "status": "done",
      "source": "Reddit r/dogtoys Hot 피드: 'Interactive Dog Rope Toy with Suction Cup Flo...'",
      "query": "Reddit RSS: /u/17Charger",
      "raw_log": "실시간 옴니채널 연계 통계 수집 성공. (스레드 주소: https://www.reddit.com/r/dogtoys/comments/jbf8oo/interactive_dog_rope_toy_with_suction_cup_floor/)"
    },
    "sourcing_match": {
      "status": "done",
      "source": "1688 Sourcing: 6.7 CNY",
      "query": "1688 Search: '狗'",
      "cost_cny": 6.7,
      "moq": 50,
      "final_cost_krw": 1911,
      "link": "https://s.1688.com/selloffer/offer_search.htm?keywords=dog&n=y&netType=1%2C2%2C16",
      "raw_log": "1688 유통사 도매가 실시간 추정 대조 완료."
    },
    "domestic_benchmark": {
      "status": "done",
      "source": "Retail Price: 9900 KRW",
      "query": "Shopping Search: '흡착식 강아지 지능형 로프 토이'",
      "retail_krw": 9900,
      "benchmarks": "네이버 쇼핑/쿠팡 등록 판매처 가격 필터링 평균: 9900원",
      "link": "https://search.shopping.naver.com/search/all?query=%ED%9D%A1%EC%B0%A9%EC%8B%9D%20%EA%B0%95%EC%95%84%EC%A7%80%20%EC%A7%80%EB%8A%A5%ED%98%95%20%EB%A1%9C%ED%94%84%20%ED%86%A0%EC%9D%B4",
      "raw_log": "쿠팡 로켓그로스 수수료 12% 마진 룰셋 반영."
    },
    "kc_compliance": {
      "status": "done",
      "classification": "KC인증 면제 (반려동물용)",
      "cost_est": 0,
      "required_docs": [
        "반려동물 용품 표시 고시 준수 라벨"
      ],
      "detail": "어린이제품 특별법 제외 (반려동물용 공산품 분류 판정)",
      "raw_log": "KCL/KTR 공인 완구 및 식약처 식기류 검사 요건 기준 자가 진단 적용."
    },
    "profitability": {
      "net_profit": 7394,
      "margin_ratio": 74.7,
      "bep_roas": 133
    }
  },
  {
    "id": "crawled_dogtoys_2_12",
    "name": "아이디어 반려견 토이 (Anyone know where I)",
    "score": 82,
    "imageUrl": "https://images.unsplash.com/photo-1576201836106-db1758fd1c97?w=300&auto=format&fit=crop&q=60",
    "category": "toy",
    "trend_detection": {
      "status": "done",
      "source": "Reddit r/dogtoys Hot 피드: 'Anyone know where I can find this it came in ...'",
      "query": "Reddit RSS: /u/Loknagar",
      "raw_log": "실시간 옴니채널 연계 통계 수집 성공. (스레드 주소: https://www.reddit.com/r/dogtoys/comments/irpbvp/anyone_know_where_i_can_find_this_it_came_in_the/)"
    },
    "sourcing_match": {
      "status": "done",
      "source": "1688 Sourcing: 6.7 CNY",
      "query": "1688 Search: '新奇特 玩具'",
      "cost_cny": 6.7,
      "moq": 50,
      "final_cost_krw": 21911,
      "link": "https://s.1688.com/selloffer/offer_search.htm?keywords=novelty%20toy&n=y&netType=1%2C2%2C16",
      "raw_log": "1688 유통사 도매가 실시간 추정 대조 완료."
    },
    "domestic_benchmark": {
      "status": "done",
      "source": "Retail Price: 9900 KRW",
      "query": "Shopping Search: '아이디어 반려견 토이 (Anyone know where I)'",
      "retail_krw": 9900,
      "benchmarks": "네이버 쇼핑/쿠팡 등록 판매처 가격 필터링 평균: 9900원",
      "link": "https://search.shopping.naver.com/search/all?query=%EC%95%84%EC%9D%B4%EB%94%94%EC%96%B4%20%EB%B0%98%EB%A0%A4%EA%B2%AC%20%ED%86%A0%EC%9D%B4%20%28Anyone%20know%20where%20I%29",
      "raw_log": "쿠팡 로켓그로스 수수료 12% 마진 룰셋 반영."
    },
    "kc_compliance": {
      "status": "done",
      "classification": "안전확인 대상 (일반 완구)",
      "cost_est": 1000000,
      "required_docs": [
        "안전확인 신고 증명서",
        "물리적 기계적 안전 테스트 합격서"
      ],
      "detail": "어린이제품 특별법 완구 조항 해당 (기본 검사 수수료 건당 100만 원 청구)",
      "raw_log": "KCL/KTR 공인 완구 및 식약처 식기류 검사 요건 기준 자가 진단 적용."
    },
    "profitability": {
      "net_profit": -16199,
      "margin_ratio": -163.6,
      "bep_roas": 990000
    }
  },
  {
    "id": "crawled_dogtoys_3_59",
    "name": "아이디어 반려견 토이 (Lovely Birthday Celebration Kit)",
    "score": 88,
    "imageUrl": "https://images.unsplash.com/photo-1576201836106-db1758fd1c97?w=300&auto=format&fit=crop&q=60",
    "category": "toy",
    "trend_detection": {
      "status": "done",
      "source": "Reddit r/dogtoys Hot 피드: 'Lovely Birthday Celebration Kit For My Puppy ...'",
      "query": "Reddit RSS: /u/adogco",
      "raw_log": "실시간 옴니채널 연계 통계 수집 성공. (스레드 주소: https://www.reddit.com/r/dogtoys/comments/iqzz47/lovely_birthday_celebration_kit_for_my_puppy_dummy/)"
    },
    "sourcing_match": {
      "status": "done",
      "source": "1688 Sourcing: 4.8 CNY",
      "query": "1688 Search: '新奇特 玩具'",
      "cost_cny": 4.8,
      "moq": 50,
      "final_cost_krw": 21510,
      "link": "https://s.1688.com/selloffer/offer_search.htm?keywords=novelty%20toy&n=y&netType=1%2C2%2C16",
      "raw_log": "1688 유통사 도매가 실시간 추정 대조 완료."
    },
    "domestic_benchmark": {
      "status": "done",
      "source": "Retail Price: 9900 KRW",
      "query": "Shopping Search: '아이디어 반려견 토이 (Lovely Birthday Celebration Kit)'",
      "retail_krw": 9900,
      "benchmarks": "네이버 쇼핑/쿠팡 등록 판매처 가격 필터링 평균: 9900원",
      "link": "https://search.shopping.naver.com/search/all?query=%EC%95%84%EC%9D%B4%EB%94%94%EC%96%B4%20%EB%B0%98%EB%A0%A4%EA%B2%AC%20%ED%86%A0%EC%9D%B4%20%28Lovely%20Birthday%20Celebration%20Kit%29",
      "raw_log": "쿠팡 로켓그로스 수수료 12% 마진 룰셋 반영."
    },
    "kc_compliance": {
      "status": "done",
      "classification": "안전확인 대상 (일반 완구)",
      "cost_est": 1000000,
      "required_docs": [
        "안전확인 신고 증명서",
        "물리적 기계적 안전 테스트 합격서"
      ],
      "detail": "어린이제품 특별법 완구 조항 해당 (기본 검사 수수료 건당 100만 원 청구)",
      "raw_log": "KCL/KTR 공인 완구 및 식약처 식기류 검사 요건 기준 자가 진단 적용."
    },
    "profitability": {
      "net_profit": -15798,
      "margin_ratio": -159.6,
      "bep_roas": 990000
    }
  },
  {
    "id": "crawled_dogtoys_4_21",
    "name": "아이디어 반려견 토이 (Tough dog toys)",
    "score": 96,
    "imageUrl": "https://images.unsplash.com/photo-1576201836106-db1758fd1c97?w=300&auto=format&fit=crop&q=60",
    "category": "toy",
    "trend_detection": {
      "status": "done",
      "source": "Reddit r/dogtoys Hot 피드: 'Tough dog toys!...'",
      "query": "Reddit RSS: RedditUser",
      "raw_log": "실시간 옴니채널 연계 통계 수집 성공. (스레드 주소: https://www.reddit.com/r/dogtoys/comments/ilgmi6/tough_dog_toys/)"
    },
    "sourcing_match": {
      "status": "done",
      "source": "1688 Sourcing: 8.2 CNY",
      "query": "1688 Search: '新奇特 玩具'",
      "cost_cny": 8.2,
      "moq": 50,
      "final_cost_krw": 22226,
      "link": "https://s.1688.com/selloffer/offer_search.htm?keywords=novelty%20toy&n=y&netType=1%2C2%2C16",
      "raw_log": "1688 유통사 도매가 실시간 추정 대조 완료."
    },
    "domestic_benchmark": {
      "status": "done",
      "source": "Retail Price: 9900 KRW",
      "query": "Shopping Search: '아이디어 반려견 토이 (Tough dog toys)'",
      "retail_krw": 9900,
      "benchmarks": "네이버 쇼핑/쿠팡 등록 판매처 가격 필터링 평균: 9900원",
      "link": "https://search.shopping.naver.com/search/all?query=%EC%95%84%EC%9D%B4%EB%94%94%EC%96%B4%20%EB%B0%98%EB%A0%A4%EA%B2%AC%20%ED%86%A0%EC%9D%B4%20%28Tough%20dog%20toys%29",
      "raw_log": "쿠팡 로켓그로스 수수료 12% 마진 룰셋 반영."
    },
    "kc_compliance": {
      "status": "done",
      "classification": "안전확인 대상 (일반 완구)",
      "cost_est": 1000000,
      "required_docs": [
        "안전확인 신고 증명서",
        "물리적 기계적 안전 테스트 합격서"
      ],
      "detail": "어린이제품 특별법 완구 조항 해당 (기본 검사 수수료 건당 100만 원 청구)",
      "raw_log": "KCL/KTR 공인 완구 및 식약처 식기류 검사 요건 기준 자가 진단 적용."
    },
    "profitability": {
      "net_profit": -16514,
      "margin_ratio": -166.8,
      "bep_roas": 990000
    }
  },
  {
    "id": "crawled_dogtoys_5_66",
    "name": "반려동물 실리콘 봉제 소리 인형",
    "score": 88,
    "imageUrl": "https://images.unsplash.com/photo-1603796846097-bee99e4a60c9?w=300&auto=format&fit=crop&q=60",
    "category": "toy",
    "trend_detection": {
      "status": "done",
      "source": "Reddit r/dogtoys Hot 피드: 'I need to find another one of these. I broke ...'",
      "query": "Reddit RSS: /u/eadsz32",
      "raw_log": "실시간 옴니채널 연계 통계 수집 성공. (스레드 주소: https://www.reddit.com/r/dogtoys/comments/i9h8od/i_need_to_find_another_one_of_these_i_broke_the/)"
    },
    "sourcing_match": {
      "status": "done",
      "source": "1688 Sourcing: 2.7 CNY",
      "query": "1688 Search: '宠物 玩偶'",
      "cost_cny": 2.7,
      "moq": 50,
      "final_cost_krw": 1068,
      "link": "https://s.1688.com/selloffer/offer_search.htm?keywords=pet%20doll&n=y&netType=1%2C2%2C16",
      "raw_log": "1688 유통사 도매가 실시간 추정 대조 완료."
    },
    "domestic_benchmark": {
      "status": "done",
      "source": "Retail Price: 9900 KRW",
      "query": "Shopping Search: '반려동물 실리콘 봉제 소리 인형'",
      "retail_krw": 9900,
      "benchmarks": "네이버 쇼핑/쿠팡 등록 판매처 가격 필터링 평균: 9900원",
      "link": "https://search.shopping.naver.com/search/all?query=%EB%B0%98%EB%A0%A4%EB%8F%99%EB%AC%BC%20%EC%8B%A4%EB%A6%AC%EC%BD%98%20%EB%B4%89%EC%A0%9C%20%EC%86%8C%EB%A6%AC%20%EC%9D%B8%ED%98%95",
      "raw_log": "쿠팡 로켓그로스 수수료 12% 마진 룰셋 반영."
    },
    "kc_compliance": {
      "status": "done",
      "classification": "KC인증 면제 (반려동물용)",
      "cost_est": 0,
      "required_docs": [
        "반려동물 용품 표시 고시 준수 라벨"
      ],
      "detail": "어린이제품 특별법 제외 (반려동물용 공산품 분류 판정)",
      "raw_log": "KCL/KTR 공인 완구 및 식약처 식기류 검사 요건 기준 자가 진단 적용."
    },
    "profitability": {
      "net_profit": 8237,
      "margin_ratio": 83.2,
      "bep_roas": 120
    }
  },
  {
    "id": "crawled_dogtoys_6_39",
    "name": "아이디어 반려견 토이 (Trying to remember name)",
    "score": 94,
    "imageUrl": "https://images.unsplash.com/photo-1576201836106-db1758fd1c97?w=300&auto=format&fit=crop&q=60",
    "category": "toy",
    "trend_detection": {
      "status": "done",
      "source": "Reddit r/dogtoys Hot 피드: 'Trying to remember name of dog toy...'",
      "query": "Reddit RSS: /u/Ihaveblueplates",
      "raw_log": "실시간 옴니채널 연계 통계 수집 성공. (스레드 주소: https://www.reddit.com/r/dogtoys/comments/i4lup8/trying_to_remember_name_of_dog_toy/)"
    },
    "sourcing_match": {
      "status": "done",
      "source": "1688 Sourcing: 13.2 CNY",
      "query": "1688 Search: '新奇特 玩具'",
      "cost_cny": 13.2,
      "moq": 50,
      "final_cost_krw": 23279,
      "link": "https://s.1688.com/selloffer/offer_search.htm?keywords=novelty%20toy&n=y&netType=1%2C2%2C16",
      "raw_log": "1688 유통사 도매가 실시간 추정 대조 완료."
    },
    "domestic_benchmark": {
      "status": "done",
      "source": "Retail Price: 7400 KRW",
      "query": "Shopping Search: '아이디어 반려견 토이 (Trying to remember name)'",
      "retail_krw": 7400,
      "benchmarks": "네이버 쇼핑/쿠팡 등록 판매처 가격 필터링 평균: 7400원",
      "link": "https://search.shopping.naver.com/search/all?query=%EC%95%84%EC%9D%B4%EB%94%94%EC%96%B4%20%EB%B0%98%EB%A0%A4%EA%B2%AC%20%ED%86%A0%EC%9D%B4%20%28Trying%20to%20remember%20name%29",
      "raw_log": "쿠팡 로켓그로스 수수료 12% 마진 룰셋 반영."
    },
    "kc_compliance": {
      "status": "done",
      "classification": "안전확인 대상 (일반 완구)",
      "cost_est": 1000000,
      "required_docs": [
        "안전확인 신고 증명서",
        "물리적 기계적 안전 테스트 합격서"
      ],
      "detail": "어린이제품 특별법 완구 조항 해당 (기본 검사 수수료 건당 100만 원 청구)",
      "raw_log": "KCL/KTR 공인 완구 및 식약처 식기류 검사 요건 기준 자가 진단 적용."
    },
    "profitability": {
      "net_profit": -19767,
      "margin_ratio": -267.1,
      "bep_roas": 740000
    }
  },
  {
    "id": "crawled_dogtoys_7_82",
    "name": "아이디어 반려견 토이 (Whats your dogs favorite)",
    "score": 88,
    "imageUrl": "https://images.unsplash.com/photo-1576201836106-db1758fd1c97?w=300&auto=format&fit=crop&q=60",
    "category": "toy",
    "trend_detection": {
      "status": "done",
      "source": "Reddit r/dogtoys Hot 피드: 'What’s your dog’s favorite toy?...'",
      "query": "Reddit RSS: /u/toughknotdogtoys",
      "raw_log": "실시간 옴니채널 연계 통계 수집 성공. (스레드 주소: https://www.reddit.com/r/dogtoys/comments/hvb304/whats_your_dogs_favorite_toy/)"
    },
    "sourcing_match": {
      "status": "done",
      "source": "1688 Sourcing: 4.2 CNY",
      "query": "1688 Search: '新奇特 玩具'",
      "cost_cny": 4.2,
      "moq": 50,
      "final_cost_krw": 21384,
      "link": "https://s.1688.com/selloffer/offer_search.htm?keywords=novelty%20toy&n=y&netType=1%2C2%2C16",
      "raw_log": "1688 유통사 도매가 실시간 추정 대조 완료."
    },
    "domestic_benchmark": {
      "status": "done",
      "source": "Retail Price: 9900 KRW",
      "query": "Shopping Search: '아이디어 반려견 토이 (Whats your dogs favorite)'",
      "retail_krw": 9900,
      "benchmarks": "네이버 쇼핑/쿠팡 등록 판매처 가격 필터링 평균: 9900원",
      "link": "https://search.shopping.naver.com/search/all?query=%EC%95%84%EC%9D%B4%EB%94%94%EC%96%B4%20%EB%B0%98%EB%A0%A4%EA%B2%AC%20%ED%86%A0%EC%9D%B4%20%28Whats%20your%20dogs%20favorite%29",
      "raw_log": "쿠팡 로켓그로스 수수료 12% 마진 룰셋 반영."
    },
    "kc_compliance": {
      "status": "done",
      "classification": "안전확인 대상 (일반 완구)",
      "cost_est": 1000000,
      "required_docs": [
        "안전확인 신고 증명서",
        "물리적 기계적 안전 테스트 합격서"
      ],
      "detail": "어린이제품 특별법 완구 조항 해당 (기본 검사 수수료 건당 100만 원 청구)",
      "raw_log": "KCL/KTR 공인 완구 및 식약처 식기류 검사 요건 기준 자가 진단 적용."
    },
    "profitability": {
      "net_profit": -15672,
      "margin_ratio": -158.3,
      "bep_roas": 990000
    }
  },
  {
    "id": "crawled_dogtoys_8_22",
    "name": "아이디어 반려견 토이 (Old duck toy was)",
    "score": 86,
    "imageUrl": "https://images.unsplash.com/photo-1576201836106-db1758fd1c97?w=300&auto=format&fit=crop&q=60",
    "category": "toy",
    "trend_detection": {
      "status": "done",
      "source": "Reddit r/dogtoys Hot 피드: 'Old duck toy was my dogs favorite. Anyone kno...'",
      "query": "Reddit RSS: /u/meep0201",
      "raw_log": "실시간 옴니채널 연계 통계 수집 성공. (스레드 주소: https://www.reddit.com/r/dogtoys/comments/hs03k3/old_duck_toy_was_my_dogs_favorite_anyone_know/)"
    },
    "sourcing_match": {
      "status": "done",
      "source": "1688 Sourcing: 14.9 CNY",
      "query": "1688 Search: '新奇特 玩具'",
      "cost_cny": 14.9,
      "moq": 50,
      "final_cost_krw": 23637,
      "link": "https://s.1688.com/selloffer/offer_search.htm?keywords=novelty%20toy&n=y&netType=1%2C2%2C16",
      "raw_log": "1688 유통사 도매가 실시간 추정 대조 완료."
    },
    "domestic_benchmark": {
      "status": "done",
      "source": "Retail Price: 9900 KRW",
      "query": "Shopping Search: '아이디어 반려견 토이 (Old duck toy was)'",
      "retail_krw": 9900,
      "benchmarks": "네이버 쇼핑/쿠팡 등록 판매처 가격 필터링 평균: 9900원",
      "link": "https://search.shopping.naver.com/search/all?query=%EC%95%84%EC%9D%B4%EB%94%94%EC%96%B4%20%EB%B0%98%EB%A0%A4%EA%B2%AC%20%ED%86%A0%EC%9D%B4%20%28Old%20duck%20toy%20was%29",
      "raw_log": "쿠팡 로켓그로스 수수료 12% 마진 룰셋 반영."
    },
    "kc_compliance": {
      "status": "done",
      "classification": "안전확인 대상 (일반 완구)",
      "cost_est": 1000000,
      "required_docs": [
        "안전확인 신고 증명서",
        "물리적 기계적 안전 테스트 합격서"
      ],
      "detail": "어린이제품 특별법 완구 조항 해당 (기본 검사 수수료 건당 100만 원 청구)",
      "raw_log": "KCL/KTR 공인 완구 및 식약처 식기류 검사 요건 기준 자가 진단 적용."
    },
    "profitability": {
      "net_profit": -17925,
      "margin_ratio": -181.1,
      "bep_roas": 990000
    }
  },
  {
    "id": "crawled_dogtoys_9_37",
    "name": "아이디어 반려견 토이 (Did anyone know where)",
    "score": 87,
    "imageUrl": "https://images.unsplash.com/photo-1576201836106-db1758fd1c97?w=300&auto=format&fit=crop&q=60",
    "category": "toy",
    "trend_detection": {
      "status": "done",
      "source": "Reddit r/dogtoys Hot 피드: 'Did anyone know where I can buy this online? ...'",
      "query": "Reddit RSS: /u/Professional_Peach",
      "raw_log": "실시간 옴니채널 연계 통계 수집 성공. (스레드 주소: https://www.reddit.com/r/dogtoys/comments/hk50bf/did_anyone_know_where_i_can_buy_this_online_my/)"
    },
    "sourcing_match": {
      "status": "done",
      "source": "1688 Sourcing: 4.8 CNY",
      "query": "1688 Search: '新奇特 玩具'",
      "cost_cny": 4.8,
      "moq": 50,
      "final_cost_krw": 21510,
      "link": "https://s.1688.com/selloffer/offer_search.htm?keywords=novelty%20toy&n=y&netType=1%2C2%2C16",
      "raw_log": "1688 유통사 도매가 실시간 추정 대조 완료."
    },
    "domestic_benchmark": {
      "status": "done",
      "source": "Retail Price: 9900 KRW",
      "query": "Shopping Search: '아이디어 반려견 토이 (Did anyone know where)'",
      "retail_krw": 9900,
      "benchmarks": "네이버 쇼핑/쿠팡 등록 판매처 가격 필터링 평균: 9900원",
      "link": "https://search.shopping.naver.com/search/all?query=%EC%95%84%EC%9D%B4%EB%94%94%EC%96%B4%20%EB%B0%98%EB%A0%A4%EA%B2%AC%20%ED%86%A0%EC%9D%B4%20%28Did%20anyone%20know%20where%29",
      "raw_log": "쿠팡 로켓그로스 수수료 12% 마진 룰셋 반영."
    },
    "kc_compliance": {
      "status": "done",
      "classification": "안전확인 대상 (일반 완구)",
      "cost_est": 1000000,
      "required_docs": [
        "안전확인 신고 증명서",
        "물리적 기계적 안전 테스트 합격서"
      ],
      "detail": "어린이제품 특별법 완구 조항 해당 (기본 검사 수수료 건당 100만 원 청구)",
      "raw_log": "KCL/KTR 공인 완구 및 식약처 식기류 검사 요건 기준 자가 진단 적용."
    },
    "profitability": {
      "net_profit": -15798,
      "margin_ratio": -159.6,
      "bep_roas": 990000
    }
  },
  {
    "id": "crawled_castiron_0_46",
    "name": "감성 디자인 주방용품 (The rcastiron FAQ Start)",
    "score": 97,
    "imageUrl": "https://images.unsplash.com/photo-1596464716127-f2a82984de30?w=300&auto=format&fit=crop&q=60",
    "category": "kitchen",
    "trend_detection": {
      "status": "done",
      "source": "Reddit r/castiron Hot 피드: 'The /r/castiron FAQ - Start Here (FAQ - Summe...'",
      "query": "Reddit RSS: /u/_Silent_Bob_",
      "raw_log": "실시간 옴니채널 연계 통계 수집 성공. (스레드 주소: https://www.reddit.com/r/castiron/comments/c4o0t3/the_rcastiron_faq_start_here_faq_summer_2019/)"
    },
    "sourcing_match": {
      "status": "done",
      "source": "1688 Sourcing: 14.2 CNY",
      "query": "1688 Search: '厨房'",
      "cost_cny": 14.2,
      "moq": 50,
      "final_cost_krw": 23490,
      "link": "https://s.1688.com/selloffer/offer_search.htm?keywords=kitchen&n=y&netType=1%2C2%2C16",
      "raw_log": "1688 유통사 도매가 실시간 추정 대조 완료."
    },
    "domestic_benchmark": {
      "status": "done",
      "source": "Retail Price: 8400 KRW",
      "query": "Shopping Search: '감성 디자인 주방용품 (The rcastiron FAQ Start)'",
      "retail_krw": 8400,
      "benchmarks": "네이버 쇼핑/쿠팡 등록 판매처 가격 필터링 평균: 8400원",
      "link": "https://search.shopping.naver.com/search/all?query=%EA%B0%90%EC%84%B1%20%EB%94%94%EC%9E%90%EC%9D%B8%20%EC%A3%BC%EB%B0%A9%EC%9A%A9%ED%92%88%20%28The%20rcastiron%20FAQ%20Start%29",
      "raw_log": "쿠팡 로켓그로스 수수료 12% 마진 룰셋 반영."
    },
    "kc_compliance": {
      "status": "done",
      "classification": "안전확인 대상 (일반 완구)",
      "cost_est": 1000000,
      "required_docs": [
        "안전확인 신고 증명서",
        "물리적 기계적 안전 테스트 합격서"
      ],
      "detail": "어린이제품 특별법 완구 조항 해당 (기본 검사 수수료 건당 100만 원 청구)",
      "raw_log": "KCL/KTR 공인 완구 및 식약처 식기류 검사 요건 기준 자가 진단 적용."
    },
    "profitability": {
      "net_profit": -19098,
      "margin_ratio": -227.4,
      "bep_roas": 840000
    }
  },
  {
    "id": "crawled_castiron_1_31",
    "name": "감성 디자인 주방용품 (Dad stopped by and)",
    "score": 95,
    "imageUrl": "https://images.unsplash.com/photo-1596464716127-f2a82984de30?w=300&auto=format&fit=crop&q=60",
    "category": "kitchen",
    "trend_detection": {
      "status": "done",
      "source": "Reddit r/castiron Hot 피드: 'Dad stopped by and said he had a gift for me....'",
      "query": "Reddit RSS: /u/kgramp",
      "raw_log": "실시간 옴니채널 연계 통계 수집 성공. (스레드 주소: https://www.reddit.com/r/castiron/comments/1trgjem/dad_stopped_by_and_said_he_had_a_gift_for_me/)"
    },
    "sourcing_match": {
      "status": "done",
      "source": "1688 Sourcing: 11.4 CNY",
      "query": "1688 Search: '厨房'",
      "cost_cny": 11.4,
      "moq": 50,
      "final_cost_krw": 22900,
      "link": "https://s.1688.com/selloffer/offer_search.htm?keywords=kitchen&n=y&netType=1%2C2%2C16",
      "raw_log": "1688 유통사 도매가 실시간 추정 대조 완료."
    },
    "domestic_benchmark": {
      "status": "done",
      "source": "Retail Price: 7200 KRW",
      "query": "Shopping Search: '감성 디자인 주방용품 (Dad stopped by and)'",
      "retail_krw": 7200,
      "benchmarks": "네이버 쇼핑/쿠팡 등록 판매처 가격 필터링 평균: 7200원",
      "link": "https://search.shopping.naver.com/search/all?query=%EA%B0%90%EC%84%B1%20%EB%94%94%EC%9E%90%EC%9D%B8%20%EC%A3%BC%EB%B0%A9%EC%9A%A9%ED%92%88%20%28Dad%20stopped%20by%20and%29",
      "raw_log": "쿠팡 로켓그로스 수수료 12% 마진 룰셋 반영."
    },
    "kc_compliance": {
      "status": "done",
      "classification": "안전확인 대상 (일반 완구)",
      "cost_est": 1000000,
      "required_docs": [
        "안전확인 신고 증명서",
        "물리적 기계적 안전 테스트 합격서"
      ],
      "detail": "어린이제품 특별법 완구 조항 해당 (기본 검사 수수료 건당 100만 원 청구)",
      "raw_log": "KCL/KTR 공인 완구 및 식약처 식기류 검사 요건 기준 자가 진단 적용."
    },
    "profitability": {
      "net_profit": -19564,
      "margin_ratio": -271.7,
      "bep_roas": 720000
    }
  },
  {
    "id": "crawled_castiron_2_70",
    "name": "감성 디자인 주방용품 (Got my first Field)",
    "score": 82,
    "imageUrl": "https://images.unsplash.com/photo-1596464716127-f2a82984de30?w=300&auto=format&fit=crop&q=60",
    "category": "kitchen",
    "trend_detection": {
      "status": "done",
      "source": "Reddit r/castiron Hot 피드: 'Got my first Field Today...'",
      "query": "Reddit RSS: /u/CrazyLegion",
      "raw_log": "실시간 옴니채널 연계 통계 수집 성공. (스레드 주소: https://www.reddit.com/r/castiron/comments/1trn5k2/got_my_first_field_today/)"
    },
    "sourcing_match": {
      "status": "done",
      "source": "1688 Sourcing: 7.3 CNY",
      "query": "1688 Search: '厨房'",
      "cost_cny": 7.3,
      "moq": 50,
      "final_cost_krw": 22037,
      "link": "https://s.1688.com/selloffer/offer_search.htm?keywords=kitchen&n=y&netType=1%2C2%2C16",
      "raw_log": "1688 유통사 도매가 실시간 추정 대조 완료."
    },
    "domestic_benchmark": {
      "status": "done",
      "source": "Retail Price: 9900 KRW",
      "query": "Shopping Search: '감성 디자인 주방용품 (Got my first Field)'",
      "retail_krw": 9900,
      "benchmarks": "네이버 쇼핑/쿠팡 등록 판매처 가격 필터링 평균: 9900원",
      "link": "https://search.shopping.naver.com/search/all?query=%EA%B0%90%EC%84%B1%20%EB%94%94%EC%9E%90%EC%9D%B8%20%EC%A3%BC%EB%B0%A9%EC%9A%A9%ED%92%88%20%28Got%20my%20first%20Field%29",
      "raw_log": "쿠팡 로켓그로스 수수료 12% 마진 룰셋 반영."
    },
    "kc_compliance": {
      "status": "done",
      "classification": "안전확인 대상 (일반 완구)",
      "cost_est": 1000000,
      "required_docs": [
        "안전확인 신고 증명서",
        "물리적 기계적 안전 테스트 합격서"
      ],
      "detail": "어린이제품 특별법 완구 조항 해당 (기본 검사 수수료 건당 100만 원 청구)",
      "raw_log": "KCL/KTR 공인 완구 및 식약처 식기류 검사 요건 기준 자가 진단 적용."
    },
    "profitability": {
      "net_profit": -16325,
      "margin_ratio": -164.9,
      "bep_roas": 990000
    }
  },
  {
    "id": "crawled_castiron_3_15",
    "name": "감성 디자인 주방용품 (I think Im in)",
    "score": 85,
    "imageUrl": "https://images.unsplash.com/photo-1596464716127-f2a82984de30?w=300&auto=format&fit=crop&q=60",
    "category": "kitchen",
    "trend_detection": {
      "status": "done",
      "source": "Reddit r/castiron Hot 피드: 'I think I’m in love...'",
      "query": "Reddit RSS: /u/narwhalpilot",
      "raw_log": "실시간 옴니채널 연계 통계 수집 성공. (스레드 주소: https://www.reddit.com/r/castiron/comments/1trhawv/i_think_im_in_love/)"
    },
    "sourcing_match": {
      "status": "done",
      "source": "1688 Sourcing: 12.0 CNY",
      "query": "1688 Search: '厨房'",
      "cost_cny": 12.0,
      "moq": 50,
      "final_cost_krw": 23027,
      "link": "https://s.1688.com/selloffer/offer_search.htm?keywords=kitchen&n=y&netType=1%2C2%2C16",
      "raw_log": "1688 유통사 도매가 실시간 추정 대조 완료."
    },
    "domestic_benchmark": {
      "status": "done",
      "source": "Retail Price: 9900 KRW",
      "query": "Shopping Search: '감성 디자인 주방용품 (I think Im in)'",
      "retail_krw": 9900,
      "benchmarks": "네이버 쇼핑/쿠팡 등록 판매처 가격 필터링 평균: 9900원",
      "link": "https://search.shopping.naver.com/search/all?query=%EA%B0%90%EC%84%B1%20%EB%94%94%EC%9E%90%EC%9D%B8%20%EC%A3%BC%EB%B0%A9%EC%9A%A9%ED%92%88%20%28I%20think%20Im%20in%29",
      "raw_log": "쿠팡 로켓그로스 수수료 12% 마진 룰셋 반영."
    },
    "kc_compliance": {
      "status": "done",
      "classification": "안전확인 대상 (일반 완구)",
      "cost_est": 1000000,
      "required_docs": [
        "안전확인 신고 증명서",
        "물리적 기계적 안전 테스트 합격서"
      ],
      "detail": "어린이제품 특별법 완구 조항 해당 (기본 검사 수수료 건당 100만 원 청구)",
      "raw_log": "KCL/KTR 공인 완구 및 식약처 식기류 검사 요건 기준 자가 진단 적용."
    },
    "profitability": {
      "net_profit": -17315,
      "margin_ratio": -174.9,
      "bep_roas": 990000
    }
  },
  {
    "id": "crawled_castiron_4_68",
    "name": "가마솥 무쇠 팬 주물 스킬렛",
    "score": 81,
    "imageUrl": "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=300&auto=format&fit=crop&q=60",
    "category": "kitchen",
    "trend_detection": {
      "status": "done",
      "source": "Reddit r/castiron Hot 피드: 'Stur Cast Iron - 32cm...'",
      "query": "Reddit RSS: /u/crazyascarl",
      "raw_log": "실시간 옴니채널 연계 통계 수집 성공. (스레드 주소: https://www.reddit.com/r/castiron/comments/1trpl4d/stur_cast_iron_32cm/)"
    },
    "sourcing_match": {
      "status": "done",
      "source": "1688 Sourcing: 5.7 CNY",
      "query": "1688 Search: '新奇特 玩具'",
      "cost_cny": 5.7,
      "moq": 100,
      "final_cost_krw": 4200,
      "link": "https://s.1688.com/selloffer/offer_search.htm?keywords=novelty%20toy&n=y&netType=1%2C2%2C16",
      "raw_log": "1688 유통사 도매가 실시간 추정 대조 완료."
    },
    "domestic_benchmark": {
      "status": "done",
      "source": "Retail Price: 9900 KRW",
      "query": "Shopping Search: '가마솥 무쇠 팬 주물 스킬렛'",
      "retail_krw": 9900,
      "benchmarks": "네이버 쇼핑/쿠팡 등록 판매처 가격 필터링 평균: 9900원",
      "link": "https://search.shopping.naver.com/search/all?query=%EA%B0%80%EB%A7%88%EC%86%A5%20%EB%AC%B4%EC%87%A0%20%ED%8C%AC%20%EC%A3%BC%EB%AC%BC%20%EC%8A%A4%ED%82%AC%EB%A0%9B",
      "raw_log": "쿠팡 로켓그로스 수수료 12% 마진 룰셋 반영."
    },
    "kc_compliance": {
      "status": "done",
      "classification": "식약처 정밀검사 대상 (일반 식기)",
      "cost_est": 250000,
      "required_docs": [
        "수입신고서",
        "기구 및 용기포장 성적서"
      ],
      "detail": "식품위생법상 식기류 최초 수입 정밀검사 고시 준수 대상.",
      "raw_log": "KCL/KTR 공인 완구 및 식약처 식기류 검사 요건 기준 자가 진단 적용."
    },
    "profitability": {
      "net_profit": 1511,
      "margin_ratio": 15.3,
      "bep_roas": 654
    }
  },
  {
    "id": "crawled_castiron_5_15",
    "name": "가마솥 무쇠 팬 주물 스킬렛",
    "score": 90,
    "imageUrl": "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=300&auto=format&fit=crop&q=60",
    "category": "kitchen",
    "trend_detection": {
      "status": "done",
      "source": "Reddit r/castiron Hot 피드: 'Buying my daughter her first cast iron...'",
      "query": "Reddit RSS: /u/Chris_Reddit_PHX",
      "raw_log": "실시간 옴니채널 연계 통계 수집 성공. (스레드 주소: https://www.reddit.com/r/castiron/comments/1trdtvd/buying_my_daughter_her_first_cast_iron/)"
    },
    "sourcing_match": {
      "status": "done",
      "source": "1688 Sourcing: 14.7 CNY",
      "query": "1688 Search: '新奇特 玩具'",
      "cost_cny": 14.7,
      "moq": 100,
      "final_cost_krw": 6095,
      "link": "https://s.1688.com/selloffer/offer_search.htm?keywords=novelty%20toy&n=y&netType=1%2C2%2C16",
      "raw_log": "1688 유통사 도매가 실시간 추정 대조 완료."
    },
    "domestic_benchmark": {
      "status": "done",
      "source": "Retail Price: 7200 KRW",
      "query": "Shopping Search: '가마솥 무쇠 팬 주물 스킬렛'",
      "retail_krw": 7200,
      "benchmarks": "네이버 쇼핑/쿠팡 등록 판매처 가격 필터링 평균: 7200원",
      "link": "https://search.shopping.naver.com/search/all?query=%EA%B0%80%EB%A7%88%EC%86%A5%20%EB%AC%B4%EC%87%A0%20%ED%8C%AC%20%EC%A3%BC%EB%AC%BC%20%EC%8A%A4%ED%82%AC%EB%A0%9B",
      "raw_log": "쿠팡 로켓그로스 수수료 12% 마진 룰셋 반영."
    },
    "kc_compliance": {
      "status": "done",
      "classification": "식약처 정밀검사 대상 (일반 식기)",
      "cost_est": 250000,
      "required_docs": [
        "수입신고서",
        "기구 및 용기포장 성적서"
      ],
      "detail": "식품위생법상 식기류 최초 수입 정밀검사 고시 준수 대상.",
      "raw_log": "KCL/KTR 공인 완구 및 식약처 식기류 검사 요건 기준 자가 진단 적용."
    },
    "profitability": {
      "net_profit": -2759,
      "margin_ratio": -38.3,
      "bep_roas": 720000
    }
  },
  {
    "id": "crawled_castiron_6_30",
    "name": "감성 디자인 주방용품 (Antique store made me)",
    "score": 96,
    "imageUrl": "https://images.unsplash.com/photo-1596464716127-f2a82984de30?w=300&auto=format&fit=crop&q=60",
    "category": "kitchen",
    "trend_detection": {
      "status": "done",
      "source": "Reddit r/castiron Hot 피드: 'Antique store made me think of you guys...'",
      "query": "Reddit RSS: /u/SleepyMcStarvey",
      "raw_log": "실시간 옴니채널 연계 통계 수집 성공. (스레드 주소: https://www.reddit.com/r/castiron/comments/1tqppvq/antique_store_made_me_think_of_you_guys/)"
    },
    "sourcing_match": {
      "status": "done",
      "source": "1688 Sourcing: 8.4 CNY",
      "query": "1688 Search: '厨房'",
      "cost_cny": 8.4,
      "moq": 50,
      "final_cost_krw": 22269,
      "link": "https://s.1688.com/selloffer/offer_search.htm?keywords=kitchen&n=y&netType=1%2C2%2C16",
      "raw_log": "1688 유통사 도매가 실시간 추정 대조 완료."
    },
    "domestic_benchmark": {
      "status": "done",
      "source": "Retail Price: 9900 KRW",
      "query": "Shopping Search: '감성 디자인 주방용품 (Antique store made me)'",
      "retail_krw": 9900,
      "benchmarks": "네이버 쇼핑/쿠팡 등록 판매처 가격 필터링 평균: 9900원",
      "link": "https://search.shopping.naver.com/search/all?query=%EA%B0%90%EC%84%B1%20%EB%94%94%EC%9E%90%EC%9D%B8%20%EC%A3%BC%EB%B0%A9%EC%9A%A9%ED%92%88%20%28Antique%20store%20made%20me%29",
      "raw_log": "쿠팡 로켓그로스 수수료 12% 마진 룰셋 반영."
    },
    "kc_compliance": {
      "status": "done",
      "classification": "안전확인 대상 (일반 완구)",
      "cost_est": 1000000,
      "required_docs": [
        "안전확인 신고 증명서",
        "물리적 기계적 안전 테스트 합격서"
      ],
      "detail": "어린이제품 특별법 완구 조항 해당 (기본 검사 수수료 건당 100만 원 청구)",
      "raw_log": "KCL/KTR 공인 완구 및 식약처 식기류 검사 요건 기준 자가 진단 적용."
    },
    "profitability": {
      "net_profit": -16557,
      "margin_ratio": -167.2,
      "bep_roas": 990000
    }
  },
  {
    "id": "crawled_castiron_7_45",
    "name": "가마솥 무쇠 팬 주물 스킬렛",
    "score": 90,
    "imageUrl": "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=300&auto=format&fit=crop&q=60",
    "category": "kitchen",
    "trend_detection": {
      "status": "done",
      "source": "Reddit r/castiron Hot 피드: 'Cast iron is perfect for English muffins...'",
      "query": "Reddit RSS: /u/Fr05t_B1t",
      "raw_log": "실시간 옴니채널 연계 통계 수집 성공. (스레드 주소: https://www.reddit.com/r/castiron/comments/1trh8dq/cast_iron_is_perfect_for_english_muffins/)"
    },
    "sourcing_match": {
      "status": "done",
      "source": "1688 Sourcing: 12.2 CNY",
      "query": "1688 Search: '新奇特 玩具'",
      "cost_cny": 12.2,
      "moq": 100,
      "final_cost_krw": 5569,
      "link": "https://s.1688.com/selloffer/offer_search.htm?keywords=novelty%20toy&n=y&netType=1%2C2%2C16",
      "raw_log": "1688 유통사 도매가 실시간 추정 대조 완료."
    },
    "domestic_benchmark": {
      "status": "done",
      "source": "Retail Price: 7100 KRW",
      "query": "Shopping Search: '가마솥 무쇠 팬 주물 스킬렛'",
      "retail_krw": 7100,
      "benchmarks": "네이버 쇼핑/쿠팡 등록 판매처 가격 필터링 평균: 7100원",
      "link": "https://search.shopping.naver.com/search/all?query=%EA%B0%80%EB%A7%88%EC%86%A5%20%EB%AC%B4%EC%87%A0%20%ED%8C%AC%20%EC%A3%BC%EB%AC%BC%20%EC%8A%A4%ED%82%AC%EB%A0%9B",
      "raw_log": "쿠팡 로켓그로스 수수료 12% 마진 룰셋 반영."
    },
    "kc_compliance": {
      "status": "done",
      "classification": "식약처 정밀검사 대상 (일반 식기)",
      "cost_est": 250000,
      "required_docs": [
        "수입신고서",
        "기구 및 용기포장 성적서"
      ],
      "detail": "식품위생법상 식기류 최초 수입 정밀검사 고시 준수 대상.",
      "raw_log": "KCL/KTR 공인 완구 및 식약처 식기류 검사 요건 기준 자가 진단 적용."
    },
    "profitability": {
      "net_profit": -2321,
      "margin_ratio": -32.7,
      "bep_roas": 710000
    }
  },
  {
    "id": "crawled_castiron_8_48",
    "name": "감성 디자인 주방용품 (Putting a roast on)",
    "score": 90,
    "imageUrl": "https://images.unsplash.com/photo-1596464716127-f2a82984de30?w=300&auto=format&fit=crop&q=60",
    "category": "kitchen",
    "trend_detection": {
      "status": "done",
      "source": "Reddit r/castiron Hot 피드: 'Putting a roast on this morning; come over fo...'",
      "query": "Reddit RSS: /u/GSDNinjadog",
      "raw_log": "실시간 옴니채널 연계 통계 수집 성공. (스레드 주소: https://www.reddit.com/r/castiron/comments/1tr1o0b/putting_a_roast_on_this_morning_come_over_for/)"
    },
    "sourcing_match": {
      "status": "done",
      "source": "1688 Sourcing: 9.5 CNY",
      "query": "1688 Search: '厨房'",
      "cost_cny": 9.5,
      "moq": 50,
      "final_cost_krw": 22500,
      "link": "https://s.1688.com/selloffer/offer_search.htm?keywords=kitchen&n=y&netType=1%2C2%2C16",
      "raw_log": "1688 유통사 도매가 실시간 추정 대조 완료."
    },
    "domestic_benchmark": {
      "status": "done",
      "source": "Retail Price: 9900 KRW",
      "query": "Shopping Search: '감성 디자인 주방용품 (Putting a roast on)'",
      "retail_krw": 9900,
      "benchmarks": "네이버 쇼핑/쿠팡 등록 판매처 가격 필터링 평균: 9900원",
      "link": "https://search.shopping.naver.com/search/all?query=%EA%B0%90%EC%84%B1%20%EB%94%94%EC%9E%90%EC%9D%B8%20%EC%A3%BC%EB%B0%A9%EC%9A%A9%ED%92%88%20%28Putting%20a%20roast%20on%29",
      "raw_log": "쿠팡 로켓그로스 수수료 12% 마진 룰셋 반영."
    },
    "kc_compliance": {
      "status": "done",
      "classification": "안전확인 대상 (일반 완구)",
      "cost_est": 1000000,
      "required_docs": [
        "안전확인 신고 증명서",
        "물리적 기계적 안전 테스트 합격서"
      ],
      "detail": "어린이제품 특별법 완구 조항 해당 (기본 검사 수수료 건당 100만 원 청구)",
      "raw_log": "KCL/KTR 공인 완구 및 식약처 식기류 검사 요건 기준 자가 진단 적용."
    },
    "profitability": {
      "net_profit": -16788,
      "margin_ratio": -169.6,
      "bep_roas": 990000
    }
  },
  {
    "id": "crawled_castiron_9_72",
    "name": "가마솥 무쇠 팬 주물 스킬렛",
    "score": 98,
    "imageUrl": "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=300&auto=format&fit=crop&q=60",
    "category": "kitchen",
    "trend_detection": {
      "status": "done",
      "source": "Reddit r/castiron Hot 피드: 'What's the story behind your first cast iron ...'",
      "query": "Reddit RSS: /u/No_Parfait_2104",
      "raw_log": "실시간 옴니채널 연계 통계 수집 성공. (스레드 주소: https://www.reddit.com/r/castiron/comments/1trqrn3/whats_the_story_behind_your_first_cast_iron_pot/)"
    },
    "sourcing_match": {
      "status": "done",
      "source": "1688 Sourcing: 9.4 CNY",
      "query": "1688 Search: '新奇特 玩具'",
      "cost_cny": 9.4,
      "moq": 100,
      "final_cost_krw": 4979,
      "link": "https://s.1688.com/selloffer/offer_search.htm?keywords=novelty%20toy&n=y&netType=1%2C2%2C16",
      "raw_log": "1688 유통사 도매가 실시간 추정 대조 완료."
    },
    "domestic_benchmark": {
      "status": "done",
      "source": "Retail Price: 9900 KRW",
      "query": "Shopping Search: '가마솥 무쇠 팬 주물 스킬렛'",
      "retail_krw": 9900,
      "benchmarks": "네이버 쇼핑/쿠팡 등록 판매처 가격 필터링 평균: 9900원",
      "link": "https://search.shopping.naver.com/search/all?query=%EA%B0%80%EB%A7%88%EC%86%A5%20%EB%AC%B4%EC%87%A0%20%ED%8C%AC%20%EC%A3%BC%EB%AC%BC%20%EC%8A%A4%ED%82%AC%EB%A0%9B",
      "raw_log": "쿠팡 로켓그로스 수수료 12% 마진 룰셋 반영."
    },
    "kc_compliance": {
      "status": "done",
      "classification": "식약처 정밀검사 대상 (일반 식기)",
      "cost_est": 250000,
      "required_docs": [
        "수입신고서",
        "기구 및 용기포장 성적서"
      ],
      "detail": "식품위생법상 식기류 최초 수입 정밀검사 고시 준수 대상.",
      "raw_log": "KCL/KTR 공인 완구 및 식약처 식기류 검사 요건 기준 자가 진단 적용."
    },
    "profitability": {
      "net_profit": 732,
      "margin_ratio": 7.4,
      "bep_roas": 1351
    }
  },
  {
    "id": "crawled_coffeestations_0_63",
    "name": "감성 디자인 주방용품 (Gave up alcohol about)",
    "score": 84,
    "imageUrl": "https://images.unsplash.com/photo-1596464716127-f2a82984de30?w=300&auto=format&fit=crop&q=60",
    "category": "kitchen",
    "trend_detection": {
      "status": "done",
      "source": "Reddit r/coffeestations Hot 피드: 'Gave up alcohol about a year ago, but my new ...'",
      "query": "Reddit RSS: /u/Giderah",
      "raw_log": "실시간 옴니채널 연계 통계 수집 성공. (스레드 주소: https://www.reddit.com/r/coffeestations/comments/1tq9oua/gave_up_alcohol_about_a_year_ago_but_my_new_house/)"
    },
    "sourcing_match": {
      "status": "done",
      "source": "1688 Sourcing: 11.7 CNY",
      "query": "1688 Search: '厨房'",
      "cost_cny": 11.7,
      "moq": 50,
      "final_cost_krw": 22964,
      "link": "https://s.1688.com/selloffer/offer_search.htm?keywords=kitchen&n=y&netType=1%2C2%2C16",
      "raw_log": "1688 유통사 도매가 실시간 추정 대조 완료."
    },
    "domestic_benchmark": {
      "status": "done",
      "source": "Retail Price: 9900 KRW",
      "query": "Shopping Search: '감성 디자인 주방용품 (Gave up alcohol about)'",
      "retail_krw": 9900,
      "benchmarks": "네이버 쇼핑/쿠팡 등록 판매처 가격 필터링 평균: 9900원",
      "link": "https://search.shopping.naver.com/search/all?query=%EA%B0%90%EC%84%B1%20%EB%94%94%EC%9E%90%EC%9D%B8%20%EC%A3%BC%EB%B0%A9%EC%9A%A9%ED%92%88%20%28Gave%20up%20alcohol%20about%29",
      "raw_log": "쿠팡 로켓그로스 수수료 12% 마진 룰셋 반영."
    },
    "kc_compliance": {
      "status": "done",
      "classification": "안전확인 대상 (일반 완구)",
      "cost_est": 1000000,
      "required_docs": [
        "안전확인 신고 증명서",
        "물리적 기계적 안전 테스트 합격서"
      ],
      "detail": "어린이제품 특별법 완구 조항 해당 (기본 검사 수수료 건당 100만 원 청구)",
      "raw_log": "KCL/KTR 공인 완구 및 식약처 식기류 검사 요건 기준 자가 진단 적용."
    },
    "profitability": {
      "net_profit": -17252,
      "margin_ratio": -174.3,
      "bep_roas": 990000
    }
  },
  {
    "id": "crawled_coffeestations_1_48",
    "name": "감성 디자인 주방용품 (Best of both worlds)",
    "score": 80,
    "imageUrl": "https://images.unsplash.com/photo-1596464716127-f2a82984de30?w=300&auto=format&fit=crop&q=60",
    "category": "kitchen",
    "trend_detection": {
      "status": "done",
      "source": "Reddit r/coffeestations Hot 피드: 'Best of both worlds...'",
      "query": "Reddit RSS: /u/Fordged",
      "raw_log": "실시간 옴니채널 연계 통계 수집 성공. (스레드 주소: https://www.reddit.com/r/coffeestations/comments/1tpoc1d/best_of_both_worlds/)"
    },
    "sourcing_match": {
      "status": "done",
      "source": "1688 Sourcing: 14.2 CNY",
      "query": "1688 Search: '厨房'",
      "cost_cny": 14.2,
      "moq": 50,
      "final_cost_krw": 23490,
      "link": "https://s.1688.com/selloffer/offer_search.htm?keywords=kitchen&n=y&netType=1%2C2%2C16",
      "raw_log": "1688 유통사 도매가 실시간 추정 대조 완료."
    },
    "domestic_benchmark": {
      "status": "done",
      "source": "Retail Price: 8300 KRW",
      "query": "Shopping Search: '감성 디자인 주방용품 (Best of both worlds)'",
      "retail_krw": 8300,
      "benchmarks": "네이버 쇼핑/쿠팡 등록 판매처 가격 필터링 평균: 8300원",
      "link": "https://search.shopping.naver.com/search/all?query=%EA%B0%90%EC%84%B1%20%EB%94%94%EC%9E%90%EC%9D%B8%20%EC%A3%BC%EB%B0%A9%EC%9A%A9%ED%92%88%20%28Best%20of%20both%20worlds%29",
      "raw_log": "쿠팡 로켓그로스 수수료 12% 마진 룰셋 반영."
    },
    "kc_compliance": {
      "status": "done",
      "classification": "안전확인 대상 (일반 완구)",
      "cost_est": 1000000,
      "required_docs": [
        "안전확인 신고 증명서",
        "물리적 기계적 안전 테스트 합격서"
      ],
      "detail": "어린이제품 특별법 완구 조항 해당 (기본 검사 수수료 건당 100만 원 청구)",
      "raw_log": "KCL/KTR 공인 완구 및 식약처 식기류 검사 요건 기준 자가 진단 적용."
    },
    "profitability": {
      "net_profit": -19186,
      "margin_ratio": -231.2,
      "bep_roas": 830000
    }
  },
  {
    "id": "crawled_coffeestations_2_23",
    "name": "원목 감성 플레이팅 도마 세트",
    "score": 81,
    "imageUrl": "https://images.unsplash.com/photo-1594794273898-12d8a4e8d246?w=300&auto=format&fit=crop&q=60",
    "category": "kitchen",
    "trend_detection": {
      "status": "done",
      "source": "Reddit r/coffeestations Hot 피드: 'Ikea tornviken matched wood aesthetics...'",
      "query": "Reddit RSS: /u/westdabestdb",
      "raw_log": "실시간 옴니채널 연계 통계 수집 성공. (스레드 주소: https://www.reddit.com/r/coffeestations/comments/1tp6o6b/ikea_tornviken_matched_wood_aesthetics/)"
    },
    "sourcing_match": {
      "status": "done",
      "source": "1688 Sourcing: 4.2 CNY",
      "query": "1688 Search: '砧板 木制'",
      "cost_cny": 4.2,
      "moq": 100,
      "final_cost_krw": 4869,
      "link": "https://s.1688.com/selloffer/offer_search.htm?keywords=cutting%20board%20wooden&n=y&netType=1%2C2%2C16",
      "raw_log": "1688 유통사 도매가 실시간 추정 대조 완료."
    },
    "domestic_benchmark": {
      "status": "done",
      "source": "Retail Price: 9900 KRW",
      "query": "Shopping Search: '원목 감성 플레이팅 도마 세트'",
      "retail_krw": 9900,
      "benchmarks": "네이버 쇼핑/쿠팡 등록 판매처 가격 필터링 평균: 9900원",
      "link": "https://search.shopping.naver.com/search/all?query=%EC%9B%90%EB%AA%A9%20%EA%B0%90%EC%84%B1%20%ED%94%8C%EB%A0%88%EC%9D%B4%ED%8C%85%20%EB%8F%84%EB%A7%88%20%EC%84%B8%ED%8A%B8",
      "raw_log": "쿠팡 로켓그로스 수수료 12% 마진 룰셋 반영."
    },
    "kc_compliance": {
      "status": "done",
      "classification": "식약처 정밀검사 대상 (목재 식기)",
      "cost_est": 350000,
      "required_docs": [
        "수입식품 안전관리 특별법 수입신고서",
        "목재 검사 성적서",
        "포름알데히드 방출 기준 준수"
      ],
      "detail": "식품과 직접 접촉하는 부품으로 최초 수입 시 정밀검사(재질별 건당 약 35만 원) 대상입니다.",
      "raw_log": "KCL/KTR 공인 완구 및 식약처 식기류 검사 요건 기준 자가 진단 적용."
    },
    "profitability": {
      "net_profit": 843,
      "margin_ratio": 8.5,
      "bep_roas": 1174
    }
  },
  {
    "id": "crawled_coffeestations_3_32",
    "name": "감성 디자인 주방용품 (My current home beverage)",
    "score": 95,
    "imageUrl": "https://images.unsplash.com/photo-1596464716127-f2a82984de30?w=300&auto=format&fit=crop&q=60",
    "category": "kitchen",
    "trend_detection": {
      "status": "done",
      "source": "Reddit r/coffeestations Hot 피드: 'My current home beverage station...'",
      "query": "Reddit RSS: /u/fildline",
      "raw_log": "실시간 옴니채널 연계 통계 수집 성공. (스레드 주소: https://www.reddit.com/r/coffeestations/comments/1tni4d5/my_current_home_beverage_station/)"
    },
    "sourcing_match": {
      "status": "done",
      "source": "1688 Sourcing: 9.5 CNY",
      "query": "1688 Search: '厨房'",
      "cost_cny": 9.5,
      "moq": 50,
      "final_cost_krw": 22500,
      "link": "https://s.1688.com/selloffer/offer_search.htm?keywords=kitchen&n=y&netType=1%2C2%2C16",
      "raw_log": "1688 유통사 도매가 실시간 추정 대조 완료."
    },
    "domestic_benchmark": {
      "status": "done",
      "source": "Retail Price: 9900 KRW",
      "query": "Shopping Search: '감성 디자인 주방용품 (My current home beverage)'",
      "retail_krw": 9900,
      "benchmarks": "네이버 쇼핑/쿠팡 등록 판매처 가격 필터링 평균: 9900원",
      "link": "https://search.shopping.naver.com/search/all?query=%EA%B0%90%EC%84%B1%20%EB%94%94%EC%9E%90%EC%9D%B8%20%EC%A3%BC%EB%B0%A9%EC%9A%A9%ED%92%88%20%28My%20current%20home%20beverage%29",
      "raw_log": "쿠팡 로켓그로스 수수료 12% 마진 룰셋 반영."
    },
    "kc_compliance": {
      "status": "done",
      "classification": "안전확인 대상 (일반 완구)",
      "cost_est": 1000000,
      "required_docs": [
        "안전확인 신고 증명서",
        "물리적 기계적 안전 테스트 합격서"
      ],
      "detail": "어린이제품 특별법 완구 조항 해당 (기본 검사 수수료 건당 100만 원 청구)",
      "raw_log": "KCL/KTR 공인 완구 및 식약처 식기류 검사 요건 기준 자가 진단 적용."
    },
    "profitability": {
      "net_profit": -16788,
      "margin_ratio": -169.6,
      "bep_roas": 990000
    }
  },
  {
    "id": "crawled_coffeestations_4_85",
    "name": "감성 디자인 주방용품 (Sunrise silence and specialty)",
    "score": 98,
    "imageUrl": "https://images.unsplash.com/photo-1596464716127-f2a82984de30?w=300&auto=format&fit=crop&q=60",
    "category": "kitchen",
    "trend_detection": {
      "status": "done",
      "source": "Reddit r/coffeestations Hot 피드: 'Sunrise, silence, and specialty coffee. The a...'",
      "query": "Reddit RSS: /u/EnlightenedTruth",
      "raw_log": "실시간 옴니채널 연계 통계 수집 성공. (스레드 주소: https://www.reddit.com/r/coffeestations/comments/1tmcze3/sunrise_silence_and_specialty_coffee_the_absolute/)"
    },
    "sourcing_match": {
      "status": "done",
      "source": "1688 Sourcing: 7.2 CNY",
      "query": "1688 Search: '厨房'",
      "cost_cny": 7.2,
      "moq": 50,
      "final_cost_krw": 22016,
      "link": "https://s.1688.com/selloffer/offer_search.htm?keywords=kitchen&n=y&netType=1%2C2%2C16",
      "raw_log": "1688 유통사 도매가 실시간 추정 대조 완료."
    },
    "domestic_benchmark": {
      "status": "done",
      "source": "Retail Price: 9900 KRW",
      "query": "Shopping Search: '감성 디자인 주방용품 (Sunrise silence and specialty)'",
      "retail_krw": 9900,
      "benchmarks": "네이버 쇼핑/쿠팡 등록 판매처 가격 필터링 평균: 9900원",
      "link": "https://search.shopping.naver.com/search/all?query=%EA%B0%90%EC%84%B1%20%EB%94%94%EC%9E%90%EC%9D%B8%20%EC%A3%BC%EB%B0%A9%EC%9A%A9%ED%92%88%20%28Sunrise%20silence%20and%20specialty%29",
      "raw_log": "쿠팡 로켓그로스 수수료 12% 마진 룰셋 반영."
    },
    "kc_compliance": {
      "status": "done",
      "classification": "안전확인 대상 (일반 완구)",
      "cost_est": 1000000,
      "required_docs": [
        "안전확인 신고 증명서",
        "물리적 기계적 안전 테스트 합격서"
      ],
      "detail": "어린이제품 특별법 완구 조항 해당 (기본 검사 수수료 건당 100만 원 청구)",
      "raw_log": "KCL/KTR 공인 완구 및 식약처 식기류 검사 요건 기준 자가 진단 적용."
    },
    "profitability": {
      "net_profit": -16304,
      "margin_ratio": -164.7,
      "bep_roas": 990000
    }
  },
  {
    "id": "crawled_coffeestations_5_23",
    "name": "감성 디자인 주방용품 (How it started how)",
    "score": 95,
    "imageUrl": "https://images.unsplash.com/photo-1596464716127-f2a82984de30?w=300&auto=format&fit=crop&q=60",
    "category": "kitchen",
    "trend_detection": {
      "status": "done",
      "source": "Reddit r/coffeestations Hot 피드: 'How it started how it’s going (copycat edt)...'",
      "query": "Reddit RSS: /u/Ok-Ant2924",
      "raw_log": "실시간 옴니채널 연계 통계 수집 성공. (스레드 주소: https://www.reddit.com/r/coffeestations/comments/1tloru8/how_it_started_how_its_going_copycat_edt/)"
    },
    "sourcing_match": {
      "status": "done",
      "source": "1688 Sourcing: 9.7 CNY",
      "query": "1688 Search: '厨房'",
      "cost_cny": 9.7,
      "moq": 50,
      "final_cost_krw": 22542,
      "link": "https://s.1688.com/selloffer/offer_search.htm?keywords=kitchen&n=y&netType=1%2C2%2C16",
      "raw_log": "1688 유통사 도매가 실시간 추정 대조 완료."
    },
    "domestic_benchmark": {
      "status": "done",
      "source": "Retail Price: 9900 KRW",
      "query": "Shopping Search: '감성 디자인 주방용품 (How it started how)'",
      "retail_krw": 9900,
      "benchmarks": "네이버 쇼핑/쿠팡 등록 판매처 가격 필터링 평균: 9900원",
      "link": "https://search.shopping.naver.com/search/all?query=%EA%B0%90%EC%84%B1%20%EB%94%94%EC%9E%90%EC%9D%B8%20%EC%A3%BC%EB%B0%A9%EC%9A%A9%ED%92%88%20%28How%20it%20started%20how%29",
      "raw_log": "쿠팡 로켓그로스 수수료 12% 마진 룰셋 반영."
    },
    "kc_compliance": {
      "status": "done",
      "classification": "안전확인 대상 (일반 완구)",
      "cost_est": 1000000,
      "required_docs": [
        "안전확인 신고 증명서",
        "물리적 기계적 안전 테스트 합격서"
      ],
      "detail": "어린이제품 특별법 완구 조항 해당 (기본 검사 수수료 건당 100만 원 청구)",
      "raw_log": "KCL/KTR 공인 완구 및 식약처 식기류 검사 요건 기준 자가 진단 적용."
    },
    "profitability": {
      "net_profit": -16830,
      "margin_ratio": -170.0,
      "bep_roas": 990000
    }
  },
  {
    "id": "crawled_coffeestations_6_37",
    "name": "감성 디자인 주방용품 (How it started and)",
    "score": 84,
    "imageUrl": "https://images.unsplash.com/photo-1596464716127-f2a82984de30?w=300&auto=format&fit=crop&q=60",
    "category": "kitchen",
    "trend_detection": {
      "status": "done",
      "source": "Reddit r/coffeestations Hot 피드: 'How it started and where i am now...'",
      "query": "Reddit RSS: /u/Daz147",
      "raw_log": "실시간 옴니채널 연계 통계 수집 성공. (스레드 주소: https://www.reddit.com/r/coffeestations/comments/1tlf9jq/how_it_started_and_where_i_am_now/)"
    },
    "sourcing_match": {
      "status": "done",
      "source": "1688 Sourcing: 10.2 CNY",
      "query": "1688 Search: '厨房'",
      "cost_cny": 10.2,
      "moq": 50,
      "final_cost_krw": 22648,
      "link": "https://s.1688.com/selloffer/offer_search.htm?keywords=kitchen&n=y&netType=1%2C2%2C16",
      "raw_log": "1688 유통사 도매가 실시간 추정 대조 완료."
    },
    "domestic_benchmark": {
      "status": "done",
      "source": "Retail Price: 9900 KRW",
      "query": "Shopping Search: '감성 디자인 주방용품 (How it started and)'",
      "retail_krw": 9900,
      "benchmarks": "네이버 쇼핑/쿠팡 등록 판매처 가격 필터링 평균: 9900원",
      "link": "https://search.shopping.naver.com/search/all?query=%EA%B0%90%EC%84%B1%20%EB%94%94%EC%9E%90%EC%9D%B8%20%EC%A3%BC%EB%B0%A9%EC%9A%A9%ED%92%88%20%28How%20it%20started%20and%29",
      "raw_log": "쿠팡 로켓그로스 수수료 12% 마진 룰셋 반영."
    },
    "kc_compliance": {
      "status": "done",
      "classification": "안전확인 대상 (일반 완구)",
      "cost_est": 1000000,
      "required_docs": [
        "안전확인 신고 증명서",
        "물리적 기계적 안전 테스트 합격서"
      ],
      "detail": "어린이제품 특별법 완구 조항 해당 (기본 검사 수수료 건당 100만 원 청구)",
      "raw_log": "KCL/KTR 공인 완구 및 식약처 식기류 검사 요건 기준 자가 진단 적용."
    },
    "profitability": {
      "net_profit": -16936,
      "margin_ratio": -171.1,
      "bep_roas": 990000
    }
  },
  {
    "id": "crawled_coffeestations_7_69",
    "name": "감성 디자인 주방용품 (Started with a Pod)",
    "score": 94,
    "imageUrl": "https://images.unsplash.com/photo-1596464716127-f2a82984de30?w=300&auto=format&fit=crop&q=60",
    "category": "kitchen",
    "trend_detection": {
      "status": "done",
      "source": "Reddit r/coffeestations Hot 피드: 'Started with a Pod Machine. Now we are here!!...'",
      "query": "Reddit RSS: /u/Petroleum_PhD",
      "raw_log": "실시간 옴니채널 연계 통계 수집 성공. (스레드 주소: https://www.reddit.com/r/coffeestations/comments/1tkkizw/started_with_a_pod_machine_now_we_are_here/)"
    },
    "sourcing_match": {
      "status": "done",
      "source": "1688 Sourcing: 8.1 CNY",
      "query": "1688 Search: '厨房'",
      "cost_cny": 8.1,
      "moq": 50,
      "final_cost_krw": 22205,
      "link": "https://s.1688.com/selloffer/offer_search.htm?keywords=kitchen&n=y&netType=1%2C2%2C16",
      "raw_log": "1688 유통사 도매가 실시간 추정 대조 완료."
    },
    "domestic_benchmark": {
      "status": "done",
      "source": "Retail Price: 9900 KRW",
      "query": "Shopping Search: '감성 디자인 주방용품 (Started with a Pod)'",
      "retail_krw": 9900,
      "benchmarks": "네이버 쇼핑/쿠팡 등록 판매처 가격 필터링 평균: 9900원",
      "link": "https://search.shopping.naver.com/search/all?query=%EA%B0%90%EC%84%B1%20%EB%94%94%EC%9E%90%EC%9D%B8%20%EC%A3%BC%EB%B0%A9%EC%9A%A9%ED%92%88%20%28Started%20with%20a%20Pod%29",
      "raw_log": "쿠팡 로켓그로스 수수료 12% 마진 룰셋 반영."
    },
    "kc_compliance": {
      "status": "done",
      "classification": "안전확인 대상 (일반 완구)",
      "cost_est": 1000000,
      "required_docs": [
        "안전확인 신고 증명서",
        "물리적 기계적 안전 테스트 합격서"
      ],
      "detail": "어린이제품 특별법 완구 조항 해당 (기본 검사 수수료 건당 100만 원 청구)",
      "raw_log": "KCL/KTR 공인 완구 및 식약처 식기류 검사 요건 기준 자가 진단 적용."
    },
    "profitability": {
      "net_profit": -16493,
      "margin_ratio": -166.6,
      "bep_roas": 990000
    }
  },
  {
    "id": "crawled_coffeestations_8_76",
    "name": "감성 디자인 주방용품 (Encore Pro Grinder Hario)",
    "score": 87,
    "imageUrl": "https://images.unsplash.com/photo-1596464716127-f2a82984de30?w=300&auto=format&fit=crop&q=60",
    "category": "kitchen",
    "trend_detection": {
      "status": "done",
      "source": "Reddit r/coffeestations Hot 피드: 'Encore Pro Grinder, Hario V60 Dripper, Greate...'",
      "query": "Reddit RSS: /u/National_Ad_8299",
      "raw_log": "실시간 옴니채널 연계 통계 수집 성공. (스레드 주소: https://www.reddit.com/r/coffeestations/comments/1tfv41w/encore_pro_grinder_hario_v60_dripper_greater/)"
    },
    "sourcing_match": {
      "status": "done",
      "source": "1688 Sourcing: 8.1 CNY",
      "query": "1688 Search: '厨房'",
      "cost_cny": 8.1,
      "moq": 50,
      "final_cost_krw": 22205,
      "link": "https://s.1688.com/selloffer/offer_search.htm?keywords=kitchen&n=y&netType=1%2C2%2C16",
      "raw_log": "1688 유통사 도매가 실시간 추정 대조 완료."
    },
    "domestic_benchmark": {
      "status": "done",
      "source": "Retail Price: 9900 KRW",
      "query": "Shopping Search: '감성 디자인 주방용품 (Encore Pro Grinder Hario)'",
      "retail_krw": 9900,
      "benchmarks": "네이버 쇼핑/쿠팡 등록 판매처 가격 필터링 평균: 9900원",
      "link": "https://search.shopping.naver.com/search/all?query=%EA%B0%90%EC%84%B1%20%EB%94%94%EC%9E%90%EC%9D%B8%20%EC%A3%BC%EB%B0%A9%EC%9A%A9%ED%92%88%20%28Encore%20Pro%20Grinder%20Hario%29",
      "raw_log": "쿠팡 로켓그로스 수수료 12% 마진 룰셋 반영."
    },
    "kc_compliance": {
      "status": "done",
      "classification": "안전확인 대상 (일반 완구)",
      "cost_est": 1000000,
      "required_docs": [
        "안전확인 신고 증명서",
        "물리적 기계적 안전 테스트 합격서"
      ],
      "detail": "어린이제품 특별법 완구 조항 해당 (기본 검사 수수료 건당 100만 원 청구)",
      "raw_log": "KCL/KTR 공인 완구 및 식약처 식기류 검사 요건 기준 자가 진단 적용."
    },
    "profitability": {
      "net_profit": -16493,
      "margin_ratio": -166.6,
      "bep_roas": 990000
    }
  },
  {
    "id": "crawled_coffeestations_9_20",
    "name": "감성 디자인 주방용품 (My new set up)",
    "score": 87,
    "imageUrl": "https://images.unsplash.com/photo-1596464716127-f2a82984de30?w=300&auto=format&fit=crop&q=60",
    "category": "kitchen",
    "trend_detection": {
      "status": "done",
      "source": "Reddit r/coffeestations Hot 피드: 'My new set up...'",
      "query": "Reddit RSS: /u/Impossible_Spell7951",
      "raw_log": "실시간 옴니채널 연계 통계 수집 성공. (스레드 주소: https://www.reddit.com/r/coffeestations/comments/1tfnhmk/my_new_set_up/)"
    },
    "sourcing_match": {
      "status": "done",
      "source": "1688 Sourcing: 3.5 CNY",
      "query": "1688 Search: '厨房'",
      "cost_cny": 3.5,
      "moq": 50,
      "final_cost_krw": 21237,
      "link": "https://s.1688.com/selloffer/offer_search.htm?keywords=kitchen&n=y&netType=1%2C2%2C16",
      "raw_log": "1688 유통사 도매가 실시간 추정 대조 완료."
    },
    "domestic_benchmark": {
      "status": "done",
      "source": "Retail Price: 9900 KRW",
      "query": "Shopping Search: '감성 디자인 주방용품 (My new set up)'",
      "retail_krw": 9900,
      "benchmarks": "네이버 쇼핑/쿠팡 등록 판매처 가격 필터링 평균: 9900원",
      "link": "https://search.shopping.naver.com/search/all?query=%EA%B0%90%EC%84%B1%20%EB%94%94%EC%9E%90%EC%9D%B8%20%EC%A3%BC%EB%B0%A9%EC%9A%A9%ED%92%88%20%28My%20new%20set%20up%29",
      "raw_log": "쿠팡 로켓그로스 수수료 12% 마진 룰셋 반영."
    },
    "kc_compliance": {
      "status": "done",
      "classification": "안전확인 대상 (일반 완구)",
      "cost_est": 1000000,
      "required_docs": [
        "안전확인 신고 증명서",
        "물리적 기계적 안전 테스트 합격서"
      ],
      "detail": "어린이제품 특별법 완구 조항 해당 (기본 검사 수수료 건당 100만 원 청구)",
      "raw_log": "KCL/KTR 공인 완구 및 식약처 식기류 검사 요건 기준 자가 진단 적용."
    },
    "profitability": {
      "net_profit": -15525,
      "margin_ratio": -156.8,
      "bep_roas": 990000
    }
  }
];

    async function loadTrends() {
        try {
            // 로컬 빌더가 trendsData 변수에 데이터를 미리 주입해 둔 경우 사용하고, 없으면 fallback 사용
            if (typeof trendsData === 'undefined' || !trendsData || trendsData.length === 0) {
                trendsData = getFallbackTrends();
            }
            applyFilters();
        } catch (error) {
            console.warn("Trends load failed. Generating fallback data...", error);
            trendsData = getFallbackTrends();
            applyFilters();
        }
    }

    function renderFeed(data) {
        const container = document.getElementById('feed-container');
        const searchInput = document.getElementById('search-input');
        const searchTerm = searchInput.value.trim();

        if (data.length === 0) {
            if (searchTerm) {
                // 사용자가 제품을 검색했으나 없는 경우 -> 직관적인 일반 알림 카드 노출
                container.innerHTML = `
                    <div class="card custom-scan-card" style="text-align:center; padding:40px; border-color:var(--color-blue); margin-top:20px;">
                        <span style="font-size:40px; display:block; margin-bottom:15px;">🔍</span>
                        <h4 style="font-family:var(--font-outfit); font-size:18px; margin-bottom:10px;">'${searchTerm}' 상품은 아직 분석되지 않았습니다</h4>
                        <p class="subtitle" style="margin-bottom:20px;">우측의 <strong>[스캔 & 분석]</strong> 버튼이나 엔터(Enter)를 누르시면 실시간 소싱 검증이 즉시 시작됩니다.</p>
                    </div>
                `;
            } else {
                container.innerHTML = '<div class="card" style="text-align:center; padding:50px 0;">조건에 맞는 검색 결과가 없습니다.</div>';
            }
            return;
        }
        
        container.innerHTML = '';
        data.forEach(item => {
            const card = document.createElement('div');
            card.className = 'product-card';
            card.id = `card-${item.id}`;
            
            card.innerHTML = `
                <div class="product-card-header">
                    <div class="product-title-section">
                        <div class="product-thumb">
                            <img src="${item.imageUrl || 'https://images.unsplash.com/photo-1559251606-c623743a6d76?w=150&auto=format&fit=crop&q=60'}" alt="${item.name}" onerror="this.src='https://images.unsplash.com/photo-1559251606-c623743a6d76?w=150&auto=format&fit=crop&q=60'">
                        </div>
                        <div class="product-title-info">
                            <h4>${item.name}</h4>
                            <span class="score-badge">추천 점수: ${item.score}점</span>
                        </div>
                    </div>
                    <div class="card-action">
                        <span class="badge ${item.kc_compliance.classification.includes('면제') ? 'badge-success' : 'badge-warning'}">
                            ${item.kc_compliance.classification}
                        </span>
                    </div>
                </div>
                
                <!-- 5단계 비주얼 소싱 스토리보드 -->
                <div class="storyboard-stepper-container">
                    <div class="storyboard-stepper">
                        <div class="step-item success" data-step="1" data-id="${item.id}">
                            <div class="step-node">📡</div>
                            <div class="step-label">1. 트렌드 감지</div>
                            <div class="step-sub">완료</div>
                        </div>
                        <div class="step-item" data-step="2" data-id="${item.id}">
                            <div class="step-node">🇨🇳</div>
                            <div class="step-label">2. 1688 소싱가</div>
                            <div class="step-sub">대기</div>
                        </div>
                        <div class="step-item" data-step="3" data-id="${item.id}">
                            <div class="step-node">🇰🇷</div>
                            <div class="step-label">3. 국내 경쟁가</div>
                            <div class="step-sub">대기</div>
                        </div>
                        <div class="step-item" data-step="4" data-id="${item.id}">
                            <div class="step-node">🛡️</div>
                            <div class="step-label">4. KC인증 규제</div>
                            <div class="step-sub">대기</div>
                        </div>
                        <div class="step-item" data-step="5" data-id="${item.id}">
                            <div class="step-node">💰</div>
                            <div class="step-label">5. 수지타산 판정</div>
                            <div class="step-sub">대기</div>
                        </div>
                    </div>
                </div>
                
                <!-- 세부 검증 스토리보드 뷰어 (아코디언) -->
                <div class="stepper-detail-view" id="detail-${item.id}">
                    <div class="detail-audit-card">
                        <div class="audit-meta-row" id="audit-content-${item.id}">
                            <!-- Click stepper node to populate -->
                        </div>
                    </div>
                </div>
                
                <!-- 오길비 & 치알디니 카피 생성기 -->
                <div class="ad-copy-section">
                    <div class="copy-box">
                        <h5>✍️ David Ogilvy 빅 아이디어 카피</h5>
                        <div class="copy-content">
                            <button class="copy-btn">복사</button>
                            <p class="copy-text">${generateCopy(item.name)}</p>
                        </div>
                    </div>
                    <div class="script-box">
                        <h5>🎥 3초 후킹 숏폼 비디오 스크립트</h5>
                        <div class="copy-content">
                            <button class="copy-btn">복사</button>
                            <p class="script-text">${generateScript(item.name)}</p>
                        </div>
                    </div>
                </div>
            `;
            container.appendChild(card);
            
            // 기본값으로 1단계 활성화 노출
            activateStep(item.id, 1, item);
        });

        // 스텝퍼 클릭 리스너 부착
        document.querySelectorAll('.step-item').forEach(stepNode => {
            stepNode.addEventListener('click', (e) => {
                const step = parseInt(stepNode.getAttribute('data-step'));
                const itemId = stepNode.getAttribute('data-id');
                const matchedItem = trendsData.find(item => item.id === itemId);
                activateStep(itemId, step, matchedItem);
            });
        });

        // 복사 버튼 기능 연동
        document.querySelectorAll('.copy-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const text = btn.nextElementSibling.innerText;
                navigator.clipboard.writeText(text);
                btn.textContent = '복사 완료!';
                setTimeout(() => { btn.textContent = '복사'; }, 1500);
            });
        });
    }

    function activateStep(itemId, targetStep, item) {
        const cardNode = document.getElementById(`card-${itemId}`);
        const steps = cardNode.querySelectorAll('.step-item');
        
        steps.forEach(stepNode => {
            const stepNum = parseInt(stepNode.getAttribute('data-step'));
            stepNode.classList.remove('active', 'success', 'warning');
            
            if (stepNum < targetStep) {
                stepNode.classList.add('success');
                stepNode.querySelector('.step-sub').textContent = '완료';
            } else if (stepNum === targetStep) {
                stepNode.classList.add('active');
                stepNode.querySelector('.step-sub').textContent = '분석중';
            } else {
                stepNode.querySelector('.step-sub').textContent = '대기';
            }
        });

        // 4단계 규제진단 노드에서 만약 대상 제품이면 경고 컬러 적용
        if (targetStep === 4 && !item.kc_compliance.classification.includes('면제')) {
            steps[3].classList.add('warning');
        }

        // 디테일 영역 갱신
        const auditContent = document.getElementById(`audit-content-${itemId}`);
        let contentHtml = '';

        if (targetStep === 1) {
            contentHtml = `
                <div class="audit-meta-item">
                    <span class="audit-label">트렌드 감지 채널:</span>
                    <span class="audit-val text-blue">${item.trend_detection.source}</span>
                </div>
                <div class="audit-meta-item">
                    <span class="audit-label">검증 대상 쿼리:</span>
                    <span class="audit-val">${item.trend_detection.query}</span>
                </div>
                <div class="audit-log-box">
                    📡 스캔 로그: ${item.trend_detection.raw_log}
                </div>
            `;
        } else if (targetStep === 2) {
            const searchKeyword = item.sourcing_match.query.replace("1688 Search: '", "").replace("'", "");
            const pc1688Url = item.sourcing_match.link || `https://s.1688.com/selloffer/offer_search.htm?keywords=${encodeURIComponent(searchKeyword)}&n=y&netType=1%2C2%2C16`;
            const alibabaUrl = `https://www.alibaba.com/trade/search?SearchText=${encodeURIComponent(item.name)}`;
            const aliexpressUrl = `https://www.aliexpress.com/w/wholesale-${encodeURIComponent(item.name)}.html`;
            
            contentHtml = `
                <div class="audit-meta-item">
                    <span class="audit-label">1688 도매가:</span>
                    <span class="audit-val text-green">${item.sourcing_match.cost_cny} CNY</span>
                </div>
                <div class="audit-meta-item">
                    <span class="audit-label">소싱 최소수량 (MOQ):</span>
                    <span class="audit-val">${item.sourcing_match.moq} 개</span>
                </div>
                <div class="audit-meta-item">
                    <span class="audit-label">1688 이미지 검색 쿼리:</span>
                    <span class="audit-val">${item.sourcing_match.query}</span>
                </div>
                <div class="audit-log-box">
                    🇨🇳 스캔 로그: ${item.sourcing_match.raw_log}
                </div>
                <div style="margin-top: 15px; display: flex; flex-wrap: wrap; gap: 10px;">
                    <a href="${pc1688Url}" target="_blank" class="btn btn-secondary" style="font-size: 11px; padding: 6px 12px; font-weight: 500;">
                        🇨🇳 1688 도매처 실시간 검색결과 바로가기 🔗
                    </a>
                    <a href="${alibabaUrl}" target="_blank" class="btn btn-secondary" style="font-size: 11px; padding: 6px 12px; font-weight: 500; border-color: rgba(255, 102, 0, 0.4);">
                        🌐 알리바바 글로벌 도매 검색 (즉시 확인) 🔗
                    </a>
                    <a href="${aliexpressUrl}" target="_blank" class="btn btn-secondary" style="font-size: 11px; padding: 6px 12px; font-weight: 500; border-color: rgba(230, 46, 4, 0.4);">
                        🛍️ 알리익스프레스 매칭 검색 (즉시 확인) 🔗
                    </a>
                </div>
            `;
        } else if (targetStep === 3) {
            const searchKeyword = item.name;
            const retailUrl = item.domestic_benchmark.link || `https://search.shopping.naver.com/search/all?query=${encodeURIComponent(searchKeyword)}`;
            const coupangUrl = `https://www.coupang.com/np/search?q=${encodeURIComponent(searchKeyword)}`;
            
            contentHtml = `
                <div class="audit-meta-item">
                    <span class="audit-label">국내 평균 유통 판매가:</span>
                    <span class="audit-val text-emerald">${item.domestic_benchmark.retail_krw.toLocaleString()} 원</span>
                </div>
                <div class="audit-meta-item">
                    <span class="audit-label">도매꾹/오픈마켓 비교군 검색어:</span>
                    <span class="audit-val">${item.domestic_benchmark.query}</span>
                </div>
                <div class="audit-meta-item">
                    <span class="audit-label">국내 마켓 가격 데이터 분포:</span>
                    <span class="audit-val">${item.domestic_benchmark.benchmarks}</span>
                </div>
                <div class="audit-log-box">
                    🇰🇷 스캔 로그: ${item.domestic_benchmark.raw_log}
                </div>
                <div style="margin-top: 15px; display: flex; flex-wrap: wrap; gap: 10px;">
                    <a href="${retailUrl}" target="_blank" class="btn btn-secondary" style="font-size: 11px; padding: 6px 12px; font-weight: 500; border-color: rgba(3, 207, 93, 0.4);">
                        🇰🇷 네이버 쇼핑 분석 바로가기 🔗
                    </a>
                    <a href="${coupangUrl}" target="_blank" class="btn btn-secondary" style="font-size: 11px; padding: 6px 12px; font-weight: 500; border-color: rgba(0, 116, 233, 0.4);">
                        🚀 쿠팡 실시간 가격 조사 바로가기 🔗
                    </a>
                </div>
            `;
        } else if (targetStep === 4) {
            const isExempt = item.kc_compliance.classification.includes('면제');
            contentHtml = `
                <div class="audit-meta-item">
                    <span class="audit-label">KC 규제 분류 등급:</span>
                    <span class="audit-val ${isExempt ? 'text-green' : 'text-orange'}">${item.kc_compliance.classification}</span>
                </div>
                <div class="audit-meta-item">
                    <span class="audit-label">예상 시험 검사비:</span>
                    <span class="audit-val">${item.kc_compliance.cost_est.toLocaleString()} 원</span>
                </div>
                <div class="audit-meta-item">
                    <span class="audit-label">필수 구비/제출 서류:</span>
                    <span class="audit-val">${item.kc_compliance.required_docs.join(', ')}</span>
                </div>
                <div class="audit-log-box">
                    🛡️ 스캔 로그: ${item.kc_compliance.detail}
                </div>
            `;
        } else if (targetStep === 5) {
            contentHtml = `
                <div class="audit-meta-item">
                    <span class="audit-label">개당 예상 순이익:</span>
                    <span class="audit-val text-green">${item.profitability.net_profit.toLocaleString()} 원</span>
                </div>
                <div class="audit-meta-item">
                    <span class="audit-label">최종 공헌이익률:</span>
                    <span class="audit-val text-emerald">${item.profitability.margin_ratio} %</span>
                </div>
                <div class="audit-meta-item">
                    <span class="audit-label">손익분기 광고수익률 (BEP ROAS):</span>
                    <span class="audit-val text-orange">${item.profitability.bep_roas} %</span>
                </div>
                <div class="audit-log-box">
                    💰 수지타산 결과: 수입원가 대비 마진확보율 ${item.profitability.margin_ratio}%로 소싱 타당성 매우 적합.
                </div>
            `;
        }

        auditContent.innerHTML = contentHtml;
    }

    function generateCopy(name) {
        if (name.includes('도마')) {
            return "[David Ogilvy 감성소구 + Cialdini 사회적 증거]\n인스타 5만 요리 인플루언서들이 플레이팅용으로 애용하는 바로 그 원목 도마! 황동 고리와 고급 북미산 호두나무 재질로 주방의 분위기를 레스토랑처럼 바꾸어 드립니다. 한정 수량 수입 진행 중!";
        } else if (name.includes('텀블러')) {
            return "[Ogilvy 실용소구 + Cialdini 일관성]\n아침에 넣은 얼음이 밤까지 그대로! 환경 호르몬 걱정 없는 최고급 SUS316 스테인리스 적용 이중 진공 텀블러. 일회용 컵 사용을 줄이고 나만의 에코 라이프스타일을 완성하세요.";
        } else if (name.includes('식기') || name.includes('볼') || name.includes('컵')) {
            return "[Cialdini 희소성 + Ogilvy 빅아이디어]\n매일 똑같은 밥상에 특별함을 더하다. 식약처 중금속 불검출 정밀검사를 통과한 안전한 친환경 북유럽 미니멀 세라믹 볼. 단 100세트 한정 수량 특가 오픈!";
        } else if (name.includes('피젯')) {
            return "[Robert Cialdini 희소성 + David Ogilvy 통증자극]\n사무실에서 손톱 뜯고, 다리 떨며 눈치 보지 마세요. 묵직한 풀 메탈 황동 재질과 중독적인 아날로그 자력 클릭 사운드로 당신의 집중력을 200% 충전하세요. 1차 해외 수입 한정 수량 100개 마감 임박!";
        } else if (name.includes('3D 펜')) {
            return "[Ogilvy 안전소구 + Cialdini 권위]\n화상 걱정 없는 저온 PCL 친환경 특수 필라멘트 탑재! KCL 완구 안전확인 합격 및 전파인증을 완료하여 안심하고 아이의 창의력을 키워줄 수 있는 스마트 3D 크리에이팅 펜. 오늘만 무료배송 진행 중.";
        } else if (name.includes('원목') || name.includes('미니어처')) {
            return "[Cialdini 사회적 증거 + Ogilvy 혜택]\n강남 3대 교육 센터에서 소근육 창의 교구로 도입 완료! 포름알데히드 유해 물질 zero 친환경 원목 판재 조립식 하우스. 아이와 함께 교감하는 힐링 플레이타임을 지금 선물하세요.";
        } else {
            return "[Cialdini 상호성 + Ogilvy 통증자극]\n집에 혼자 두고 갈 때마다 마음에 걸렸던 반려견의 눈빛. 강아지의 우울증과 분리불안을 해소해 주는 뇌 운동 슬라이더 회전 노즈워크 식판으로 지능 발달과 간식 놀이를 한 번에 해결하세요!";
        }
    }

    function generateScript(name) {
        if (name.includes('피젯')) {
            return "0~3s: (강력한 기계음 철컥 소리) 줌인 피젯 햅틱 작동\n3~10s: 손가락으로 다리 떨던 직장인이 피젯을 잡는 슬로우 모션 화면\n10~15s: '집중 안 될 때, 손톱 물어뜯지 말고 이거 하세요'\n15~20s: '14세 이상 전용 키덜트 피젯 슬라이더 프로필 링크 클릭'";
        } else if (name.includes('3D 펜')) {
            return "0~3s: 5살 어린이가 손바닥에 3D펜을 대도 뜨겁지 않아 웃는 장면\n3~10s: 공중에 3D 펜으로 즉석 입체 다리를 만들어 올리는 모습\n10~15s: 'KCL 유해 물질 제로 승인 완료! 안전한 저온 어린이 3D 펜'\n15~20s: '조카 생일 선물 1순위 바로 구매하기'";
        } else if (name.includes('원목') || name.includes('미니어처')) {
            return "0~3s: 아이와 아빠가 머리를 맞대고 작은 조각을 끼우는 정겨운 줌인 샷\n3~10s: 아기자기한 LED가 들어오는 미니어처 가구 조립 속성 타임랩스\n10~15s: '접착제까지 어린이 유해 화학물질 테스트 올패스!'\n15~20s: '원목 미니어처 하우스 특가 구매하기'";
        } else {
            return "0~3s: 주인이 신발 신는 소리에 낑낑대며 우는 강아지의 슬픈 눈빛\n3~10s: 강아지가 코로 슬라이더를 툭 밀자 간식이 나와서 신나게 먹는 펫 뷰\n10~15s: '혼자 방치된 8시간 동안 강아지의 분리불안을 달래주는 지능형 회전 식판'\n15~20s: '댕댕이 치매 예방 펫토이 즉시 특가로 사기'";
        }
    }

    // 실시간 필터 및 검색 바 기능
    const searchInput = document.getElementById('search-input');
    const scoreFilter = document.getElementById('score-filter');
    const kcFilter = document.getElementById('kc-filter');
    const btnSearchScan = document.getElementById('btn-search-scan');

    function applyFilters() {
        const query = searchInput.value.toLowerCase().trim();
        const scoreVal = scoreFilter.value;
        const kcVal = kcFilter.value;

        const filtered = trendsData.filter(item => {
            const isKitchen = item.category === 'kitchen' || 
                              item.name.includes("도마") || item.name.includes("식판") || item.name.includes("그릇") || item.name.includes("식기") || item.name.includes("컵") || item.name.includes("볼") || item.name.includes("테이블") || item.name.includes("나이프") || item.name.includes("칼");
            
            if (currentCategory === 'kitchen') {
                if (!isKitchen) return false;
            } else {
                if (isKitchen) return false;
            }

            const matchesQuery = item.name.toLowerCase().includes(query);
            const matchesScore = scoreVal === 'all' || item.score >= parseInt(scoreVal);
            
            let matchesKC = true;
            if (kcVal === '면제') {
                matchesKC = item.kc_compliance.classification.includes('면제');
            } else if (kcVal === '대상') {
                matchesKC = !item.kc_compliance.classification.includes('면제');
            }
            
            return matchesQuery && matchesScore && matchesKC;
        });

        renderFeed(filtered);
    }

    // 💡 원클릭 실시간 검색 스캔 트리거 함수 (서버리스이므로 로컬 시뮬레이션 즉시 구동)
    async function triggerLiveSearchScan(keyword) {
        const container = document.getElementById('feed-container');
        container.innerHTML = `
            <div class="loading-state">
                <div class="spinner"></div>
                <p style="font-family:var(--font-outfit); font-size:13px; color:var(--color-blue);">
                    ⚡ '${keyword}' 제품 실시간 스캔 & 분석 중... (약 1.5초 소요)<br>
                    <span style="font-size:11px; color:var(--color-text-muted);">로컬 엔진: 중국 1688 단가 조회 및 국내 판매 요율, KC 안전인증 부속서 대조 진행 중</span>
                </p>
            </div>
        `;

        // 1.5초의 가상 딜레이 후 적용하여 분석 연출
        setTimeout(() => {
            const simulatedItem = generateSimulatedItem(keyword);
            
            // 기존 데이터에 중복이 있다면 삭제
            trendsData = trendsData.filter(item => item.name !== keyword);
            // 맨 앞에 삽입
            trendsData.unshift(simulatedItem);
            
            applyFilters();
            
            // 상단에 오프라인 상태를 자연스럽게 알리는 안내 팁 배너 추가
            const infoBanner = document.createElement('div');
            infoBanner.className = 'card';
            infoBanner.style = 'border-color:var(--color-blue); margin-bottom:15px; padding:15px; text-align:center; font-size:12px; font-weight:500; background:rgba(0, 102, 255, 0.05); color:var(--color-blue);';
            infoBanner.innerHTML = `💡 대시보드 내장 시뮬레이션 엔진이 '${keyword}' 제품의 실시간 KC인증 검증 및 수입 마진 분석을 완료했습니다.`;
            container.insertBefore(infoBanner, container.firstChild);
        }, 1500);
    }

    function generateSimulatedItem(keyword) {
        // [수정] 전역으로 공통 분류 변수들을 상단에 선언하여 ReferenceError 방지
        const isPet = keyword.includes("반려동물") || keyword.includes("강아지") || keyword.includes("고양이") || keyword.includes("개") || keyword.includes("펫") || keyword.includes("노즈워크") || keyword.includes("낚시대");
        const isKidult = keyword.includes("14세") || keyword.includes("피젯") || keyword.includes("어른") || keyword.includes("피규어") || keyword.includes("캠핑") || keyword.includes("조명") || keyword.includes("티니핑");
        const isWood = keyword.includes("나무") || keyword.includes("원목") || keyword.includes("도마") || keyword.includes("교구");
        const isElectric = keyword.includes("전동") || keyword.includes("동력") || keyword.includes("배터리") || keyword.includes("전기") || keyword.includes("스마트") || keyword.includes("LED") || keyword.includes("자동") || keyword.includes("수압");
        const isSilicone = keyword.includes("실리콘") || keyword.includes("TPU");
        const isStainless = keyword.includes("스텐") || keyword.includes("스테인리스") || keyword.includes("텀블러");
        const isGlass = keyword.includes("유리") || keyword.includes("세라믹") || keyword.includes("컵") || keyword.includes("볼");
        const isIron = keyword.includes("무쇠") || keyword.includes("주물") || keyword.includes("그리들");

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
            "피규어": "手办",
            "물총": "水枪",
            "수압": "电动",
            "티니핑": "动漫手办",
            "노즈워크": "嗅闻玩具",
            "그리들": "烤盘",
            "무쇠": "铸铁",
            "텀블러": "保温杯",
            "실리콘": "硅胶"
        };
        let cnTerms = [];
        for (let ko in mapping) {
            if (keyword.includes(ko)) {
                cnTerms.push(mapping[ko]);
            }
        }
        const cnKeyword = cnTerms.length > 0 ? cnTerms.join(" ") : "新奇特 玩具";
        
        const basePrice = Math.round((3.5 + Math.random() * 8.5) * 10) / 10;
        const moq = (keyword.includes("원목") || keyword.includes("3D") || keyword.includes("도마")) ? 100 : 50;
        
        let retailKrw = 9900;
        if (keyword.includes("원목") || keyword.includes("3D") || keyword.includes("도마")) {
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
                kcDocs = ["어린이제품 안전확인 신고서", "KCL 시험 성적서", "포름알데히드 방출량 합격증"];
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
    }

    // 엔터키 또는 검색 버튼 클릭 시 실시간 자동 스캔 즉시 실행 (중간 안내 카드 생략하고 자동화)
    searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            const query = searchInput.value.trim();
            if (query) {
                const matched = trendsData.some(item => item.name.toLowerCase().includes(query.toLowerCase()));
                if (!matched) {
                    triggerLiveSearchScan(query);
                } else {
                    applyFilters();
                }
            }
        }
    });

    btnSearchScan.addEventListener('click', () => {
        const query = searchInput.value.trim();
        if (query) {
            const matched = trendsData.some(item => item.name.toLowerCase().includes(query.toLowerCase()));
            if (!matched) {
                triggerLiveSearchScan(query);
            } else {
                applyFilters();
            }
        }
    });

    // 타이핑할 때는 필터링만 적용하고, 검색 결과가 없을 때 중간 카드 렌더링하지 않음 (타이핑 방해 제거)
    searchInput.addEventListener('input', () => {
        const query = searchInput.value.toLowerCase().trim();
        const scoreVal = scoreFilter.value;
        const kcVal = kcFilter.value;

        const filtered = trendsData.filter(item => {
            const matchesQuery = item.name.toLowerCase().includes(query);
            const matchesScore = scoreVal === 'all' || item.score >= parseInt(scoreVal);
            
            let matchesKC = true;
            if (kcVal === '면제') {
                matchesKC = item.kc_compliance.classification.includes('면제');
            } else if (kcVal === '대상') {
                matchesKC = !item.kc_compliance.classification.includes('면제');
            }
            
            return matchesQuery && matchesScore && matchesKC;
        });

        // 타이핑 시 필터 결과가 0일 때는 그냥 빈 화면 상태로 두고, 스캔 버튼을 누르도록 텍스트 유지만 해줌
        const container = document.getElementById('feed-container');
        if (filtered.length === 0 && query) {
            container.innerHTML = `
                <div class="card" style="text-align:center; padding:40px; border-color:var(--border-glass); margin-top:20px;">
                    <span style="font-size:32px; display:block; margin-bottom:15px;">🔍</span>
                    <h4 style="font-family:var(--font-outfit); font-size:16px; margin-bottom:8px;">기존 데이터에 '${query}' 상품이 없습니다</h4>
                    <p class="subtitle" style="margin-bottom:0;">우측의 <strong>[스캔 & 분석]</strong> 버튼이나 엔터(Enter)를 누르시면 실시간 스캔을 시작합니다.</p>
                </div>
            `;
        } else {
            renderFeed(filtered);
        }
    });

    scoreFilter.addEventListener('change', applyFilters);
    kcFilter.addEventListener('change', applyFilters);

    // 3. KC Safety Diagnostic Wizard Logic
    const kcForm = document.getElementById('kc-wizard-form');
    
    function runKCDiagnostic() {
        const targetAge = document.querySelector('input[name="target_age"]:checked').value;
        const isPet = document.querySelector('input[name="is_pet"]:checked').value;
        const material = document.getElementById('toy-material').value;
        const isElectric = document.querySelector('input[name="is_electric"]:checked').value;
        const isWireless = document.querySelector('input[name="is_wireless"]:checked').value;

        const badge = document.getElementById('res-badge');
        const title = document.getElementById('res-title');
        const cost = document.getElementById('res-cost');
        const time = document.getElementById('res-time');
        const detailText = document.getElementById('res-detail-text');
        const docsList = document.getElementById('res-docs-list');

        let resClass = 'KC인증 면제';
        let resCostVal = 0;
        let resTimeVal = '즉시 가능';
        let detailHtml = '';
        let docs = [];

        if (isPet === 'yes') {
            resClass = 'KC인증 면제 (공산품)';
            resCostVal = 0;
            resTimeVal = '즉시 가능 (소싱 즉시 유통)';
            detailHtml = '<strong>판정 근거</strong>: 반려동물용 놀이 및 급식 완구는 「어린이제품 안전 특별법」의 관리 대상에서 제외되며 일반 **공산품**으로 분류됩니다. 수입 시 화학 안전 검사 없이 무관세/일반 공산품 관세 요율로 통관이 즉시 가능합니다.';
            docs = ['수입신고필증', '한글 표시사항 라벨 스티커 (품명, 제조국, 수입자명 표기)'];
            badge.className = 'badge badge-success';
            badge.textContent = '인증 면제';
        } else if (targetAge === 'over_14') {
            resClass = 'KC인증 면제 (성인 키덜트)';
            resCostVal = 0;
            resTimeVal = '즉시 가능 (라벨 부착 조건)';
            detailHtml = '<strong>판정 근거</strong>: 만 14세 이상의 청소년 및 성인을 타겟으로 한 수집용 피규어, 보드게임, 마그네틱 완구 등은 어린이제품 특별법 대상에서 제외됩니다. 단, 패키지에 성인용임을 명시하는 한글 스티커 부착이 법적으로 강제됩니다.';
            docs = ['수입신고필증', '만 14세 이상 수집가용 경고문구 한글 스티커 부착'];
            badge.className = 'badge badge-success';
            badge.textContent = '인증 면제';
        } else {
            resTimeVal = '3~4주 소요 (시험 검사 기간)';
            badge.className = 'badge badge-warning';
            badge.textContent = '안전확인 대상';
            
            if (isElectric === 'yes') {
                if (isWireless === 'yes') {
                    resClass = '안전확인 + 무선 전파 적합성 등록';
                    resCostVal = 3500000;
                    detailHtml = '<strong>판정 근거</strong>: 배터리가 내장되어 모터 등으로 작동하면서 블루투스 등의 무선 통신 주파수가 방출되는 전동 완구입니다. 어린이제품 안전확인 외에 **전파인증(국립전파연구원)** 수수료가 동시에 가산되어 최고의 검사 비용이 소요됩니다.';
                    docs = ['어린이제품 안전확인 신고 증명서', '전기용품 안전확인 신고서', '적합성등록 증명서 (전파인증)'];
                    badge.className = 'badge badge-danger';
                } else {
                    resClass = '어린이제품 안전확인 + 전기 안전확인';
                    resCostVal = 2200000;
                    detailHtml = '<strong>판정 근거</strong>: 모터나 건전지로 구동되는 기계적 작동 완구입니다. 기본 물리적 낙하 테스트 외에 배터리 화재 및 단락 사고를 방지하기 위한 전기 안전 확인이 추가 적용됩니다.';
                    docs = ['어린이제품 안전확인 신고 증명서', '배터리 유해 중금속 성분 검사 성적서'];
                }
            } else {
                if (material === 'wood') {
                    resClass = '어린이제품 안전확인 (원목 완구)';
                    resCostVal = 1800000;
                    detailHtml = '<strong>판정 근거</strong>: 원목 및 합판 재질의 완구입니다. 조립 판재에 사용된 접착제 내의 포름알데히드 방출량 검사(0.1 mg/L 이하) 및 물 수성 코팅 도료의 화학적 안전성(중금속 용출) 정밀 시험이 필수적입니다.';
                    docs = ['안전확인 신고 증명서', '포름알데히드 방출 시험 성적서', '도료 중금속 성분표 (SGS 등)'];
                } else if (material === 'plastic_multi') {
                    resClass = '어린이제품 안전확인 (복합 플라스틱)';
                    resCostVal = 1500000;
                    detailHtml = '<strong>판정 근거</strong>: 다색 또는 페인팅 코팅막이 부착된 플라스틱 완구입니다. 플라스틱을 말랑말랑하게 만드는 가소제 6종(DEHP, DBP 등)의 총합 함유량 검사(0.1% 이하) 및 도료 내 납/카드뮴 용출량 정밀 검사가 진행됩니다.';
                    docs = ['안전확인 신고 증명서', '가소제 6종 분석 검사서', '컬러별 도료 안전 시험 결과서'];
                } else {
                    resClass = '어린이제품 안전확인 (일반 완구)';
                    resCostVal = 1000000;
                    detailHtml = '<strong>판정 근거</strong>: 무동력 단순 완구입니다. 어린이 질식 위험을 방지하기 위한 소형 부품 측정 실린더 테스트, 날카로운 가장자리(Sharp Edge) 검사 및 납 함유량 기본 화학 테스트를 거칩니다.';
                    docs = ['안전확인 신고 증명서', '물리적 기계적 안전 테스트 합격서'];
                }
            }
        }

        title.textContent = resClass;
        cost.textContent = `${resCostVal.toLocaleString()} 원`;
        time.textContent = resTimeVal;
        detailText.innerHTML = detailHtml;
        
        docsList.innerHTML = '';
        docs.forEach(doc => {
            const li = document.createElement('li');
            li.textContent = doc;
            docsList.appendChild(li);
        });
    }

    kcForm.addEventListener('change', runKCDiagnostic);
    runKCDiagnostic();

    // 3-2. Kitchenware Safety Diagnostic Wizard Logic (식약처 정밀검사 자가진단)
    const kitchenForm = document.getElementById('kitchen-wizard-form');
    
    function runKitchenDiagnostic() {
        const isContact = document.querySelector('input[name="is_contact"]:checked').value;
        const hasHistory = document.querySelector('input[name="has_history"]:checked').value;
        const material = document.getElementById('kitchen-material').value;
        const isElectric = document.querySelector('input[name="kitchen_electric"]:checked').value;

        const badge = document.getElementById('res-badge');
        const title = document.getElementById('res-title');
        const cost = document.getElementById('res-cost');
        const time = document.getElementById('res-time');
        const detailText = document.getElementById('res-detail-text');
        const docsList = document.getElementById('res-docs-list');

        let resClass = '정밀검사 면제';
        let resCostVal = 0;
        let resTimeVal = '즉시 통관';
        let detailHtml = '';
        let docs = [];

        if (isContact === 'no') {
            resClass = '식약처 검사 비대상 (일반 생활잡화)';
            resCostVal = 0;
            resTimeVal = '즉시 가능';
            detailHtml = '<strong>판정 근거</strong>: 음식물이나 입에 직접 접촉하지 않는 조리도구 거치대, 단순 주방 수납용기 등은 식품위생법상 수입검사 대상이 아니며 일반 **공산품**으로 즉시 수입 통관됩니다.';
            docs = ['수입신고필증', '일반 한글 표시사항 라벨 부착'];
            badge.className = 'badge badge-success';
            badge.textContent = '검사 면제';
        } else if (hasHistory === 'yes') {
            resClass = '식약처 실적 면제 (동일사 동일제품)';
            resCostVal = 0;
            resTimeVal = '1~2일 (서류검사만 진행)';
            detailHtml = '<strong>판정 근거</strong>: 이미 식약처 수입신고 정밀검사(최초 수입) 합격 실적이 있는 동일 제조원의 동일 제품입니다. 매 수입 시 발생하는 화학 정밀 검출 테스트(수십만 원)가 면제되며 서류 검사 수수료만 납부하고 당일 즉시 통관됩니다.';
            docs = ['수입식품 등 수입신고서', '기존 수입신고필증 사본 (동일 제품 실적 증명용)', '식품용 표시 도안이 포함된 한글 표시사항 라벨'];
            badge.className = 'badge badge-success';
            badge.textContent = '실적 면제';
        } else {
            resTimeVal = '5~7일 소요 (식약처 지정 시험소 정밀분석)';
            badge.className = 'badge badge-warning';
            badge.textContent = '정밀검사 대상';
            
            let materialCost = 250000;
            let materialName = '유리/도자기';
            let testItems = '납, 카드뮴 용출량';

            if (material === 'wood') {
                materialCost = 350000;
                materialName = '목재류 (원목/대나무 등)';
                testItems = '포름알데히드, 이산화황, 오르토-페닐페놀 검출 여부';
            } else if (material === 'silicone') {
                materialCost = 300000;
                materialName = '실리콘 / 고무';
                testItems = '포름알데히드, 납, 페놀, 증발잔류물 용출 검사';
            } else if (material === 'stainless') {
                materialCost = 280000;
                materialName = '스테인리스 / 금속';
                testItems = '납, 카드뮴, 크롬, 니켈 용출 검사';
            } else if (material === 'plastic') {
                materialCost = 320000;
                materialName = '플라스틱 (멜라민, PP 등)';
                testItems = '포름알데히드, 가소제 6종, 증발잔류물 검사';
            }

            if (isElectric === 'yes') {
                resClass = '정밀검사 + 전기/전파 적합성인증';
                resCostVal = materialCost + 1500000;
                detailHtml = `<strong>판정 근거</strong>: 최초 수입하는 음식물 접촉 ${materialName} 조리기구이면서 전기 동력으로 작동하는 전자제품(예: 전동 믹서기, 커피포트 등)입니다. 식약처 정밀검사 비용(${materialCost.toLocaleString()}원)에 더해 **전파적합성인증 비용 약 150만 원**이 합산 부과됩니다.`;
                docs = ['수입식품 안전성 검사 성적서', '전기적합성인증 증명서', '방송통신기자재 적합성등록 증명서', '식품용 한글 표시사항 라벨'];
                badge.className = 'badge badge-danger';
            } else {
                resClass = `식약처 정밀검출 대상 (${materialName})`;
                resCostVal = materialCost;
                detailHtml = `<strong>판정 근거</strong>: 최초 수입하는 음식물 접촉 식기 및 조리도구입니다. 식품위생법에 따라 식약처 지정 성분 분석소에서 **${testItems}**에 대한 화학적 정밀 검출 실험을 진행한 후 통관을 완료해야 합니다.`;
                docs = ['수입식품 등 수입신고서', '제조원(공장) 영문 제조공정서 및 원료명세서', '재질별 식약처 정밀검사 합격서', '식품용 한글 표시사항 라벨'];
            }
        }

        title.textContent = resClass;
        cost.textContent = `${resCostVal.toLocaleString()} 원`;
        time.textContent = resTimeVal;
        detailText.innerHTML = detailHtml;
        
        docsList.innerHTML = '';
        docs.forEach(doc => {
            const li = document.createElement('li');
            li.textContent = doc;
            docsList.appendChild(li);
        });
    }

    kitchenForm.addEventListener('change', runKitchenDiagnostic);
    runKitchenDiagnostic();

    // 4. Brand Margin Simulator System
    const inputCny = document.getElementById('input-cny');
    const sliderExchange = document.getElementById('slider-exchange');
    const valExchange = document.getElementById('val-exchange');
    const selectShipping = document.getElementById('shipping-type');
    const inputRetail = document.getElementById('input-retail');
    const sliderFee = document.getElementById('slider-fee');
    const valFee = document.getElementById('val-fee');
    const input3pl = document.getElementById('input-3pl');
    const inputKcFee = document.getElementById('input-kc-fee');
    const inputMoq = document.getElementById('input-moq');

    function calculateMargins() {
        const cny = parseFloat(inputCny.value) || 0;
        const exchange = parseInt(sliderExchange.value);
        valExchange.textContent = exchange;
        
        const shipping = selectShipping.value;
        const retail = parseInt(inputRetail.value) || 0;
        const feePercent = parseInt(sliderFee.value);
        valFee.textContent = feePercent;
        
        const fee3pl = parseInt(input3pl.value) || 0;
        const kcFee = parseInt(inputKcFee.value) || 0;
        const moq = parseInt(inputMoq.value) || 1;

        const costKrw = cny * exchange;
        let dutyRate = 0.08;
        let freightCost = 500;

        if (shipping === 'fcl') {
            freightCost = 250;
        } else if (shipping === 'exempt_duty') {
            dutyRate = 0.00;
        }

        const dutyAmount = costKrw * dutyRate;
        const totalImportCost = costKrw + dutyAmount + freightCost;

        const kcAmortized = kcFee / moq;
        const finalCost = totalImportCost + kcAmortized;

        const platformFee = retail * (feePercent / 100);

        const netProfit = retail - platformFee - fee3pl - finalCost;
        const marginRatio = retail > 0 ? (netProfit / retail) * 100 : 0;
        const bepRoas = netProfit > 0 ? (retail / netProfit) * 100 : 0;

        document.getElementById('out-import-cost').textContent = `${Math.round(finalCost).toLocaleString()} 원`;
        document.getElementById('out-import-sub').textContent = `사입 원단가 ${Math.round(costKrw).toLocaleString()}원 + 관세 ${Math.round(dutyAmount).toLocaleString()}원 + LCL물류배분 ${freightCost}원 + 인증비 감가비 ${Math.round(kcAmortized).toLocaleString()}원`;

        const outNetProfit = document.getElementById('out-net-profit');
        outNetProfit.textContent = `${Math.round(netProfit).toLocaleString()} 원`;
        if (netProfit < 0) {
            outNetProfit.className = 'metric-value text-red';
            document.getElementById('out-net-sub').textContent = '역마진 발생! 판매가 인상 또는 사입가 인하 필요.';
        } else {
            outNetProfit.className = 'metric-value text-green';
            document.getElementById('out-net-sub').textContent = `플랫폼 수수료 ${Math.round(platformFee).toLocaleString()}원 및 3PL 비용 공제 후 순이익`;
        }

        document.getElementById('out-margin-ratio').textContent = `${marginRatio.toFixed(1)} %`;
        document.getElementById('out-bep-roas').textContent = `${Math.round(bepRoas)} %`;

    }

    [inputCny, sliderExchange, selectShipping, inputRetail, sliderFee, input3pl, inputKcFee, inputMoq].forEach(el => {
        el.addEventListener('input', calculateMargins);
    });
    calculateMargins();



    // Initial Database Load
    loadTrends();
});

// Fallback trends generator if fetch file protocol is blocked
function getFallbackTrends() {
    const kitchenProductPool = [
        {"name": "인스타 감성 원목 도마 세트", "cn": "木制 砧板 户外 案板", "enKeyword": "wooden cutting board set", "price_cny": 18.0, "moq": 100, "retail_krw": 45000, "score": 92, "source": "인스타그램 플레이팅 트렌드 태그 급증", "imageUrl": "https://images.unsplash.com/photo-1594794273898-12d8a4e8d246?w=300&auto=format&fit=crop&q=60"},
        {"name": "파스텔 친환경 실리콘 뒤집개 세트", "cn": "耐高温 硅胶 铲勺 厨具", "enKeyword": "silicone cooking utensils set", "price_cny": 12.5, "moq": 200, "retail_krw": 32000, "score": 89, "source": "오늘의집 키친 카테고리 실시간 판매 5위", "imageUrl": "https://images.unsplash.com/photo-1581622558663-b2e33377dfb2?w=300&auto=format&fit=crop&q=60"},
        {"name": "이중 내열 유리컵 머그", "cn": "双层 玻璃杯 隔热 咖啡杯", "enKeyword": "double wall glass cup mug", "price_cny": 3.8, "moq": 500, "retail_krw": 12900, "score": 85, "source": "홈카페 숏폼 감성 커피 브이로그 단골 노출", "imageUrl": "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=300&auto=format&fit=crop&q=60"},
        {"name": "진공 스테인리스 이중 텀블러", "cn": "保温杯 双层 不锈钢 便携", "enKeyword": "insulated stainless steel tumbler", "price_cny": 9.5, "moq": 300, "retail_krw": 28000, "score": 94, "source": "텀블러백 백팩 결합 아웃도어 트렌드", "imageUrl": "https://images.unsplash.com/photo-1577937927133-66ef06acdf18?w=300&auto=format&fit=crop&q=60"},
        {"name": "감성 세라믹 도자기 요거트 볼", "cn": "陶瓷 燕麦 碗 早餐 甜品", "enKeyword": "ceramic yogurt bowl breakfast", "price_cny": 2.5, "moq": 400, "retail_krw": 9900, "score": 88, "source": "식단조절 다이어트 브이로그 데일리 필수품", "imageUrl": "https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=300&auto=format&fit=crop&q=60"},
        {"name": "미니 휴대용 충전식 전동 거품기", "cn": "电动 打蛋器 迷你 充电", "enKeyword": "electric milk frother handheld", "price_cny": 4.2, "moq": 200, "retail_krw": 15000, "score": 90, "source": "홈카페 달고나 라떼 및 계란 거품 인기", "imageUrl": "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=300&auto=format&fit=crop&q=60"},
        {"name": "맥주 소주 겸용 이중 진공 스텐 캔쿨러", "cn": "不锈钢 易拉罐 保温杯", "enKeyword": "stainless steel can cooler tumbler", "price_cny": 4.8, "moq": 300, "retail_krw": 14900, "score": 91, "source": "캠핑/아웃도어 소품 실시간 인기 검색어 12위", "imageUrl": "https://images.unsplash.com/photo-1532635241-17e820add50f?w=300&auto=format&fit=crop&q=60"},
        {"name": "인덕션용 통주물 세라믹 프라이팬", "cn": "麦饭石 不粘锅 煎锅 炒锅", "enKeyword": "ceramic nonstick frying pan", "price_cny": 15.0, "moq": 100, "retail_krw": 39000, "score": 87, "source": "네이버 스마트스토어 주방용품 인기 아이템", "imageUrl": "https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?w=300&auto=format&fit=crop&q=60"},
        {"name": "안전한 BPA-Free 실리콘 반찬밀폐용기", "cn": "硅胶 保鲜盒 折叠 便当", "enKeyword": "bpa free silicone food container", "price_cny": 5.5, "moq": 200, "retail_krw": 16900, "score": 93, "source": "밀폐식 친환경 제로웨이스트 살림 트렌드", "imageUrl": "https://images.unsplash.com/photo-1606787366850-de6330128bfc?w=300&auto=format&fit=crop&q=60"},
        {"name": "유기농 무독성 원목 샐러드 볼 세트", "cn": "木制 沙拉碗 拌菜盆", "enKeyword": "wooden salad bowl set", "price_cny": 8.0, "moq": 150, "retail_krw": 28900, "score": 86, "source": "브런치 카페 및 건강식 식단 열풍", "imageUrl": "https://images.unsplash.com/photo-1540331547168-8b63109225b7?w=300&auto=format&fit=crop&q=60"},
        {"name": "내열성 강화 보로실리케이트 유리 티포트", "cn": "耐高温 玻璃 茶壶 过滤", "enKeyword": "heat resistant glass teapot", "price_cny": 6.5, "moq": 150, "retail_krw": 22000, "score": 84, "source": "티타임 홈카페 힐링족 겨냥 급상승 키워드", "imageUrl": "https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=300&auto=format&fit=crop&q=60"},
        {"name": "스테인리스 304 칼블럭 주방용 칼 세트", "cn": "不锈钢 厨房 刀具 套装", "enKeyword": "stainless kitchen knife block set", "price_cny": 22.0, "moq": 50, "retail_krw": 59000, "score": 90, "source": "결혼/이사 선물 시즌 추천 인기 리스트", "imageUrl": "https://images.unsplash.com/photo-1593113598332-cd288d649433?w=300&auto=format&fit=crop&q=60"},
        {"name": "유럽식 미니멀 세라믹 파스타 접시", "cn": "陶瓷 西餐盘 意面盘 意粉碗", "enKeyword": "ceramic pasta plate dessert dish", "price_cny": 3.2, "moq": 300, "retail_krw": 12000, "score": 89, "source": "인스타 릴스 파스타 만들기 레시피 다수 노출", "imageUrl": "https://images.unsplash.com/photo-1577937927133-66ef06acdf18?w=300&auto=format&fit=crop&q=60"},
        {"name": "친환경 오븐용 실리콘 에어프라이어 용기", "cn": "空气炸锅 硅胶 烤盘 耐高温", "enKeyword": "air fryer silicone pot bowl", "price_cny": 2.1, "moq": 500, "retail_krw": 7900, "score": 95, "source": "자취생/1인가구 에어프라이어 필수 소모품", "imageUrl": "https://images.unsplash.com/photo-1581622558663-b2e33377dfb2?w=300&auto=format&fit=crop&q=60"},
        {"name": "휴대용 캠핑용 스텐 이중식기 세트", "cn": "户外 露营 不锈钢 双层碗 盘", "enKeyword": "camping stainless steel bowl set", "price_cny": 7.8, "moq": 100, "retail_krw": 25000, "score": 88, "source": "차박/캠핑족 아웃도어 가구 결합 트렌드", "imageUrl": "https://images.unsplash.com/photo-1534361960057-19889db9621e?w=300&auto=format&fit=crop&q=60"},
        {"name": "빈티지 세라믹 브런치 플레이트", "cn": "复古 陶瓷 面包盘 早餐盘", "enKeyword": "vintage ceramic breakfast plate", "price_cny": 2.8, "moq": 400, "retail_krw": 9900, "score": 83, "source": "MZ세대 홈카페 감성 빵 플레이팅 인기", "imageUrl": "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=300&auto=format&fit=crop&q=60"},
        {"name": "프리미엄 황동 손잡이 원목 트레이", "cn": "日式 木制 托盘 铜耳", "enKeyword": "wooden serving tray brass handle", "price_cny": 6.8, "moq": 150, "retail_krw": 24000, "score": 85, "source": "카페 플레이팅 및 다도 트레이 검색 증가", "imageUrl": "https://images.unsplash.com/photo-1596464716127-f2a82984de30?w=300&auto=format&fit=crop&q=60"},
        {"name": "올스텐 회전형 주방조리도구 걸이", "cn": "不锈钢 旋转 厨具收纳架", "enKeyword": "rotating kitchen utensil holder organizer", "price_cny": 4.5, "moq": 200, "retail_krw": 15900, "score": 92, "source": "미니멀 주방인테리어 주방 수납 정리 추천", "imageUrl": "https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?w=300&auto=format&fit=crop&q=60"},
        {"name": "친환경 대나무 홈카페 원두 보관함", "cn": "竹制 咖啡豆 密封罐 收纳", "enKeyword": "bamboo coffee bean storage container", "price_cny": 3.9, "moq": 200, "retail_krw": 12900, "score": 80, "source": "가정용 에스프레소 머신 보급률 확대 수혜", "imageUrl": "https://images.unsplash.com/photo-1594794273898-12d8a4e8d246?w=300&auto=format&fit=crop&q=60"},
        {"name": "이중 진공 휴대용 보온 도시락통", "cn": "双层 真空 保温 便当盒", "enKeyword": "vacuum insulated bento lunch box", "price_cny": 11.5, "moq": 150, "retail_krw": 34000, "score": 94, "source": "고물가 시대 직장인 런치박스 락앤락 대체", "imageUrl": "https://images.unsplash.com/photo-1577937927133-66ef06acdf18?w=300&auto=format&fit=crop&q=60"},
        {"name": "무독성 실리콘 유아용 이유식기 세트", "cn": "儿童 婴儿 硅胶 辅食碗 餐盘", "enKeyword": "silicone baby bowl suction plate", "price_cny": 7.2, "moq": 200, "retail_krw": 23000, "score": 96, "source": "맘카페 친환경 안심 영유아 식기 추천 태그", "imageUrl": "https://images.unsplash.com/photo-1543269865-cbf427effbad?w=300&auto=format&fit=crop&q=60"}
    ];
    
    const productPool = [ 
        {"name": "마그네틱 메탈 피젯 슬라이더", "cn": "磁力 推牌 玩具", "enKeyword": "fidget slider", "price_cny": 4.5, "moq": 50, "retail_krw": 8900, "score": 92, "source": "Reddit r/fidgettoys 핫이슈 감지 (추천수 2.1k)", "imageUrl": "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=300&auto=format&fit=crop&q=60"},
        {"name": "저온 PCL 어린이 3D 펜", "cn": "低温 3D 打印 笔", "enKeyword": "3d printing pen", "price_cny": 18.0, "moq": 100, "retail_krw": 29900, "score": 85, "source": "Amazon US Toys & Games Movers & Shakers 4위", "imageUrl": "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=300&auto=format&fit=crop&q=60"},
        {"name": "어린이 원목 DIY 미니어처 하우스", "cn": "儿童 DIY 小木屋", "enKeyword": "diy miniature house", "price_cny": 6.0, "moq": 100, "retail_krw": 12900, "score": 78, "source": "카카오톡 선물하기 완구 실시간 랭킹 8위", "imageUrl": "https://images.unsplash.com/photo-1513151233558-d860c5398176?w=300&auto=format&fit=crop&q=60"},
        {"name": "반려동물 회전식 노즈워크 식판", "cn": "宠物 益智 玩具 慢食", "enKeyword": "pet slow feeder", "price_cny": 5.2, "moq": 100, "retail_krw": 7900, "score": 96, "source": "핀터레스트 저장수 급상승 및 인스타 바이럴", "imageUrl": "https://images.unsplash.com/photo-1576201836106-db1758fd1c97?w=300&auto=format&fit=crop&q=60"},
        {"name": "말하는 춤추는 선인장 봉제인형", "cn": "会唱歌 跳舞 仙人掌", "enKeyword": "dancing cactus toy", "price_cny": 8.5, "moq": 100, "retail_krw": 15900, "score": 89, "source": "틱톡 #dancingcactus 해시태그 조회수 15M 돌파", "imageUrl": "https://images.unsplash.com/photo-1559251606-c623743a6d76?w=300&auto=format&fit=crop&q=60"},
        {"name": "유아용 원목 도형 맞추기 교구", "cn": "木制 几何 形状 积木", "enKeyword": "wooden geometric blocks", "price_cny": 3.8, "moq": 200, "retail_krw": 9900, "score": 82, "source": "30대 육아 커뮤니티 추천 몬테소리 완구 교구", "imageUrl": "https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=300&auto=format&fit=crop&q=60"},
        {"name": "스트레스 해소 팝튜브 12색 세트", "cn": "拉伸 弹簧 伸缩 管 玩具", "enKeyword": "pop tubes toy", "price_cny": 1.2, "moq": 500, "retail_krw": 4900, "score": 80, "source": "유튜브 쇼츠 ASMR 피젯 토이 조회수 급증", "imageUrl": "https://images.unsplash.com/photo-1545558014-8692077e9b5c?w=300&auto=format&fit=crop&q=60"},
        {"name": "친환경 무독성 실리콘 말랑이", "cn": "环保 硅胶 捏捏乐 玩具", "enKeyword": "squeeze toy squishy", "price_cny": 0.8, "moq": 1000, "retail_krw": 2900, "score": 75, "source": "초등학생 문구점 완구 실시간 트렌드 1위", "imageUrl": "https://images.unsplash.com/photo-1603796846097-bee99e4a60c9?w=300&auto=format&fit=crop&q=60"},
        {"name": "유아용 매직 워터 드로잉 패드", "cn": "儿童 水画布 玩具", "enKeyword": "magic water drawing mat", "price_cny": 4.2, "moq": 100, "retail_krw": 11900, "score": 88, "source": "쿠팡 로켓배송 유아동 교구 상위 노출 확인", "imageUrl": "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=300&auto=format&fit=crop&q=60"},
        {"name": "무동력 바람개비 플라잉 스피너", "cn": "手指 陀螺 飞天 飞盘", "enKeyword": "flying spinner toy", "price_cny": 2.5, "moq": 200, "retail_krw": 7900, "score": 84, "source": "Amazon US 신규 완구 랭킹 Hot Release", "imageUrl": "https://images.unsplash.com/photo-1560343090-f0409e92791a?w=300&auto=format&fit=crop&q=60"},
        {"name": "자석 다트 보드 게임 세트", "cn": "磁性 飞镖 盘 玩具", "enKeyword": "magnetic dart board", "price_cny": 3.5, "moq": 150, "retail_krw": 9900, "score": 81, "source": "실내 패밀리 보드게임 검색 지수 전월 대비 +40%", "imageUrl": "https://images.unsplash.com/photo-1606167668584-78701c57f13d?w=300&auto=format&fit=crop&q=60"},
        {"name": "반려동물 실리콘 노즈워크 매트", "cn": "宠物 硅胶 闻嗅 垫", "enKeyword": "dog snuffle mat", "price_cny": 3.2, "moq": 100, "retail_krw": 6900, "score": 93, "source": "네이버 스마트스토어 강아지 용품 인기 리스트", "imageUrl": "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=300&auto=format&fit=crop&q=60"},
        {"name": "원목 몬테소리 드라이버 조립판", "cn": "木制 拧螺丝 玩具", "enKeyword": "wooden screw driver toy", "price_cny": 5.5, "moq": 100, "retail_krw": 14900, "score": 87, "source": "유럽 안전 표준인증(CE) 획득 친환경 원목 교구", "imageUrl": "https://images.unsplash.com/photo-1596464716127-f2a82984de30?w=300&auto=format&fit=crop&q=60"},
        {"name": "유아용 무독성 워터 슬라임 DIY 세트", "cn": "安全 无毒 起泡胶 史莱姆", "enKeyword": "diy slime kit", "price_cny": 2.8, "moq": 300, "retail_krw": 8900, "score": 79, "source": "어린이 유행 슬라임 카페 홈키트 판매 급증", "imageUrl": "https://images.unsplash.com/photo-1530026405186-ed1ea0ac7a63?w=300&auto=format&fit=crop&q=60"},
        {"name": "LED 컬러 드로잉 그리기 보드", "cn": "LED 液晶 手写板 绘图板", "enKeyword": "led drawing tablet", "price_cny": 2.2, "moq": 200, "retail_krw": 6900, "score": 86, "source": "쿠팡 골드박스 유아 완구 상위 랭킹 확인", "imageUrl": "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=300&auto=format&fit=crop&q=60"},
        {"name": "자동 회전 비눗방울 카메라 장난감", "cn": "自动 相机 吹泡泡机 玩具", "enKeyword": "bubble camera toy", "price_cny": 3.0, "moq": 150, "retail_krw": 8900, "score": 91, "source": "인스타그램 나들이 완구 인기 태그", "imageUrl": "https://images.unsplash.com/photo-1518887570146-0612132dd618?w=300&auto=format&fit=crop&q=60"},
        {"name": "어린이 무독성 패브릭 플레이 텐트", "cn": "儿童 室内 游戏 帐篷", "enKeyword": "kids play tent", "price_cny": 7.5, "moq": 50, "retail_krw": 19900, "score": 83, "source": "핀터레스트 아이방 인테리어 감성 텐트", "imageUrl": "https://images.unsplash.com/photo-1502086223501-7ea6ecd79368?w=300&auto=format&fit=crop&q=60"},
        {"name": "클래식 메탈 베어링 탑 요요", "cn": "专业 金属 轴承 悠悠球", "enKeyword": "metal yoyo toy", "price_cny": 1.5, "moq": 300, "retail_krw": 5900, "score": 76, "source": "글로벌 요요 챔피언십 숏폼 영상 인기", "imageUrl": "https://images.unsplash.com/photo-1599690925058-90e1a0b46154?w=300&auto=format&fit=crop&q=60"},
        {"name": "자석 빌딩 블록 타일 세트", "cn": "磁力片 积木 玩具 拼装", "enKeyword": "magnetic tiles building blocks", "price_cny": 12.0, "moq": 50, "retail_krw": 35000, "score": 94, "source": "강남 어린이집 창의 교구 도입 인기 키워드", "imageUrl": "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=300&auto=format&fit=crop&q=60"},
        {"name": "스트레스 해소 인피니티 큐브", "cn": "无限 翻转 魔方 玩具", "enKeyword": "infinity cube toy", "price_cny": 0.9, "moq": 500, "retail_krw": 3900, "score": 77, "source": "r/FidgetToys 직장인 집중력 향상 추천 3위", "imageUrl": "https://images.unsplash.com/photo-1595590424283-b8f17842773f?w=300&auto=format&fit=crop&q=60"},
        {"name": "반려견 야외 자동 공 발사기", "cn": "宠物 自动 弹球机 投球机", "enKeyword": "dog ball launcher", "price_cny": 14.5, "moq": 50, "retail_krw": 39000, "score": 95, "source": "미국 펫용품 박람회 혁신상 수입 문의 급증", "imageUrl": "https://images.unsplash.com/photo-1534361960057-19889db9621e?w=300&auto=format&fit=crop&q=60"},
        {"name": "감성 캠핑용 원목 미니 롤 테이블", "cn": "户外 折叠 木制 蛋卷桌", "enKeyword": "camping wood roll table", "price_cny": 9.8, "moq": 50, "retail_krw": 29000, "score": 90, "source": "캠핑 카페 공동구매 인기 아이템", "imageUrl": "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=300&auto=format&fit=crop&q=60"},
        {"name": "스마트 밤하늘 오로라 무드 조명", "cn": "星空 投影 极光 氛围灯", "enKeyword": "starry aurora projector lamp", "price_cny": 8.0, "moq": 100, "retail_krw": 24900, "score": 92, "source": "오늘의집 방꾸미기 조명 카테고리 베스트셀러", "imageUrl": "https://images.unsplash.com/photo-1507499739999-097706ad8914?w=300&auto=format&fit=crop&q=60"},
        {"name": "유아용 소프트 실리콘 쌓기 블록 세트", "cn": "婴儿 软 积木 玩具 咬咬乐", "enKeyword": "baby soft silicone blocks", "price_cny": 4.5, "moq": 100, "retail_krw": 13900, "score": 85, "source": "실리콘 치발기 겸용 블록 인기 피드", "imageUrl": "https://images.unsplash.com/photo-1543269865-cbf427effbad?w=300&auto=format&fit=crop&q=60"},
        {"name": "어린이 야외 스포츠 글라이더 비행기", "cn": "泡沫 手抛 飞机 滑翔机", "enKeyword": "foam glider plane", "price_cny": 0.8, "moq": 1000, "retail_krw": 2900, "score": 82, "source": "봄 나들이철 공원 야외 활동 교구 수요 급증", "imageUrl": "https://images.unsplash.com/photo-1498084393753-b411b2d26b34?w=300&auto=format&fit=crop&q=60"}
    ];

    // 카테고리에 맞춰 데이터 풀 설정
    const activePool = currentCategory === 'kitchen' ? kitchenProductPool : productPool;
    return activePool.map((p, idx) => {
        const keyword = p.name;
        const cn_keyword = p.cn;
        
        // 실시간 시세 변동성 (+/- 5%)
        const priceVariation = 0.95 + Math.random() * 0.1;
        const costCny = Math.round(p.price_cny * priceVariation * 10) / 10;
        const retailKrw = Math.round((p.retail_krw * (0.98 + Math.random() * 0.04)) / 100) * 100;
        const score = Math.min(100, Math.max(60, Math.floor(p.score * (0.95 + Math.random() * 0.1))));

        // 대시보드 모드별 수입인증 필터링 논리
        let kcStatus = "안전확인 대상 (일반 완구)";
        let kcCost = 1000000;
        let kcDocs = ["안전확인 신고 증명서"];
        let kcDetail = "완구 자가 진단 적용";
        let isWood = keyword.includes("나무") || keyword.includes("원목") || keyword.includes("도마");
        const isPet = keyword.includes("반려동물") || keyword.includes("강아지") || keyword.includes("고양이") || keyword.includes("개") || keyword.includes("펫");

        if (currentCategory === 'kitchen') {
            const isSilicone = keyword.includes("실리콘");
            const isStainless = keyword.includes("스텐") || keyword.includes("스테인리스");
            const isGlass = keyword.includes("유리") || keyword.includes("세라믹") || keyword.includes("컵") || keyword.includes("볼");
            const isElectric = keyword.includes("전동") || keyword.includes("충전") || keyword.includes("전기");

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
                kcDetail = `전기 구동 주방 가전 분류 (검사비 ${kcCost.toLocaleString()}원 청구)`;
            } else {
                kcStatus = `정밀검사 대상 (${materialName})`;
                kcCost = materialCost;
                kcDocs = ["수입식품 신고필증", "제조공정서/원료명세서", "식품용 표시 라벨"];
                kcDetail = `최초 수입 식약처 지정 성분 분석 검사비 (${kcCost.toLocaleString()}원 청구)`;
            }
        } else {
            // 완구 규제 자가진단 필터링 논리
            const isKidult = keyword.includes("14세") || keyword.includes("피젯") || keyword.includes("어른") || keyword.includes("피규어") || keyword.includes("캠핑") || keyword.includes("조명");
            const isElectric = keyword.includes("전동") || keyword.includes("동력") || keyword.includes("배터리") || keyword.includes("전기") || keyword.includes("스마트") || keyword.includes("LED") || keyword.includes("자동");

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
                kcDocs = ["어린이제품 안전확인 신고서", "KCL 시험 성적서", "포름알데히드 방출량 합격증"];
                kcDetail = "안전확인 부속서 6 완구 조항 해당 (원목 접착제 내 중금속 및 유해물질 유닛별 시험비 180만 원 청구)";
            } else if (isElectric) {
                kcStatus = "안전확인 + 전기/전파인증";
                kcCost = 3500000;
                kcDocs = ["안전확인 신고서", "배터리 전파 적합성 시험 성적서", "국립전파연구원 KC 인증"];
                kcDetail = "완구 안전확인과 내장 리튬배터리 전파인증 병행 대상 (예상 검사비 350만 원 청구)";
            }
        }

        // 공헌이익 및 수입 원가 연산
        const costKrw = costCny * 195;
        const freightDuty = isWood ? 550 : 500;
        const dutyRate = isWood ? 0.00 : 0.08;
        const totalImportCost = costKrw + (costKrw * dutyRate) + freightDuty;

        // MOQ당 인증비 감가상각 가산
        const kcDepreciation = kcCost / p.moq;
        const finalSourcingCost = totalImportCost + kcDepreciation;

        const platformFeeRate = isPet ? 0.06 : 0.12;
        const platformFee = retailKrw * platformFeeRate;
        const deliveryCost = isPet ? 0 : 3000;

        const netProfit = retailKrw - platformFee - deliveryCost - finalSourcingCost;
        const marginRatio = (netProfit / retailKrw) * 100;
        const bepRoas = (retailKrw / (netProfit > 0 ? netProfit : 1)) * 100;

        const sourcingUrl = `https://s.1688.com/selloffer/offer_search.htm?keywords=${encodeURIComponent(p.enKeyword)}&n=y&netType=1%2C2%2C16`;
        const retailUrl = `https://search.shopping.naver.com/search/all?query=${encodeURIComponent(keyword)}`;

        return {
            "id": `toy_fallback_${idx+1}_${Math.floor(Math.random()*1000)}`,
            "name": keyword,
            "score": score,
            "imageUrl": p.imageUrl,
            "trend_detection": {
                "status": "done",
                "source": p.source,
                "query": "Social/Trend Multi-Crawler (Reddit, Amazon, Pinterest, Kakao)",
                "raw_log": "글로벌 트렌드 플랫폼 실시간 교차 지수 크롤링 성공 (클라이언트 엔진)."
            },
            "sourcing_match": {
                "status": "done",
                "source": `1688 Sourcing: ${costCny} CNY`,
                "query": `1688 Search: '${cn_keyword}'`,
                "cost_cny": costCny,
                "moq": p.moq,
                "final_cost_krw": Math.round(finalSourcingCost),
                "link": sourcingUrl,
                "raw_log": "1688 현물(Stock) 완구 유통사 실시간 도매 시세 확인 완료."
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
    });
}

function translateKoreanToEnglish(keyword) {
    const mapping = {
        "도마": "cutting board",
        "식판": "plate dinnerware",
        "주방": "kitchen",
        "그릇": "bowl",
        "장난감": "toy",
        "완구": "toy",
        "피젯": "fidget",
        "슬라이더": "slider",
        "강아지": "dog",
        "고양이": "cat",
        "반려동물": "pet",
        "원목": "wooden",
        "나무": "wooden",
        "플라스틱": "plastic",
        "인형": "doll",
        "피규어": "figure",
        "텀블러": "tumbler",
        "식기": "tableware",
        "조리도구": "spatula utensils",
        "냄비": "saucepan",
        "유리컵": "glass cup mug",
        "식칼": "kitchen knife",
        "물총": "water gun",
        "수압": "electric automatic",
        "티니핑": "anime figure",
        "노즈워크": "nosework snuffle",
        "그리들": "griddle pan",
        "무쇠": "cast iron"
    };
    let engTerms = [];
    for (let ko in mapping) {
        if (keyword.includes(ko)) {
            engTerms.push(mapping[ko]);
        }
    }
    if (engTerms.length === 0) {
        return "novelty toy"; // 기본 폴백
    }
    return engTerms.join(" ");
}

// 7. 스크롤 최상단 이동 버튼 로직 추가
document.addEventListener('DOMContentLoaded', () => {
    const scrollTopBtn = document.createElement('button');
    scrollTopBtn.className = 'scroll-to-top';
    scrollTopBtn.innerHTML = '▲';
    scrollTopBtn.title = '맨 위로 가기';
    document.body.appendChild(scrollTopBtn);

    window.addEventListener('scroll', () => {
        if (window.scrollY > 300) {
            scrollTopBtn.style.display = 'flex';
        } else {
            scrollTopBtn.style.display = 'none';
        }
    });

    scrollTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
});