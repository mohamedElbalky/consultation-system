import { useEffect, useState } from "react";
import { apiFetch, formatDate } from "../api";
import { usePagination } from "../hooks/usePagination";
import { Pagination } from "./Pagination";
import { Alert, Button, EmptyState, Input, Modal, Spinner } from "./UI";

function PatientAvatar({ name }) {
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const colors = [
    "from-sky-400 to-blue-600",
    "from-violet-400 to-purple-600",
    "from-emerald-400 to-teal-600",
    "from-amber-400 to-orange-500",
    "from-pink-400 to-rose-600",
  ];
  const color = colors[name.charCodeAt(0) % colors.length];
  return (
    <div
      className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center text-white text-xs font-bold flex-shrink-0 shadow-sm`}
    >
      {initials}
    </div>
  );
}

function PatientForm({ initial, onSuccess, onClose }) {
  const [form, setForm] = useState(
    initial
      ? {
          full_name: initial.full_name,
          date_of_birth: initial.date_of_birth,
          email: initial.email,
        }
      : { full_name: "", date_of_birth: "", email: "" },
  );
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: "" }));
  };

  const validate = () => {
    const errs = {};
    if (!form.full_name.trim()) errs.full_name = "Required";
    if (!form.date_of_birth) errs.date_of_birth = "Required";
    if (!form.email.trim()) errs.email = "Required";
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = "Invalid email";
    return errs;
  };

  const submit = async () => {
    const errs = validate();
    if (Object.keys(errs).length) return setErrors(errs);
    setLoading(true);
    setServerError("");
    try {
      if (initial) {
        await apiFetch(`/patients/${initial.id}/`, {
          method: "PATCH",
          body: JSON.stringify(form),
        });
      } else {
        await apiFetch("/patients/", {
          method: "POST",
          body: JSON.stringify(form),
        });
      }
      onSuccess();
    } catch (e) {
      setServerError(
        e.data?.email?.[0] || e.data?.detail || "Something went wrong.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Alert
        type="error"
        msg={serverError}
        onClose={() => setServerError("")}
      />
      <Input
        label="Full Name *"
        value={form.full_name}
        onChange={(e) => set("full_name", e.target.value)}
        placeholder="Jane Smith"
        error={errors.full_name}
      />
      <Input
        label="Date of Birth *"
        type="date"
        value={form.date_of_birth}
        onChange={(e) => set("date_of_birth", e.target.value)}
        error={errors.date_of_birth}
      />
      <Input
        label="Email *"
        type="email"
        value={form.email}
        onChange={(e) => set("email", e.target.value)}
        placeholder="jane@example.com"
        error={errors.email}
      />
      <div className="flex gap-2 justify-end mt-2">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={submit} disabled={loading}>
          {loading ? "Saving…" : initial ? "Save Changes" : "Create Patient"}
        </Button>
      </div>
    </>
  );
}

function DeleteConfirmModal({ name, onConfirm, onClose, loading }) {
  return (
    <Modal title="Delete Patient" onClose={onClose}>
      <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-6">
        Are you sure you want to delete{" "}
        <span className="font-semibold text-zinc-900 dark:text-zinc-100">
          {name}
        </span>
        ? This will also remove all their consultations. This action cannot be
        undone.
      </p>
      <div className="flex gap-2 justify-end">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="danger" onClick={onConfirm} disabled={loading}>
          {loading ? "Deleting…" : "Delete Patient"}
        </Button>
      </div>
    </Modal>
  );
}

function PatientCard({ p, onRefresh }) {
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await apiFetch(`/patients/${p.id}/`, { method: "DELETE" });
      onRefresh();
    } catch {
      setDeleting(false);
      setShowDelete(false);
    }
  };

  return (
    <>
      {showEdit && (
        <Modal title="Edit Patient" onClose={() => setShowEdit(false)}>
          <PatientForm
            initial={p}
            onSuccess={() => {
              setShowEdit(false);
              onRefresh();
            }}
            onClose={() => setShowEdit(false)}
          />
        </Modal>
      )}
      {showDelete && (
        <DeleteConfirmModal
          name={p.full_name}
          onConfirm={handleDelete}
          onClose={() => setShowDelete(false)}
          loading={deleting}
        />
      )}

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-4 flex items-center gap-4 hover:border-sky-300/50 dark:hover:border-sky-700/50 hover:shadow-sm transition-all duration-200 group">
        <PatientAvatar name={p.full_name} />
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm text-zinc-900 dark:text-zinc-100 truncate">
            {p.full_name}
          </p>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 truncate mt-0.5">
            {p.email}
          </p>
        </div>
        <div className="text-right flex-shrink-0 mr-1">
          <p className="text-[10px] text-zinc-400 dark:text-zinc-600 uppercase tracking-wider">
            DOB
          </p>
          <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400 mt-0.5">
            {formatDate(p.date_of_birth)}
          </p>
        </div>
        <div className="flex gap-1  transition-opacity duration-150 flex-shrink-0">
          <button
            onClick={() => setShowEdit(true)}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-zinc-400 hover:text-sky-500 hover:bg-sky-50 dark:hover:bg-sky-500/10 transition-colors"
            title="Edit"
          >
            <svg
              className="w-3.5 h-3.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.8}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z"
              />
            </svg>
          </button>
          <button
            onClick={() => setShowDelete(true)}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
            title="Delete"
          >
            <svg
              className="w-3.5 h-3.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.8}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
              />
            </svg>
          </button>
        </div>
      </div>
    </>
  );
}

export function PatientsSection({ onCountChange }) {
  const [showForm, setShowForm] = useState(false);
  const {
    data: patients,
    loading,
    error,
    page,
    count,
    totalPages,
    PAGE_SIZE,
    hasNext,
    hasPrev,
    goTo,
    next,
    prev,
    refresh,
  } = usePagination("/patients/");

  // Kick off first fetch
  useEffect(() => {
    goTo(1);
  }, [goTo]);

  // Bubble total count up to App for StatsBar
  useEffect(() => {
    onCountChange?.(count);
  }, [count, onCountChange]);

  const handleSuccess = () => {
    setShowForm(false);
    refresh();
  };

  return (
    <section>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
            Patients
          </h2>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">
            {count} registered
          </p>
        </div>
        <Button onClick={() => setShowForm(true)}>
          <svg
            className="w-3.5 h-3.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 4.5v15m7.5-7.5h-15"
            />
          </svg>
          New Patient
        </Button>
      </div>

      {showForm && (
        <Modal title="Register New Patient" onClose={() => setShowForm(false)}>
          <PatientForm
            onSuccess={handleSuccess}
            onClose={() => setShowForm(false)}
          />
        </Modal>
      )}

      {error && <Alert type="error" msg={error} onClose={() => {}} />}

      {loading ? (
        <Spinner />
      ) : patients.length === 0 ? (
        <EmptyState
          icon="🧑‍⚕️"
          title="No patients yet"
          subtitle="Create your first patient above"
        />
      ) : (
        <>
          <div className="grid gap-2">
            {patients.map((p) => (
              <PatientCard key={p.id} p={p} onRefresh={refresh} />
            ))}
          </div>

          <Pagination
            page={page}
            totalPages={totalPages}
            count={count}
            pageSize={PAGE_SIZE}
            hasNext={hasNext}
            hasPrev={hasPrev}
            onGoTo={goTo}
            onNext={next}
            onPrev={prev}
          />
        </>
      )}
    </section>
  );
}
