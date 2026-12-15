import { CUSTOMER_URL } from "@/constants/apiUrlConstants";
import { BACKEND_BASE_URL } from "@/constants";
import useDebounce from "@/hooks/useDebounce";
import {
  useCreateApiMutation,
  useGetApiQuery,
} from "@/redux/services/crudApi";
import { buildQueryString } from "@/utils/generalHelper";
import { getToken } from "@/utils/tokenHandler";
import { Loader2, Search, User, UserPlus, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import styles from "./CheckoutModal.module.css";

export type CheckoutCustomer = {
  id: number | string;
  firstName?: string;
  lastName?: string;
  email?: string;
  mobileNo?: string;
};

type CheckoutCustomerPickerProps = {
  linkedCustomer: CheckoutCustomer | null;
  onSelectCustomer: (customer: CheckoutCustomer) => void;
  onClearCustomer: () => void;
  /** Increment to force-open the add-customer form (e.g. Credit clicked). */
  requestAddCustomerKey?: number;
  /** Show that credit needs a registered customer. */
  creditHint?: boolean;
};

function formatCustomerName(customer: CheckoutCustomer) {
  return [customer.firstName, customer.lastName]
    .map((part) => (typeof part === "string" ? part.trim() : ""))
    .filter(
      (part) =>
        part.length > 0 &&
        part.toLowerCase() !== "null" &&
        part.toLowerCase() !== "undefined",
    )
    .join(" ");
}

function formatApiError(error: any, fallback: string) {
  const fieldErrors = error?.data?.errors;
  if (fieldErrors && typeof fieldErrors === "object") {
    const first = Object.values(fieldErrors).find(
      (value) => typeof value === "string" && value.trim(),
    );
    if (typeof first === "string") return first;
  }
  return error?.data?.msg || error?.data?.message || fallback;
}

async function lookupCustomerByPhone(
  phone: string,
  firstName: string,
  lastName: string,
): Promise<CheckoutCustomer | null> {
  const lookupUrl = `${BACKEND_BASE_URL}${buildQueryString("customer-auth/list", {
    page: 1,
    limit: 5,
    search: { phone, isCombo: "true" },
  })}`;
  const token = getToken("token");
  const response = await fetch(lookupUrl, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { authorization: `Admin ${token}` } : {}),
    },
  });
  const json = await response.json();
  const customers: CheckoutCustomer[] = json?.data?.data ?? [];
  if (!customers.length) return null;

  const normalizedFirst = firstName.trim().toLowerCase();
  const normalizedLast = lastName.trim().toLowerCase();

  return (
    customers.find((customer) => {
      const matchesPhone = String(customer.mobileNo ?? "") === phone;
      const matchesFirst =
        (customer.firstName ?? "").trim().toLowerCase() === normalizedFirst;
      const matchesLast =
        normalizedLast === "" ||
        (customer.lastName ?? "").trim().toLowerCase() === normalizedLast;
      return matchesPhone && matchesFirst && matchesLast;
    }) ?? customers[0]
  );
}

export default function CheckoutCustomerPicker({
  linkedCustomer,
  onSelectCustomer,
  onClearCustomer,
  requestAddCustomerKey = 0,
  creditHint = false,
}: CheckoutCustomerPickerProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newFirstName, setNewFirstName] = useState("");
  const [newLastName, setNewLastName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [createError, setCreateError] = useState<string | null>(null);
  const debouncedSearch = useDebounce(searchQuery, 300);
  const containerRef = useRef<HTMLDivElement>(null);
  const [createCustomer, { isLoading: isCreating }] = useCreateApiMutation();

  const customerSearchUrl =
    debouncedSearch.trim().length >= 2
      ? buildQueryString("customer-auth/list", {
          page: 1,
          limit: 8,
          search: { phone: debouncedSearch.trim(), isCombo: "true" },
        })
      : "";

  const { data: customerSearchData, isFetching: isSearching } = useGetApiQuery(
    { url: customerSearchUrl },
    { skip: !customerSearchUrl },
  );

  const suggestions: CheckoutCustomer[] = useMemo(
    () => customerSearchData?.data?.data ?? [],
    [customerSearchData],
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const resetAddForm = () => {
    setNewFirstName("");
    setNewLastName("");
    setNewEmail("");
    setNewPhone("");
    setCreateError(null);
    setShowAddForm(false);
  };

  const handleSelect = (customer: CheckoutCustomer) => {
    onSelectCustomer(customer);
    setSearchQuery("");
    setShowSuggestions(false);
    resetAddForm();
  };

  const handleGuest = () => {
    onClearCustomer();
    setSearchQuery("");
    setShowSuggestions(false);
    resetAddForm();
  };

  const openAddForm = () => {
    const query = searchQuery.trim();
    if (/^\d+$/.test(query)) {
      setNewPhone(query.slice(0, 10));
    } else if (query) {
      const parts = query.split(/\s+/).filter(Boolean);
      setNewFirstName(parts[0] ?? "");
      setNewLastName(parts.slice(1).join(" "));
    }
    setCreateError(null);
    setShowAddForm(true);
    setShowSuggestions(false);
  };

  useEffect(() => {
    if (!requestAddCustomerKey || linkedCustomer) return;
    openAddForm();
    // Signal-driven open; openAddForm uses current search fields.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestAddCustomerKey]);

  const handleCreateCustomer = async () => {
    const firstName = newFirstName.trim();
    const email = newEmail.trim();
    const phone = newPhone.replace(/\D/g, "");

    if (!firstName) {
      setCreateError("First name is required");
      return;
    }
    if (phone.length !== 10) {
      setCreateError("Enter a valid 10-digit phone number");
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setCreateError("Enter a valid email address");
      return;
    }

    setCreateError(null);

    try {
      const response = await createCustomer({
        url: `${CUSTOMER_URL}create`,
        body: {
          firstName,
          lastName: newLastName.trim() || null,
          email: email || null,
          mobileNo: phone,
        },
      }).unwrap();

      if (response?.success) {
        if (response?.data?.id != null) {
          handleSelect(response.data);
          return;
        }

        const created = await lookupCustomerByPhone(
          phone,
          firstName,
          newLastName.trim(),
        );
        if (created?.id != null) {
          handleSelect(created);
          return;
        }
      }

      setCreateError(
        response?.msg || response?.message || "Could not create customer",
      );
    } catch (error: any) {
      setCreateError(formatApiError(error, "Could not create customer"));
    }
  };

  const showDropdown =
    showSuggestions &&
    !showAddForm &&
    searchQuery.trim().length >= 2 &&
    (suggestions.length > 0 || isSearching || !isSearching);

  return (
    <div ref={containerRef} className={styles.customerPicker}>
      <div className={styles.customerPickerHeader}>
        <span className={styles.customerPickerTitle}>Customer</span>
        {!linkedCustomer && !showAddForm ? (
          <button
            type="button"
            className={styles.customerAddBtn}
            onClick={openAddForm}
          >
            <UserPlus size={14} />
            Add new
          </button>
        ) : null}
      </div>
      {creditHint && !linkedCustomer ? (
        <p className={styles.customerCreditHint}>
          Credit / pay later needs a customer — search or add one below.
        </p>
      ) : null}

      {linkedCustomer ? (
        <div className={styles.customerSelectedCard}>
          <div className={styles.customerSelectedIcon}>
            <User size={16} />
          </div>
          <div className={styles.customerSelectedInfo}>
            <p className={styles.customerSelectedName}>
              {formatCustomerName(linkedCustomer) || "Customer"}
            </p>
            {linkedCustomer.mobileNo || linkedCustomer.email ? (
              <p className={styles.customerSelectedMeta}>
                {[linkedCustomer.mobileNo, linkedCustomer.email]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            className={styles.customerClearBtn}
            onClick={handleGuest}
            aria-label="Switch to guest"
          >
            <X size={16} />
          </button>
        </div>
      ) : showAddForm ? (
        <div className={styles.customerAddForm}>
          <div className={styles.customerManualFields}>
            <div className={styles.customerManualField}>
              <label htmlFor="checkout-new-first-name">First name</label>
              <input
                id="checkout-new-first-name"
                type="text"
                value={newFirstName}
                onChange={(e) => setNewFirstName(e.target.value)}
                placeholder="First name"
                className={styles.customerTextInput}
                autoFocus
              />
            </div>
            <div className={styles.customerManualField}>
              <label htmlFor="checkout-new-last-name">Last name</label>
              <input
                id="checkout-new-last-name"
                type="text"
                value={newLastName}
                onChange={(e) => setNewLastName(e.target.value)}
                placeholder="Last name (optional)"
                className={styles.customerTextInput}
              />
            </div>
          </div>
          <div className={styles.customerManualField}>
            <label htmlFor="checkout-new-email">Email</label>
            <input
              id="checkout-new-email"
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="Email (optional)"
              className={styles.customerTextInput}
              autoComplete="email"
            />
          </div>
          <div className={styles.customerManualField}>
            <label htmlFor="checkout-new-phone">Phone</label>
            <input
              id="checkout-new-phone"
              type="text"
              inputMode="numeric"
              maxLength={10}
              value={newPhone}
              onChange={(e) =>
                setNewPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
              }
              placeholder="98XXXXXXXX"
              className={styles.customerTextInput}
            />
          </div>
          {createError ? (
            <p className={styles.payHintError}>{createError}</p>
          ) : null}
          <div className={styles.customerAddActions}>
            <button
              type="button"
              className={styles.customerAddCancelBtn}
              onClick={resetAddForm}
              disabled={isCreating}
            >
              Cancel
            </button>
            <button
              type="button"
              className={styles.customerAddSaveBtn}
              onClick={handleCreateCustomer}
              disabled={isCreating}
            >
              {isCreating ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                "Save customer"
              )}
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className={styles.customerGuestCard}>
            <div className={styles.customerGuestIcon}>
              <User size={16} />
            </div>
            <div className={styles.customerGuestInfo}>
              <p className={styles.customerGuestName}>Guest</p>
              <p className={styles.customerGuestMeta}>Walk-in sale</p>
            </div>
          </div>

          <div className={styles.customerSearchWrap}>
            <Search size={16} className={styles.customerSearchIcon} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              placeholder="Search customer by name or phone…"
              className={styles.customerSearchInput}
              autoComplete="off"
            />
          </div>

          {showDropdown ? (
            <ul className={styles.customerSuggestions} role="listbox">
              {isSearching && suggestions.length === 0 ? (
                <li className={styles.customerSuggestionEmpty}>Searching…</li>
              ) : null}
              {suggestions.map((customer) => {
                const name = formatCustomerName(customer);
                return (
                  <li key={customer.id}>
                    <button
                      type="button"
                      role="option"
                      className={styles.customerSuggestionItem}
                      onClick={() => handleSelect(customer)}
                    >
                      <span className={styles.customerSuggestionName}>
                        {name || "Unnamed customer"}
                      </span>
                      {customer.mobileNo ? (
                        <span className={styles.customerSuggestionPhone}>
                          {customer.mobileNo}
                        </span>
                      ) : null}
                    </button>
                  </li>
                );
              })}
              {!isSearching && suggestions.length === 0 ? (
                <li>
                  <button
                    type="button"
                    className={styles.customerSuggestionAdd}
                    onClick={openAddForm}
                  >
                    <UserPlus size={14} />
                    Add new customer
                  </button>
                </li>
              ) : null}
            </ul>
          ) : null}
        </>
      )}
    </div>
  );
}
