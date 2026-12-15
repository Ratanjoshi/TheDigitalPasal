import { useGetApiQuery } from "@/redux/services/crudApi";
import { CurrencySign } from "@/constants";
import { PiggyBank, Landmark, Wallet } from "lucide-react";
import { ACCOUNT_URL } from "@/constants/apiUrlConstants";
import SummaryCard from "@/components/SummaryCard";

function formatMoney(value: unknown) {
  const amount = Number(value);
  return `${CurrencySign}${Number.isFinite(amount) ? amount.toLocaleString() : "0"}`;
}

function CashAndBank() {
  const { data: totalAndBalancesData, isLoading, isError } = useGetApiQuery(
    { url: `${ACCOUNT_URL}total-and-balances` },
    { refetchOnMountOrArgChange: true, refetchOnFocus: true },
  );

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-28 bg-white rounded-xl border border-gray-200 animate-pulse"
          />
        ))}
      </div>
    );
  }

  const payload = totalAndBalancesData?.data ?? {};
  const accounts = Array.isArray(payload.accounts) ? payload.accounts : [];
  const totalBalance = accounts.reduce(
    (sum, account) => sum + Number(account?.currentBalance ?? 0),
    0,
  );
  const hasData = totalAndBalancesData?.success === true;

  if (isError || !hasData) {
    return (
      <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50 px-6 py-10 text-center">
        <Wallet className="mx-auto h-8 w-8 text-gray-300" />
        <p className="mt-3 text-sm font-medium text-gray-700">
          Unable to load account balances
        </p>
        <p className="mt-1 text-xs text-gray-500">
          Check your account permissions or try again later.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-xl bg-primaryColor p-6 text-white shadow-md">
        <div className="pointer-events-none absolute -right-6 -top-6 h-28 w-28 rounded-full bg-white/10" />
        <div className="relative z-10 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm text-white/80 font-medium">Total balance</p>
            <p className="mt-2 text-3xl font-bold tabular-nums tracking-tight">
              {formatMoney(totalBalance)}
            </p>
          </div>
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15">
            <PiggyBank className="h-6 w-6" />
          </div>
        </div>
      </div>

      {accounts.length > 0 ? (
        <div>
          <h3 className="mb-3 text-sm font-semibold text-gray-900">Accounts</h3>
          <div className="grid grid-cols-1 gap-2.5 min-[380px]:grid-cols-2 sm:gap-3 xl:grid-cols-4">
            {accounts.map((account: any) => (
              <SummaryCard
                key={account.id}
                title={account.name || "Account"}
                value={formatMoney(account.currentBalance)}
                Icon={Landmark}
                variant="soft"
                accent="slate"
                compact
                className="border-gray-100 bg-gray-50 shadow-none hover:shadow-sm"
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50 px-6 py-8 text-center">
          <Landmark className="mx-auto h-7 w-7 text-gray-300" />
          <p className="mt-2 text-sm font-medium text-gray-700">
            No active accounts found
          </p>
          <p className="mt-1 text-xs text-gray-500">
            Add a cash or bank account to see balances here.
          </p>
        </div>
      )}
    </div>
  );
}

export default CashAndBank;
