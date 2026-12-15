import { ORDER_URL } from "@/constants/apiUrlConstants";
import { checkAccess } from "@/utils/accessHelper";
import { useGetApiQuery } from "@/redux/services/crudApi";
import BarChartComponent from "../BarChartComponent";
import { useBrandColor } from "@/hooks/useBrandColor";

function ChartPanel({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-w-0 overflow-hidden rounded-xl border border-gray-100 bg-gray-50">
      <div className="border-b border-gray-100/80 px-4 py-3 sm:px-5 sm:py-4">
        <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
        <p className="mt-0.5 text-xs text-gray-500">{subtitle}</p>
      </div>
      <div className="min-w-0 bg-white/50 p-3 sm:p-5">{children}</div>
    </div>
  );
}

function RevenueSection() {
  const brandColor = useBrandColor();
  const { data: orderCategoryData } = useGetApiQuery({
    url: `${ORDER_URL}category-sales-summary`,
    skip: !checkAccess("Order").includes("view-category-sales-summary"),
  });

  const { data: orderTopSalesData } = useGetApiQuery({
    url: `${ORDER_URL}product-top-sales`,
    skip: !checkAccess("Order").includes("view-product-top-sales"),
  });

  return (
    // Stack until xl (1280) so ~1024 tablet/desktop keeps full-width charts
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
      <ChartPanel
        title="Sales by category"
        subtitle="Revenue distribution across categories"
      >
        <BarChartComponent
          data={orderCategoryData?.data || []}
          dataKeys={["amount"]}
          height={300}
          xAxisLabel="Category"
          yAxisLabel="Amount"
          showLegend={false}
          colorScale={[brandColor]}
        />
      </ChartPanel>
      <ChartPanel
        title="Top selling products"
        subtitle="Best performers by sales amount"
      >
        <BarChartComponent
          data={orderTopSalesData?.data || []}
          dataKeys={["amount"]}
          height={300}
          xAxisLabel="Product"
          yAxisLabel="Amount"
          showLegend={false}
          colorScale={[brandColor]}
        />
      </ChartPanel>
    </div>
  );
}

export default RevenueSection;
