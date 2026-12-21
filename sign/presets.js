// 자주 쓰는 계약서 양식의 칸 배치 (계약서 내용은 담지 않고 위치만 기억합니다)
export const PRESETS = [
  {
    name: '자문 용역 계약서 (3쪽, 갑 도장 인쇄본)',
    note: '3쪽 서명란 기준: 계약일·법인등록번호·사업자등록번호·을 서명·생년월일·주소·연락처·이메일',
    pages: 3,
    fields: [
      {
        "id": "date",
        "type": "date",
        "page": 2,
        "x": 0.4202,
        "y": 0.1912,
        "w": 0.1614,
        "h": 0.0226,
        "label": "계약일(서명한 날)",
        "cover": true,
        "align": "center"
      },
      {
        "id": "corpNo",
        "type": "companyText",
        "page": 2,
        "x": 0.2387,
        "y": 0.4163,
        "w": 0.2319,
        "h": 0.0297,
        "label": "법인등록번호",
        "value": "121111-0050820"
      },
      {
        "id": "bizNo",
        "type": "companyText",
        "page": 2,
        "x": 0.2387,
        "y": 0.4531,
        "w": 0.2319,
        "h": 0.0297,
        "label": "사업자등록번호",
        "value": "237-88-03816"
      },
      {
        "id": "psig",
        "type": "partySig",
        "page": 2,
        "x": 0.7194,
        "y": 0.2803,
        "w": 0.1748,
        "h": 0.0356,
        "label": "을 서명"
      },
      {
        "id": "birth",
        "type": "partyText",
        "page": 2,
        "x": 0.6538,
        "y": 0.3195,
        "w": 0.237,
        "h": 0.0309,
        "label": "생년월일",
        "required": true
      },
      {
        "id": "addr",
        "type": "partyText",
        "page": 2,
        "x": 0.6538,
        "y": 0.3563,
        "w": 0.237,
        "h": 0.0309,
        "label": "주소",
        "required": true
      },
      {
        "id": "phone",
        "type": "partyText",
        "page": 2,
        "x": 0.6538,
        "y": 0.3937,
        "w": 0.237,
        "h": 0.0309,
        "label": "연락처",
        "required": true
      },
      {
        "id": "email",
        "type": "partyText",
        "page": 2,
        "x": 0.6538,
        "y": 0.4306,
        "w": 0.237,
        "h": 0.0309,
        "label": "이메일",
        "required": true,
        "prefill": "email"
      }
    ]
  }
];
