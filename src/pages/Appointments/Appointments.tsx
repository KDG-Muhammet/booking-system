import { useMemo, useState } from "react";
import { useAppointments } from "../../hooks/useAppointments";
import { useServices } from "../../hooks/useServices";
import { AppointmentStatus, type Appointment } from "../../types/appointment";
import Modal from "../../components/ui/Modal";
import NewAppointmentForm from "../../components/ui/NewAppointmentForm";
import ConfirmDeleteModal from "../../components/ui/ConfirmDeleteModal";
import { useCustomers } from "../../hooks/useCustomers";
import { ChevronDown, ChevronsUpDown, ChevronUp, Search } from "lucide-react";

type SortField = "customer" | "service" | "date" | "time" | "status";
type SortOrder = "asc" | "desc";

interface Row {
  appointment: Appointment;
  customerName: string;
  serviceName: string;
}

function SortHeader({
  label,
  field,
  sortBy,
  sortOrder,
  onSort,
}: {
  label: string;
  field: SortField;
  sortBy: SortField;
  sortOrder: SortOrder;
  onSort: (field: SortField) => void;
}) {
  const isActive = sortBy === field;
  const Icon = !isActive
    ? ChevronsUpDown
    : sortOrder === "asc"
      ? ChevronUp
      : ChevronDown;

  return (
    <th
      className="px-6 py-4 font-semibold"
      aria-sort={
        isActive ? (sortOrder === "asc" ? "ascending" : "descending") : "none"
      }
    >
      <button
        type="button"
        onClick={() => onSort(field)}
        className="inline-flex items-center gap-2 hover:text-blue-600"
      >
        {label}
        <Icon
          size={20}
          className={isActive ? "text-blue-600" : "text-gray-400"}
        />
      </button>
    </th>
  );
}

function Appointments() {
  const { appointments, deleteAppointment, updateAppointment } =
    useAppointments();
  const [appointmentToEdit, setAppointmentToEdit] =
    useState<Appointment | null>(null);
  const [appointmentToDelete, setAppointmentToDelete] =
    useState<Appointment | null>(null);
  const { services } = useServices();
  const { customers } = useCustomers();
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState<SortField>("date");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");

  const rows = useMemo<Row[]>(() => {
    const customerNames = new Map(customers.map((c) => [c.id, c.name]));
    const serviceNames = new Map(services.map((s) => [s.id, s.name]));

    return appointments.map((appointment) => ({
      appointment,
      customerName:
        customerNames.get(appointment.customerId) ?? "Onbekende klant",
      serviceName:
        serviceNames.get(appointment.serviceId) ?? "Onbekende dienst",
    }));
  }, [appointments, customers, services]);

  const handleSort = (field: SortField) => {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setSortOrder("asc");
    }
  };

  const visibleRows = useMemo(() => {
    const search = searchTerm.toLowerCase().trim();

    const filtered = search
      ? rows.filter(({ appointment, customerName, serviceName }) =>
          [
            customerName,
            serviceName,
            appointment.date,
            appointment.time,
            String(appointment.status),
          ].some((value) => value.toLowerCase().includes(search)),
        )
      : rows;

    return [...filtered].sort((a, b) => {
      let comparison = 0;

      switch (sortBy) {
        case "customer":
          comparison = a.customerName.localeCompare(b.customerName, "nl", {
            sensitivity: "base",
          });
          break;

        case "service":
          comparison = a.serviceName.localeCompare(b.serviceName, "nl", {
            sensitivity: "base",
          });
          break;

        case "date":
          comparison =
            `${a.appointment.date} ${a.appointment.time}`.localeCompare(
              `${b.appointment.date} ${b.appointment.time}`,
            );
          break;

        case "time":
          comparison = a.appointment.time.localeCompare(b.appointment.time);
          break;

        case "status":
          comparison = String(a.appointment.status).localeCompare(
            String(b.appointment.status),
            "nl",
          );
          break;
      }

      return sortOrder === "asc" ? comparison : -comparison;
    });
  }, [rows, searchTerm, sortBy, sortOrder]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Afspraken</h1>
        <p className="mt-1 text-sm text-gray-500">
          Beheer en bekijk alle geplande afspraken.
        </p>
      </div>
      <div className="relative w-full sm:max-w-sm">
        <Search
          size={16}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />
        <input
          type="search"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder="Zoek op naam, dienst, datum, tijd of status..."
          aria-label="Zoek afspraken"
          className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-9 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
      </div>
      {/* Mobiele sortering */}
      <div className="flex items-center gap-2 xl:hidden">
        <span className="shrink-0 text-sm text-gray-500">Sorteren op:</span>

        <select
          value={sortBy}
          onChange={(event) => handleSort(event.target.value as typeof sortBy)}
          className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        >
          <option value="customer">Klantnaam</option>
          <option value="service">Dienst</option>
          <option value="date">Datum</option>
          <option value="time">Tijd</option>
          <option value="status">Status</option>
        </select>

        <button
          type="button"
          onClick={() => handleSort(sortBy)}
          className="shrink-0 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
          aria-label="Sorteerrichting wijzigen"
        >
          {sortOrder === "asc" ? (
            <ChevronUp size={18} />
          ) : (
            <ChevronDown size={18} />
          )}
        </button>
      </div>
      {/* Mobiele en tabletweergave */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:hidden ">
        {visibleRows.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white px-4 py-10 text-center text-sm text-gray-500">
            {appointments.length === 0
              ? "Er zijn nog geen afspraken."
              : "Geen afspraken gevonden voor deze zoekopdracht."}
          </div>
        ) : (
          visibleRows.map(({ appointment, customerName, serviceName }) => (
            <div
              key={appointment.id}
              className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm sm:p-4"
            >
              {/* Klant en status */}
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-gray-900">
                    {customerName}
                  </p>

                  <p className="mt-1 truncate text-sm text-gray-500">
                    {serviceName}
                  </p>
                </div>

                <span
                  className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-semibold ${
                    appointment.status === AppointmentStatus.Pending
                      ? "border-amber-200 bg-amber-100 text-amber-800"
                      : appointment.status === AppointmentStatus.Confirmed
                        ? "border-blue-200 bg-blue-100 text-blue-800"
                        : appointment.status === AppointmentStatus.Completed
                          ? "border-emerald-200 bg-emerald-100 text-emerald-800"
                          : appointment.status === AppointmentStatus.Cancelled
                            ? "border-rose-200 bg-rose-100 text-rose-800"
                            : "border-gray-200 bg-gray-100 text-gray-700"
                  }`}
                >
                  {appointment.status}
                </span>
              </div>

              {/* Datum en tijd */}
              <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg bg-gray-50 p-3">
                <div>
                  <p className="text-xs text-gray-500">Datum</p>
                  <p className="mt-1 text-sm font-medium text-gray-900">
                    {appointment.date}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Tijd</p>
                  <p className="mt-1 text-sm font-medium text-gray-900">
                    {appointment.time}
                  </p>
                </div>
              </div>

              {/* Acties */}
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => setAppointmentToEdit(appointment)}
                  className="flex-1 rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
                >
                  Bewerken
                </button>

                <button
                  type="button"
                  onClick={() => setAppointmentToDelete(appointment)}
                  className="flex-1 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100"
                >
                  Verwijderen
                </button>
              </div>
            </div>
          ))
        )}
      </div>
      <div className="hidden overflow-x-auto rounded-xl border border-gray-200 bg-white xl:block">
        <table className="w-full min-w-[850px] text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-gray-600">
            <tr>
              <SortHeader
                label="Klant"
                field="customer"
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={handleSort}
              />
              <SortHeader
                label="Dienst"
                field="service"
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={handleSort}
              />
              <SortHeader
                label="Datum"
                field="date"
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={handleSort}
              />
              <SortHeader
                label="Tijd"
                field="time"
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={handleSort}
              />
              <SortHeader
                label="Status"
                field="status"
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={handleSort}
              />
              <th className="px-6 py-4 font-semibold">Actie</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {visibleRows.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-6 py-10 text-center text-gray-500"
                >
                  {appointments.length === 0
                    ? "Er zijn nog geen afspraken."
                    : "Geen afspraken gevonden voor deze zoekopdracht."}
                </td>
              </tr>
            ) : (
              visibleRows.map(({ appointment, customerName, serviceName }) => (
                <tr key={appointment.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-900">
                    {customerName}
                  </td>
                  <td className="px-6 py-4 text-gray-600">{serviceName}</td>
                  <td className="px-6 py-4 text-gray-600">
                    {appointment.date}
                  </td>
                  <td className="px-6 py-4 text-gray-600">
                    {appointment.time}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                        appointment.status === AppointmentStatus.Pending
                          ? "border-amber-200 bg-amber-100 text-amber-800"
                          : appointment.status === AppointmentStatus.Confirmed
                            ? "border-blue-200 bg-blue-100 text-blue-800"
                            : appointment.status === AppointmentStatus.Completed
                              ? "border-emerald-200 bg-emerald-100 text-emerald-800"
                              : appointment.status ===
                                  AppointmentStatus.Cancelled
                                ? "border-rose-200 bg-rose-100 text-rose-800"
                                : "border-gray-200 bg-gray-100 text-gray-700"
                      }`}
                    >
                      {appointment.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      type="button"
                      onClick={() => setAppointmentToEdit(appointment)}
                      className="mb-2 mr-2 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-100"
                    >
                      Bewerken
                    </button>
                    <button
                      type="button"
                      onClick={() => setAppointmentToDelete(appointment)}
                      className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100"
                    >
                      Verwijderen
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <Modal
        isOpen={appointmentToEdit !== null}
        onClose={() => setAppointmentToEdit(null)}
        title="Afspraak bewerken"
      >
        {appointmentToEdit && (
          <NewAppointmentForm
            onClose={() => setAppointmentToEdit(null)}
            appointmentToEdit={appointmentToEdit}
            onAppointmentUpdated={updateAppointment}
          />
        )}
      </Modal>
      {/* Delete Appointment Modal warning */}
      <ConfirmDeleteModal
        isOpen={appointmentToDelete !== null}
        onClose={() => setAppointmentToDelete(null)}
        onConfirm={() => {
          if (appointmentToDelete) {
            deleteAppointment(appointmentToDelete.id);
            setAppointmentToDelete(null);
          }
        }}
        itemName={
          rows.find((r) => r.appointment.id === appointmentToDelete?.id)
            ?.customerName ?? "onbekend"
        }
        itemType="Afspraak"
      />
    </div>
  );
}

export default Appointments;
