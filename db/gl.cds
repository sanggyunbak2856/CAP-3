namespace fi.gl;

using {managed} from '@sap/cds/common';

type GlId : String(10);

entity GLAccount : managed {
    key glId                 : GlId; // G/L 계정 외부 ID
        description          : String(120); // 내역
        chartOfAccounts      : String(10); // 계정과목표
        accountType          : String(40); // G/L 계정 유형

        accountGroup         : String(10); // 계정 그룹
        glAccountExplanation : String(60); // G/L 계정 설명(코드면 Integer로)
        affiliateNumber      : String(20); // 관계사 번호
        groupChartOfAccounts : String(10); // 그룹 계정과목표

        createBlocked        : Boolean default false; // 생성 보류
        planningBlocked      : Boolean default false; // 계획 보류
        postingBlocked       : Boolean default false; // 전기 보류
        markedForDeletion    : Boolean default false; // 삭제 대상 표시

        companies            : Composition of many GLAccountCompany
                                   on companies.glAccount = $self;
}

entity GLAccountCompany : managed {
    key glAccount         : Association to GLAccount;
    key companyCode       : String(4);
        companyName       : String(60);
        controllingArea   : String(4);
        accountCurrency   : String(3);
        openItemMgmt      : Boolean default false;
        groupOpenItemMgmt : Boolean default false;
        autoPostingOnly   : Boolean default false;
        postingBlocked    : Boolean default false;
        markedForDeletion : Boolean default false;
}
