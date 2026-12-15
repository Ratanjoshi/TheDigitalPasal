import { CurrencySign } from "@/constants";
import { PURCHASE_URL } from "@/constants/apiUrlConstants";
import { useGetApiQuery } from "@/redux/services/crudApi";
import { Package, ShoppingCart, Shirt, Tag } from "lucide-react";
import { ReportEmptyState, ReportSection } from "./ReportSection";

interface TotalPurchaseProps {
  dateParams?: string;
}

const TotalPurchase = ({ dateParams = "" }: TotalPurchaseProps) => {
  const { data: purchaseData, isFetching } = useGetApiQuery({
    url: `${PURCHASE_URL}purchase-today${dateParams ? `?${dateParams}` : ""}`,
  });

  const categories = purchaseData?.data?.categories || [];
  const totalPurchase = purchaseData?.data?.totalPurchase ?? 0;

  const getCategoryIcon = (categoryName: string) => {
    const name = categoryName?.toLowerCase() || "";
    if (
      name.includes("cloth") ||
      name.includes("apparel") ||
      name.includes("fabric") ||
      name.includes("garment")
    ) {
      return <Shirt className="h-4 w-4" />;
    }
    if (
      name.includes("access") ||
      name.includes("tag") ||
      name.includes("label")
    ) {
      return <Tag className="h-4 w-4" />;
    }
    if (
      name.includes("suppl") ||
      name.includes("equip") ||
      name.includes("pack")
    ) {
      return <Package className="h-4 w-4" />;
    }
    return <ShoppingCart className="h-4 w-4" />;
  };

  return (
    <ReportSection
      title="Total Purchase"
      subtitle="Paid purchases for this day (same rules as Ledger)"
      total={`${CurrencySign}${totalPurchase.toLocaleString()}`}
      isLoading={isFetching}
    >
      {categories.length > 0 ? (
        <div className="space-y-2">
          {categories.map((category: any, index: number) => (
            <div
              key={category.id ?? index}
              className="flex items-center justify-between rounded-lg border border-gray-100 bg-orange-50/50 px-4 py-3 transition hover:bg-orange-50"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-100 text-orange-600">
                  {getCategoryIcon(category.categoryName)}
                </span>
                <span className="font-medium text-gray-800">
                  {category.categoryName}
                </span>
              </div>
              <span className="font-semibold tabular-nums text-orange-700">
                {CurrencySign}
                {Number(category.totalPurchase || 0).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <ReportEmptyState
          icon={ShoppingCart}
          message="No purchase data for this day"
        />
      )}
    </ReportSection>
  );
};

export default TotalPurchase;
