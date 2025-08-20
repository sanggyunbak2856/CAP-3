using { fi.gl as db } from '../db/gl';

service GlService {
  entity GLAccounts as projection on db.GLAccount;
  entity GLAccountCompanies as projection on db.GLAccountCompany;  
}