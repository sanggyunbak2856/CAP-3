using { managed } from '@sap/cds/common';

namespace fi.document;

entity Company {
  key code : String(4);
  name     : String(60);
}

entity Currency {
  key code : String(3);     // KRW, USD ...
  name     : String(30);
}

entity DocumentType {
  key code : String(2);     // SA, KR ...
  name     : String(60);
}

entity LedgerGroup {
  key code : String(10);
  name     : String(60);
}

entity BusinessArea {
  key code : String(4);
  name     : String(60);
}

entity GLAccount {
  key id   : String(8);
  name     : String(120);
}

entity DocumentHeader : managed {
  key id                 : UUID;

  company                : Association to Company       not null; // 회사 코드*
  postingDate            : Date                         not null; // 분개일*
  documentDate           : Date                         not null; // 전기일*
  documentType           : Association to DocumentType  not null; // 분개 유형*
  currency               : Association to Currency      not null; // 거래 통화*

  period                 : Integer;                               // 기간
  translationDate        : Date;                                  // 환산일
  exchangeRate           : Decimal(11,6);                         // 환율
  ledgerGroup            : Association to LedgerGroup;            // 원장 그룹
  tradingPartner         : Association to Company;                // 회사 간 거래
  partnerBusinessArea    : Association to BusinessArea;           // 파트너 사업 영역
  headerText             : String(120);                           // 헤더 텍스트
  reference              : String(30);                            // 참조

  feed                   : LargeString;

  attachments            : Composition of many Attachment
                             on attachments.header = $self;

  items                  : Composition of many DocumentItem
                             on items.header = $self;
  
  taxes        : Composition of many TaxItem
                   on taxes.header = $self;
}

entity Attachment : managed {
  key id          : UUID;
  header          : Association to DocumentHeader;

  fileName        : String(255);
  mimeType        : String(100);
  size            : Integer64;                           // bytes
  content         : LargeBinary @Core.MediaType : mimeType; // 파일 바이너리
  url             : String(1024);                        // 외부 저장소 링크(옵션)
  note            : String(255);                         // 비고
}

entity DocumentItem : managed {
  key id       : UUID;
  header       : Association to DocumentHeader;
  itemNo       : Integer;
  glAccount    : Association to GLAccount;
  text         : String(120);
  debit        : Decimal(23,2);     // 차변(DC)
  credit       : Decimal(23,2);     // 대변(DC)
}

entity TaxItem : managed {
  key id              : UUID;
  header                : Association to DocumentHeader;

  taxItemNo           : Integer;                         // 세금 아이템 번호
  glAccount           : Association to GLAccount;        // 필요 시 세금용 G/L
  debitDC             : Decimal(23,2);                   // 차변 금액(DC)
  creditDC            : Decimal(23,2);                   // 대변 금액(DC)

  taxAmountLC1        : Decimal(23,2);                   // 세액(현지 통화)
  taxAmountLC2        : Decimal(23,2);                   // LC2 세금
  taxAmountLC3        : Decimal(23,2);                   // LC3 세금

  jurisdictionCode    : String(15);                      // 조세 관할 구역 (값)
  taxCode             : String(2);                       // 세금 코드 (값)
  baseAmount          : Decimal(23,2);                   // 표준 금액(과세표준)
  conditionType       : String(4);                       // 조건 유형 (값)
}
