# Kimchi Hunter 🌶️

**실시간 김치 프리미엄 트래커.** Upbit (KRW) ↔ Binance (USDT) 가격 차이를 5초마다 추적해서 차익거래 기회를 찾아냅니다.

- **운영비 0원.** 외부 유료 API / API 키 / 회원가입 일절 없음. Upbit·Binance 공개 엔드포인트만 사용.
- **자체 호스팅.** 본인 PC, 라즈베리파이, Vercel free tier 어디든 띄우면 끝.
- **18개 주요 코인.** BTC/ETH/XRP/SOL/ADA/DOGE/AVAX/DOT/LINK/POL/TRX/ATOM/NEAR/ARB/APT/SUI/SEI/INJ.

## 실행

```powershell
npm install
npm run dev
# http://localhost:3000
```

API 키 필요 없음. 그냥 켜면 돕니다.

## 구조

```
app/
  page.tsx                  대시보드 (5초 폴링)
  api/prices/route.ts       Upbit + Binance 동시 호출, 김프 계산
lib/
  coins.ts                  추적할 코인 목록 (Upbit market ↔ Binance symbol 매핑)
  types.ts
components/
  PremiumTable.tsx          코인별 가격/프리미엄 테이블
  StatBar.tsx               USDT/KRW, 평균/최고 프리미엄, 갱신 시각
```

## 김치 프리미엄 계산식

```
implied_krw = binance_usdt_price × upbit_usdt_krw_price
premium_pct = (upbit_krw_price - implied_krw) / implied_krw × 100
```

USDT/KRW 환율도 외부 FX API 안 씀 — Upbit의 USDT/KRW 시세를 그대로 사용. 외부 의존성 0.

## 어떻게 돈을 버나

이 도구는 **신호만** 보여줍니다. 실제 차익을 실현하려면:

1. **+3% 이상 프리미엄** = Binance에서 사서 → 자기 Upbit 지갑으로 전송 → Upbit에서 매도
2. **−1% 이하 (역프리미엄)** = Upbit에서 사서 → Binance로 전송 → 매도

**고려 변수:**
- 출금 수수료 (코인별 다름, BTC 0.0009 / ETH 0.005 등)
- 송금 시간 동안 가격 변동 리스크 (코인 선택이 핵심 — TRX/XRP/SOL 처럼 빠른 체인이 유리)
- 슬리피지 (호가 얇은 코인일수록 큼)
- USDT 환전 / KRW 출금시 은행 송금료
- **세금**: 한국은 2027년부터 가상자산 양도소득세 22% 시행 예정

신호 = 기회. 실행 = 본인 책임.

## 자체 호스팅 / 배포

```powershell
# 빌드
npm run build
npm run start          # 프로덕션 모드 :3000

# 또는 Vercel (free tier로 충분)
npx vercel --prod
```

라즈베리파이 24/7 운영시 전기료 ~월 1천원. 그게 OPEX 전부.

## 확장 아이디어 (선택)

- **푸시 알림**: 프리미엄 임계값 넘으면 텔레그램/디스코드 봇으로 통보
- **WebSocket**: 5초 폴링 대신 Upbit/Binance 웹소켓 → 100ms 단위 갱신
- **백테스트**: 과거 김프 데이터 기록 → 평균/표준편차 분석
- **Bybit/OKX 추가**: 비교 거래소 늘리면 차익 기회 다양화
- **자동매매**: Upbit·Binance API 키 등록 → 임계값 도달시 주문 (이건 본인 위험)

확장은 필요하면 그때.
