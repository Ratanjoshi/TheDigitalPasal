const deliveryCharge = (totalPaidAmount) => {
  const x = totalPaidAmount / 100 > 10 ? 0.99 : 2.99;
  return x * 100;
};
module.exports = { deliveryCharge };
