sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/Fragment",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast"
], (Controller, Fragment, JSONModel, MessageToast) => {
    "use strict";

    return Controller.extend("project1.component.fi.controller.Posting", {

        onInit: function() {
            //아이템 추가용 모델
            this.getView().setModel(new JSONModel({
                header: { currency: "USD" },   // 필요 시 바꾸세요
                items: []
                }), "doc");
            // 세금 항목 추가
            this.getView().setModel(new JSONModel({ taxes: [] }), "tax");
            // 첨부파일
            this.getView().setModel(new JSONModel({ items: [] }), "attach");
        },
        /*
            Navigation
        */

        onFiHome: function () {

            this.getOwnerComponent().getRouter().navTo("Fi_home");

        },
        /*
            Value Help
        */
        // 회사코드
        onVhCompany: async function () {

            if (!this.companyDialog) {
                this.companyDialog = await Fragment.load({
                        id: this.getView().createId("CompanyValueHelp"),     // 충돌 방지 접두사
                        name: "project1.component.fi.view.valuehelp.CompanyValueHelp",
                        controller: this
                    });
                this.getView().addDependent(this.companyDialog);
            }
            this.companyDialog.open();
        },
        onVhCompanyConfirm: function (oEvent) {
            const oItem = oEvent.getParameter("selectedItem");
            if (oItem) {
                const sCode = oItem.getBindingContext("masterModel").getProperty("code");
                this.byId("headerCompany").setValue(sCode);
            }
        },
        // 통화
        onVhCurrency: async function () {

            if (!this.currencyDialog) {
                this.currencyDialog = await Fragment.load({
                        id: this.getView().createId("CurrencyValueHelp"),     // 충돌 방지 접두사
                        name: "project1.component.fi.view.valuehelp.CurrencyValueHelp",
                        controller: this
                    });
                this.getView().addDependent(this.currencyDialog);
            }
            this.currencyDialog.open();
        },
        onVhCurrencyConfirm: function (oEvent) {
            const oItem = oEvent.getParameter("selectedItem");
            if (oItem) {
                const sCode = oItem.getBindingContext("masterModel").getProperty("code");
                this.byId("headerCurrency").setValue(sCode);
            }
        },
        // 원장 그룹
        onVhLedgerGroup: async function () {

            if (!this.LedgerGroupDialog) {
                this.LedgerGroupDialog = await Fragment.load({
                        id: this.getView().createId("LedgerGroupValueHelp"),     // 충돌 방지 접두사
                        name: "project1.component.fi.view.valuehelp.LedgerGroupValueHelp",
                        controller: this
                    });
                this.getView().addDependent(this.LedgerGroupDialog);
            }
            this.LedgerGroupDialog.open();
        },
        onVhLedgerGroupConfirm: function (oEvent) {
            const oItem = oEvent.getParameter("selectedItem");
            if (oItem) {
                const sCode = oItem.getBindingContext("masterModel").getProperty("code");
                this.byId("headerLedgerGroup").setValue(sCode);
            }
        },
        // 분개 유형
        onVhDocType: async function () {

            if (!this.DocTypeDialog) {
                this.DocTypeDialog = await Fragment.load({
                        id: this.getView().createId("DocTypeValueHelp"),     // 충돌 방지 접두사
                        name: "project1.component.fi.view.valuehelp.DocTypeValueHelp",
                        controller: this
                    });
                this.getView().addDependent(this.DocTypeDialog);
            }
            this.DocTypeDialog.open();
        },
        onVhDocTypeConfirm: function (oEvent) {
            const oItem = oEvent.getParameter("selectedItem");
            if (oItem) {
                const sCode = oItem.getBindingContext("masterModel").getProperty("code");
                this.byId("headerDocumentType").setValue(sCode);
            }
        },
        // 파트너 사업 영
        onVhPartnerBA: async function () {

            if (!this.PartnerBADialog) {
                this.PartnerBADialog = await Fragment.load({
                        id: this.getView().createId("PartnerBAValueHelp"),     // 충돌 방지 접두사
                        name: "project1.component.fi.view.valuehelp.PartnerBAValueHelp",
                        controller: this
                    });
                this.getView().addDependent(this.PartnerBADialog);
            }
            this.PartnerBADialog.open();
        },
        onVhPartnerBAConfirm: function (oEvent) {
            const oItem = oEvent.getParameter("selectedItem");
            if (oItem) {
                const sCode = oItem.getBindingContext("masterModel").getProperty("code");
                this.byId("headerPartnerBusinessArea").setValue(sCode);
            }
        },
        // G/L acoount
        onVhGLAccount: async function (oEvent) {
            this.vhTargetControl = oEvent.getSource();  // ← 누른 인풋 저장

            if (!this.GLAccountsDialog) {
                this.GLAccountsDialog = await Fragment.load({
                id: this.getView().createId("GLAccountsValueHelp"),
                name: "project1.component.fi.view.valuehelp.GLAccountValueHelp",
                controller: this
                });
                this.getView().addDependent(this.GLAccountsDialog);
            }
            this.GLAccountsDialog.open();
            },

        onVhGLAccountConfirm: function (oEvent) {
            const selectedItem = oEvent.getParameter("selectedItem");
            if (!selectedItem) return;

            const ctx = selectedItem.getBindingContext("masterModel") || selectedItem.getBindingContext();
            const glAccountKey =
                ctx && (ctx.getProperty("id") ?? ctx.getProperty("glId") ?? ctx.getProperty("code"));
            if (!glAccountKey) return;

            const targetControl = this.vhTargetControl;
            if (targetControl) {
                const rowContext = targetControl.getBindingContext("doc"); 
                if (rowContext) {
                const docModel = rowContext.getModel();   
                const rowPath  = rowContext.getPath();    
                docModel.setProperty(rowPath + "/glAccount_id", glAccountKey);
                } else {
                targetControl.setValue(glAccountKey);
                }
            }

            this.vhTargetControl = null;

            // 일부 컨트롤은 confirm 시 자동으로 닫힘 → close()가 있을 때만 호출
            if (this.GLAccountsDialog && typeof this.GLAccountsDialog.close === "function") {
                this.GLAccountsDialog.close();
            }
        },

        // 아이템
        // 아이템 추가
        _newItem: function () {
            var cur = this.getView().getModel("doc").getProperty("/header/currency") || "";
            return {
                company_code: "",
                glAccount_id: "",
                debit: null,
                credit: null,
                currency: cur
            };
        },
        onAddItem: function () {
            var oModel = this.getView().getModel("doc");
            var a = oModel.getProperty("/items") || [];
            a.push(this._newItem());
            oModel.setProperty("/items", a);
        },
        onDeleteItem: function (event) {
            var sourceControl = event.getSource();
            var rowContext = sourceControl.getBindingContext("doc");
            if (!rowContext) {
                return; 
            }
            var bindingPath = rowContext.getPath();
            var rowIndex = parseInt(bindingPath.split("/").pop(), 10);
            if (Number.isNaN(rowIndex)) {
                return;
            }
            var itemsModel = rowContext.getModel();  
            var itemsArray = itemsModel.getProperty("/items");
            if (!Array.isArray(itemsArray) || rowIndex < 0 || rowIndex >= itemsArray.length) {
                return;
            }

            itemsArray.splice(rowIndex, 1);
            itemsModel.setProperty("/items", itemsArray); 
        },
        // 파일 업로드
        onAttachmentChange: function (event) {
            var files = event.getParameter("files") || [];
            if (!files.length) return;

            var attachModel = this.getView().getModel("attach");
            var list = attachModel.getProperty("/items");

            for (var i = 0; i < files.length; i++) {
                var fileObj = files[i];
                list.push({
                    id: Date.now() + "-" + Math.random().toString(36).slice(2, 8),
                    fileName: fileObj.name,
                    mimeType: fileObj.type || "application/octet-stream",
                    size: fileObj.size,
                    downloadUrl: "",
                    rawFile: fileObj 
                });
            }
            attachModel.setProperty("/items", list);
        },
        onAttachmentFileDeleted: function (event) {
            var item = event.getParameter("item");
            if (!item) return;

            var ctx = item.getBindingContext("attach");
            var id  = ctx && ctx.getProperty("id");
            if (!id) return;

            var attachModel = this.getView().getModel("attach");
            var list = attachModel.getProperty("/items");

            attachModel.setProperty("/items", list.filter(function (row) {
                return row.id !== id;
        }));
        },

        // 전기
        // 헤더 수집
        onCollectHeader: function () {
            var tempHeader = {
                // 필수 + 날짜
                postingDate:                this.byId("headerPostingDate").getValue(),   // "yyyy-MM-dd"
                documentDate:               this.byId("headerDocumentDate").getValue(),  // "yyyy-MM-dd"

                // Association → 외래키(_code)로 전송
                company_code:               this.byId("headerCompany").getValue(),
                documentType_code:          this.byId("headerDocumentType").getValue(),
                currency_code:              this.byId("headerCurrency").getValue(),
                ledgerGroup_code:           this.byId("headerLedgerGroup").getValue(),
                tradingPartner_code:        this.byId("headerCompanyDeal").getValue(),
                partnerBusinessArea_code:   this.byId("headerPartnerBusinessArea").getValue(),

                // 선택 필드
                period:                     parseInt(this.byId("headerDocumentPeriod").getValue(), 10),
                translationDate:            this.byId("headerTranslationDate").getValue(),          // "yyyy-MM-dd"
                exchangeRate:               parseFloat(this.byId("headerExchangeRate").getValue()),
                headerText:                 this.byId("headerHeaderText").getValue(),
                reference:                  this.byId("headerReference").getValue(),
                feed:                       this.byId("headerFeed").getValue()
            };

            // 숫자 필드가 비어있으면 제거(NaN 방지)
            if (Number.isNaN(tempHeader.period))       delete tempHeader.period;
            if (Number.isNaN(tempHeader.exchangeRate)) delete tempHeader.exchangeRate;

            // 빈 문자열은 보내지 않도록 제거
            Object.keys(tempHeader).forEach(function (k) {
                if (tempHeader[k] === "" || tempHeader[k] === undefined || tempHeader[k] === null) {
                delete tempHeader[k];
                }
            });

            return tempHeader;
            },
        // 아이템 수집
        onCollectItems: function () {
            var docModel = this.getView().getModel("doc");
            var sourceItems = docModel ? docModel.getProperty("/items") : [];
            if (!Array.isArray(sourceItems)) return [];

            var tempItems = sourceItems.map(function (row, index) {
                var debitNumber  = Number(row.debit);
                var creditNumber = Number(row.credit);

                var itemPayload = {
                itemNo: index + 1,                 // 필요 없으면 이 줄 삭제
                glAccount_id: row.glAccount_id,    // GLAccount의 key가 id → glAccount_id
                text: row.text || ""
                };

                if (Number.isFinite(debitNumber))  itemPayload.debit  = debitNumber;
                if (Number.isFinite(creditNumber)) itemPayload.credit = creditNumber;

                // undefined/빈 문자열 제거
                Object.keys(itemPayload).forEach(function (key) {
                if (itemPayload[key] === undefined || itemPayload[key] === null || itemPayload[key] === "") {
                    delete itemPayload[key];
                }
                });

                return itemPayload;
            });

            return tempItems;
        },
        onPost: async function() {

            const tempData = this.onCollectHeader();
            const tempItem = this.onCollectItems();

            // item 지정
            tempData.items = tempItem;

            // 데이 전송 
            var createdHeader = await $.ajax({
                type: "POST",
                url: "/odata/v4/fi-document/DocumentHeaders",
                contentType: "application/json",
                data: JSON.stringify(tempData)
            });

            await this.onUploadAttachmentsAfterHeader(createdHeader.id);

            MessageToast.show("일반 분개 전기가 완료되었습니다");

            // 화면 클리어
            this.onClearHeader();
            this.onClearItems();
            this.onClearAttachments();
        },
        onUploadAttachmentsAfterHeader: async function (headerId) {
            var attachmentModel = this.getView().getModel("attach");
            var attachmentList  = (attachmentModel && attachmentModel.getProperty("/items")) || [];
            var pendingRows     = attachmentList.filter(function (row) { return !!row.rawFile; });

            for (var rowIndex = 0; rowIndex < pendingRows.length; rowIndex++) {
                var attachmentRow = pendingRows[rowIndex];

                var metaPayload = {
                    header_id: headerId,
                    fileName: attachmentRow.fileName,
                    mimeType: attachmentRow.mimeType || "application/octet-stream",
                    size: attachmentRow.size
                };

                var createdAttachment = await $.ajax({
                    type: "POST",
                    url: "/odata/v4/fi-document/Attachments",
                    contentType: "application/json",
                    headers: { "Prefer": "return=representation" },
                    data: JSON.stringify(metaPayload)
                });

                var attachmentId = createdAttachment.id;
                var contentUrl   = "/odata/v4/fi-document/Attachments(" + attachmentId + ")/content";

                await $.ajax({
                    type: "PUT",
                    url: contentUrl,
                    contentType: metaPayload.mimeType,
                    processData: false,
                    data: attachmentRow.rawFile
                });

            }
        },
        onClearHeader: function () {
            // 날짜
            this.byId("headerPostingDate").setValue("");
            this.byId("headerDocumentDate").setValue("");
            this.byId("headerTranslationDate").setValue("");

            // 숫자
            this.byId("headerDocumentPeriod").setValue("");
            this.byId("headerExchangeRate").setValue("");

            // 코드/텍스트
            this.byId("headerDocumentType").setValue("");
            this.byId("headerCompany").setValue("");
            this.byId("headerCurrency").setValue("");
            this.byId("headerLedgerGroup").setValue("");
            this.byId("headerReference").setValue("");
            this.byId("headerCompanyDeal").setValue("");
            this.byId("headerPartnerBusinessArea").setValue("");
            this.byId("headerHeaderText").setValue("");

        },
        onClearItems: function () {
            var documentModel = this.getView().getModel("doc");
            documentModel.setProperty("/items", []);
        },
        onClearAttachments: function () {
            var attachmentModel = this.getView().getModel("attach");
            if (attachmentModel) {
                attachmentModel.setProperty("/items", []);
            }

            var uploadCollection = this.byId("attachUC");
            if (uploadCollection && uploadCollection.getUploader) {
                var innerUploader = uploadCollection.getUploader();
                if (innerUploader && innerUploader.setValue) {
                innerUploader.setValue("");
                }
            }
        }
    });
});