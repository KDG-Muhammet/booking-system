import { useState } from "react";
import { useCustomers } from "../../hooks/useCustomers";
import Modal from "../../components/ui/Modal";
import NewCustomerForm from "../../components/ui/NewCustomerForm";
import type { Customer } from "../../types/customer";
import { useAppointments } from "../../hooks/useAppointments";
import { useServices } from "../../hooks/useServices";
import ConfirmDeleteModal from "../../components/ui/ConfirmDeleteModal";
import CustomerDetailModal from "../../components/ui/CustomerDetailModal";
import {
  ChevronDown,
  ChevronsUpDown,
  ChevronUp,
  Info,
  Search,
  UserPlus,
} from "lucide-react";

function Customers() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [customerToEdit, setCustomerToEdit] = useState<Customer | null>(null);
  const [customerToDelete, setCustomerToDelete] = useState<Customer | null>(
    null,
  );
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
    null,
  );

  const { services } = useServices();
  const { appointments, updateAppointment } = useAppointments();
  const { customers, deleteCustomer } = useCustomers();
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");

  const filteredCustomers = customers
    .filter((customer) => {
      const search = searchTerm.toLowerCase().trim();

      return (
        customer.name.toLowerCase().includes(search) ||
        customer.email.toLowerCase().includes(search) ||
        customer.phone.toLowerCase().includes(search)
      );
    })
    .sort((a, b) => {
      const valueA =
        sortBy === "name"
          ? a.name.toLowerCase()
          : new Date(a.createdAt).getTime();

      const valueB =
        sortBy === "name"
          ? b.name.toLowerCase()
          : new Date(b.createdAt).getTime();

      return sortOrder === "asc"
        ? valueA > valueB
          ? 1
          : valueA < valueB
            ? -1
            : 0
        : valueA < valueB
          ? 1
          : valueA > valueB
            ? -1
            : 0;
    });

  const handleSort = (column: "name" | "createdAt") => {
    if (sortBy === column) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(column);
      setSortOrder("asc");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Klanten</h1>
          <p className="mt-1 text-sm text-gray-500">
            Beheer je klanten en bekijk hun gegevens.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setIsModalOpen(true);
              setCustomerToEdit(null);
            }}
            className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            + Nieuwe klant
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-sm">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Zoek op naam, e-mail of telefoon..."
            aria-label="Zoek klanten"
            className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-9 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-blue-100 bg-blue-50 px-4 py-2.5">
          <p className="text-sm text-blue-600">Totaal aantal klanten</p>
          <p className="text-sm font-bold text-blue-900">
            {filteredCustomers.length}
          </p>
        </div>
      </div>
      {/* Mobiele sortering */}
      <div className="flex items-center gap-2 xl:hidden">
        <span className="shrink-0 text-sm text-gray-500">Sorteren op:</span>

        <select
          value={sortBy}
          onChange={(event) => {
            setSortBy(event.target.value);
            setSortOrder("asc");
          }}
          className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        >
          <option value="name">Klantnaam</option>
          <option value="createdAt">Toegevoegd op</option>
        </select>

        <button
          type="button"
          onClick={() =>
            setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"))
          }
          aria-label="Sorteerrichting wijzigen"
          className="shrink-0 rounded-lg border border-gray-300 bg-white px-3 py-2  text-gray-600 transition hover:bg-gray-50"
        >
          {sortOrder === "asc" ? (
            <ChevronUp size={18} />
          ) : (
            <ChevronDown size={18} />
          )}
        </button>
      </div>
      {/* Klantenlijst */}
      {filteredCustomers.length === 0 ? (
        <div className="px-6 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <UserPlus size={28} />
          </div>

          <h3 className="mt-4 font-semibold text-gray-900">
            {customers.length === 0
              ? "Nog geen klanten"
              : "Geen klanten gevonden"}
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            {customers.length === 0
              ? "Je klanten verschijnen hier zodra je ze toevoegt."
              : "Probeer een andere naam, e-mailadres of telefoonnummer."}
          </p>
        </div>
      ) : (
        <>
          {/* Mobiele en tabletweergave */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:hidden">
            {filteredCustomers.map((customer) => {
              const initials = customer.name
                .trim()
                .split(/\s+/)
                .map((part) => part[0])
                .join("")
                .slice(0, 2)
                .toUpperCase();

              const appointmentCount = appointments.filter(
                (appointment) => appointment.customerId === customer.id,
              ).length;

              return (
                <div
                  key={customer.id}
                  className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm sm:p-4"
                >
                  {/* Klantgegevens */}
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-100 to-violet-100 font-semibold text-blue-700">
                      {initials}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-gray-900">
                        {customer.name}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">Klant</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedCustomer(customer)}
                      title="Klantgegevens bekijken"
                      aria-label={`Details bekijken van ${customer.name}`}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-blue-200 bg-blue-50 text-blue-600 transition hover:bg-blue-100"
                    >
                      <Info size={17} />
                    </button>
                  </div>

                  {/* Contactgegevens */}
                  <div className="mt-4 space-y-3 border-t border-gray-100 pt-3">
                    <div>
                      <p className="text-xs text-gray-400">E-mailadres</p>
                      <p className="mt-1 break-all text-sm text-gray-700">
                        {customer.email || "Niet ingevuld"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-400">Telefoonnummer</p>
                      <p className="mt-1 text-sm text-gray-700">
                        {customer.phone || "Niet ingevuld"}
                      </p>
                    </div>
                  </div>

                  {/* Extra informatie */}
                  <div className="mt-3 grid grid-cols-2 gap-3 rounded-lg bg-gray-50 p-3">
                    <div>
                      <p className="text-xs text-gray-500">Toegevoegd op</p>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {customer.createdAt
                          ? new Date(
                              `${customer.createdAt.slice(0, 10)}T00:00:00`,
                            ).toLocaleDateString("nl-BE")
                          : "—"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">Afspraken</p>
                      <p className="mt-1 text-sm font-semibold text-blue-700">
                        {appointmentCount}
                      </p>
                    </div>
                  </div>

                  {/* Acties */}
                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setCustomerToEdit(customer);
                        setIsModalOpen(true);
                      }}
                      className="flex-1 rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
                    >
                      Bewerken
                    </button>

                    <button
                      type="button"
                      onClick={() => setCustomerToDelete(customer)}
                      className="flex-1 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100"
                    >
                      Verwijderen
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop tabel */}
          <div className="hidden overflow-x-auto rounded-xl border border-gray-200 bg-white xl:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-6 py-4 text-left font-semibold">
                    <button
                      type="button"
                      onClick={() => handleSort("name")}
                      className="inline-flex items-center gap-2 hover:text-blue-600"
                    >
                      Klant
                      <span className="text-blue-600 text-base">
                        {sortBy === "name" ? (
                          sortOrder === "asc" ? (
                            <ChevronUp size={20} />
                          ) : (
                            <ChevronDown size={20} />
                          )
                        ) : (
                          <ChevronsUpDown size={20} className="text-gray-400" />
                        )}
                      </span>
                    </button>
                  </th>

                  <th className="px-6 py-4 font-semibold">E-mailadres</th>

                  <th className="px-6 py-4 font-semibold">Telefoon</th>

                  <th className="px-6 py-4 text-left font-semibold">
                    <button
                      type="button"
                      onClick={() => handleSort("createdAt")}
                      className="inline-flex items-center gap-2 hover:text-blue-600"
                    >
                      Toegevoegd op
                      <span className="text-blue-600 text-base">
                        {sortBy === "createdAt" ? (
                          sortOrder === "asc" ? (
                            <ChevronUp size={20} />
                          ) : (
                            <ChevronDown size={20} />
                          )
                        ) : (
                          <ChevronsUpDown size={20} className="text-gray-400" />
                        )}
                      </span>
                    </button>
                  </th>

                  <th className="px-6 py-4 font-semibold">Afspraken</th>
                  <th className="px-6 py-4 font-semibold">Acties</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredCustomers.map((customer) => (
                  <tr
                    key={customer.id}
                    className="transition hover:bg-blue-50/40"
                  >
                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-100 to-violet-100 font-semibold text-blue-700">
                          {customer.name
                            .trim()
                            .split(/\s+/)
                            .map((part) => part[0])
                            .join("")
                            .slice(0, 2)
                            .toUpperCase()}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-gray-900">
                            {customer.name}
                          </span>

                          <button
                            type="button"
                            onClick={() => setSelectedCustomer(customer)}
                            title="Klantgegevens bekijken"
                            aria-label={`Details bekijken van ${customer.name}`}
                            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-blue-200 bg-blue-50 text-blue-600 transition hover:border-blue-400 hover:bg-blue-100 hover:text-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-300"
                          >
                            <Info size={18} />
                          </button>
                        </div>
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-gray-600">
                      {customer.email || "—"}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-gray-600">
                      {customer.phone || "—"}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-gray-600">
                      {customer.createdAt
                        ? new Date(
                            `${customer.createdAt.slice(0, 10)}T00:00:00`,
                          ).toLocaleDateString("nl-BE")
                        : "—"}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">
                        {
                          appointments.filter(
                            (appointment) =>
                              appointment.customerId === customer.id,
                          ).length
                        }
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setCustomerToEdit(customer);
                            setIsModalOpen(true);
                          }}
                          className=" rounded-lg bg-blue-50 px-3 py-2 text-center text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-100"
                        >
                          Bewerken
                        </button>
                        <button
                          type="button"
                          onClick={() => setCustomerToDelete(customer)}
                          className="rounded-lg bg-red-50 px-3 py-2 text-center text-sm font-semibold text-red-700 transition-colors hover:bg-red-100"
                        >
                          Verwijderen
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Create/Update Customer Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setCustomerToEdit(null);
        }}
        title={customerToEdit ? "Klant bewerken" : "Nieuwe klant"}
      >
        <NewCustomerForm
          customerToEdit={customerToEdit ?? undefined}
          onClose={() => {
            setIsModalOpen(false);
            setCustomerToEdit(null);
          }}
        />
      </Modal>
      {/* Delete Customer Modal warning */}
      <ConfirmDeleteModal
        isOpen={customerToDelete !== null}
        onClose={() => setCustomerToDelete(null)}
        onConfirm={() => {
          if (customerToDelete) {
            deleteCustomer(customerToDelete.id);
            setCustomerToDelete(null);
          }
        }}
        itemName={customerToDelete?.name ?? "onbekend"}
        itemType="Klant"
      />
      {/* detail Customer Modal */}
      {selectedCustomer && (
        <CustomerDetailModal
          customer={selectedCustomer}
          appointments={appointments}
          services={services}
          onClose={() => setSelectedCustomer(null)}
          onAppointmentUpdated={updateAppointment}
        />
      )}
    </div>
  );
}

export default Customers;
