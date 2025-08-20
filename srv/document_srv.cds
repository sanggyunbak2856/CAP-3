using { fi.document as db } from '../db/document'; // 경로는 프로젝트에 맞게 조정

service FiDocumentService {

  // 업무 데이터
  entity DocumentHeaders as projection on db.DocumentHeader;
  entity DocumentItems   as projection on db.DocumentItem;
  entity TaxItems        as projection on db.TaxItem;
  entity Attachments     as projection on db.Attachment;
      // 마스터
  entity Companies       as projection on db.Company;
  entity Currencies      as projection on db.Currency;
  entity DocumentTypes   as projection on db.DocumentType;
  entity LedgerGroups    as projection on db.LedgerGroup;
  entity BusinessAreas   as projection on db.BusinessArea;
  entity GLAccounts      as projection on db.GLAccount;

}
