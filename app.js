/* app.js - 트렌드 소싱 마진 분석기 */

// 수집된 트렌드 데이터 (crawler 실행 시 자동 교체됨)
var trendsData = [];

const CAT_LABEL = { toy: '완구/키덜트', pet: '반려동물', kitchen: '주방/식기' };

// ── 탭 전환
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
  });
});

// ── 트렌드 피드 렌더링
function renderFeed() {
  const searchVal = (document.getElementById('search-input').value || '').trim().toLowerCase();
  const catVal    = document.getElementById('cat-filter').value;
  const marginVal = document.getElementById('margin-filter').value;

  let items = trendsData.filter(item => {
    if (searchVal && !item.name.toLowerCase().includes(searchVal)) return false;
    if (catVal !== 'all' && item.cat !== catVal) return false;
    if (marginVal === 'pos' && item.margin_rate <= 0) return false;
    if (marginVal === '30' && item.margin_rate < 30) return false;
    return true;
  });

  const grid = document.getElementById('feed-grid');

  if (items.length === 0) {
    grid.innerHTML = '<p style="color:var(--text-dim);padding:40px 0;">조건에 맞는 상품이 없습니다.</p>';
    return;
  }

  grid.innerHTML = items.map(item => {
    const profitColor = item.net_profit > 0 ? 'text-green' : 'text-red';
    const marginColor = item.margin_rate >= 30 ? 'text-emerald' : item.margin_rate > 0 ? 'text-orange' : 'text-red';
    return `
      <div class="card trend-card">
        <div class="card-header">
          <span class="card-name">${item.name}</span>
          <span class="badge badge-mall">${item.mall}</span>
        </div>
        <div class="kc-label">${item.kc_label}</div>
        <div class="card-metrics">
          <div class="metric">
            <label>국내 판매가</label>
            <span>${item.retail_krw.toLocaleString()}원</span>
          </div>
          <div class="metric">
            <label>1688 추정 사입가</label>
            <span class="text-blue">${item.price_cny} 위안</span>
          </div>
          <div class="metric">
            <label>수입 원가 (유닛)</label>
            <span>${item.import_cost.toLocaleString()}원</span>
          </div>
          <div class="metric">
            <label>유닛당 순이익</label>
            <span class="${profitColor}">${item.net_profit.toLocaleString()}원</span>
          </div>
        </div>
        <div class="card-metrics" style="grid-template-columns:1fr 1fr;margin-bottom:14px;">
          <div class="metric">
            <label>마진율</label>
            <span class="${marginColor}">${item.margin_rate}%</span>
          </div>
          <div class="metric">
            <label>BEP ROAS</label>
            <span class="text-orange">${item.bep_roas > 9000 ? '적자' : item.bep_roas + '%'}</span>
          </div>
        </div>
        <div class="card-footer">
          <a href="${item.link_1688}" target="_blank" class="btn btn-primary">1688 소싱 보기</a>
          <a href="${item.link_naver}" target="_blank" class="btn btn-secondary">네이버 쇼핑 확인</a>
        </div>
      </div>
    `;
  }).join('');
}

document.getElementById('search-input').addEventListener('input', renderFeed);
document.getElementById('cat-filter').addEventListener('change', renderFeed);
document.getElementById('margin-filter').addEventListener('change', renderFeed);

// ── 마진 계산기
function calcMargins() {
  const cny      = parseFloat(document.getElementById('c-cny').value) || 0;
  const rate     = parseInt(document.getElementById('c-rate').value);
  const duty     = parseFloat(document.getElementById('c-duty').value);
  const retail   = parseInt(document.getElementById('c-retail').value) || 0;
  const feeRate  = parseInt(document.getElementById('c-fee').value) / 100;
  const delivery = parseInt(document.getElementById('c-delivery').value) || 0;
  const kcCost   = parseInt(document.getElementById('c-kc').value) || 0;
  const moq      = parseInt(document.getElementById('c-moq').value) || 1;

  document.getElementById('c-rate-val').textContent = rate;
  document.getElementById('c-fee-val').textContent = Math.round(feeRate * 100);

  const importCost  = cny * rate * (1 + duty) + 500;
  const kcPerUnit   = kcCost / moq;
  const totalCost   = importCost + kcPerUnit;
  const platformFee = retail * feeRate;
  const netProfit   = retail - platformFee - delivery - totalCost;
  const marginRate  = retail > 0 ? (netProfit / retail * 100) : 0;
  const bepRoas     = netProfit > 0 ? Math.round(retail / netProfit * 100) : 99999;

  document.getElementById('r-import').textContent = Math.round(totalCost).toLocaleString() + '원';
  document.getElementById('r-fee').textContent    = Math.round(platformFee).toLocaleString() + '원';
  document.getElementById('r-net').textContent    = Math.round(netProfit).toLocaleString() + '원';
  document.getElementById('r-net').className      = netProfit >= 0 ? 'text-green' : 'text-red';
  document.getElementById('r-margin').textContent = marginRate.toFixed(1) + '%';
  document.getElementById('r-roas').textContent   = bepRoas > 9000 ? '적자' : bepRoas + '%';

  const verdict = document.getElementById('r-verdict');
  if (marginRate >= 30) {
    verdict.textContent = '우수한 수익성입니다. 소싱 적극 검토 추천!';
    verdict.className = 'verdict good';
  } else if (marginRate > 0) {
    verdict.textContent = '소량으로 테스트 소싱 후 확인해보세요.';
    verdict.className = 'verdict mid';
  } else {
    verdict.textContent = '현재 가격 기준으로는 수익이 나지 않습니다.';
    verdict.className = 'verdict bad';
  }
}

document.querySelectorAll('#tab-calc input, #tab-calc select').forEach(el => {
  el.addEventListener('input', calcMargins);
});

// ── 초기 실행
function init() {
  // trends.json 파일에서 데이터 로드 시도
  fetch('trends.json')
    .then(r => r.json())
    .then(data => {
      trendsData = data;
      renderFeed();
    })
    .catch(() => {
      // file:// 프로토콜에서는 fetch가 막히므로 var trendsData 사용
      if (trendsData && trendsData.length > 0) {
        renderFeed();
      } else {
        document.getElementById('feed-grid').innerHTML =
          '<p style="color:var(--text-dim);padding:40px 0;line-height:2">' +
          '트렌드 데이터가 없습니다.<br>' +
          '<strong style="color:var(--text)">트렌드_수집하기.bat</strong> 파일을 먼저 실행해 주세요.' +
          '</p>';
      }
    });
  calcMargins();
}

init();
