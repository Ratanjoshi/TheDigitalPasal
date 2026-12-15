
"use strict";

const { formatAmount, buildSignedQrTokenFromBody } = require("./crypto/sign-qr-token");

const POINT_OF_INIT_STATIC = 11;
const POINT_OF_INIT_DYNAMIC = 12;
const CURRENCY_NPR_NUMERIC = 524;
const COUNTRY_NP = "NP";

function buildMerchantQrGenerationRequest({
  acquirerId,
  merchantId,
  merchantName,
  merchantCity,
  merchantCountry,
  merchantPostalCode,
  merchantCategoryCode,
  terminalLabel,
  storeLabel,
  transactionCurrency,
  transactionAmount,
  billNumber,
  referenceLabel,
  purposeOfTransaction,
  userId,
  qrImage = true,
  pointOfInitialization = POINT_OF_INIT_DYNAMIC,
}) {
  const mcc = Number(merchantCategoryCode);
  const amountStr = formatAmount(transactionAmount);
  const bill = String(billNumber).slice(0, 25);

  const bodyWithoutToken = {
    pointOfInitialization,
    acquirerId,
    merchantId,
    merchantName,
    merchantCategoryCode: mcc,
    merchantCountry: merchantCountry || COUNTRY_NP,
    merchantCity: merchantCity || "",
    merchantPostalCode: merchantPostalCode || "",
    merchantLanguage: "en",
    transactionCurrency,
    transactionAmount: amountStr,
    valueOfConvenienceFeeFixed: "0.00",
    billNumber: bill,
    referenceLabel: referenceLabel !== undefined ? referenceLabel : null,
    mobileNo: null,
    storeLabel,
    terminalLabel: terminalLabel || "",
    purposeOfTransaction: purposeOfTransaction || "Bill payment",
    additionalConsumerDataRequest: null,
    loyaltyNumber: null,
    qrImage: Boolean(qrImage),
  };

  const { token } = buildSignedQrTokenFromBody(bodyWithoutToken, userId);

  return {
    ...bodyWithoutToken,
    token,
  };
}

function buildTransactionInquiryRequest({ merchantId, billNumber, referenceLabel }) {
  return {
    merchantId,
    billNumber,
    referenceLabel: referenceLabel || billNumber,
  };
}

module.exports = {
  POINT_OF_INIT_STATIC,
  POINT_OF_INIT_DYNAMIC,
  CURRENCY_NPR_NUMERIC,
  COUNTRY_NP,
  buildMerchantQrGenerationRequest,
  buildTransactionInquiryRequest,
};
