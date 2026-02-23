import { useEffect, useState } from "react";
import { apiFetch, formatDate } from "../api";
import { usePagination } from "../hooks/usePagination";
import { Pagination } from "./Pagination";
import {
  Alert,
  Badge,
  Button,
  EmptyState,
  Modal,
  Select,
  Spinner,
  Textarea,
} from "./UI";

function ConsultationForm({ initial, patients, onSuccess, onClose }) {
  const [form, setForm] = useState(
    initial
      ? {
          patient: initial.patient,
          symptoms: initial.symptoms,
          diagnosis: initial.diagnosis || "",
        }
      : { patient: "", symptoms: "", diagnosis: "" },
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
    if (!form.patient) errs.patient = "Required";
    if (!form.symptoms.trim()) errs.symptoms = "Required";
    return errs;
  };

  const submit = async () => {
    const errs = validate();
    if (Object.keys(errs).length) return setErrors(errs);
    setLoading(true);
    setServerError("");
    try {
      if (initial) {
        await apiFetch(`/consultations/${initial.id}/`, {
          method: "PATCH",
          body: JSON.stringify(form),
        });
      } else {
        await apiFetch("/consultations/", {
          method: "POST",
          body: JSON.stringify(form),
        });
      }
      onSuccess();
    } catch (e) {
      setServerError(e.data?.detail || "Something went wrong.");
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
      <Select
        label="Patient *"
        options={patients.map((p) => ({ value: p.id, label: p.full_name }))}
        value={form.patient}
        onChange={(e) => set("patient", e.target.value)}
        error={errors.patient}
        disabled={!!initial}
      />
      <Textarea
        label="Symptoms *"
        value={form.symptoms}
        onChange={(e) => set("symptoms", e.target.value)}
        placeholder="Describe the patient's symptoms…"
        error={errors.symptoms}
      />
      <Textarea
        label="Diagnosis (optional)"
        value={form.diagnosis}
        onChange={(e) => set("diagnosis", e.target.value)}
        placeholder="Initial diagnosis or clinical impression…"
      />
      <div className="flex gap-2 justify-end mt-2">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={submit} disabled={loading}>
          {loading
            ? "Saving…"
            : initial
              ? "Save Changes"
              : "Create Consultation"}
        </Button>
      </div>
    </>
  );
}

function SummaryModal({ consultation, onClose }) {
  return (
    <Modal title="AI Consultation Summary" onClose={onClose}>
      <div className="mb-5">
        <p className="text-[10px] font-medium text-zinc-400 uppercase tracking-wider mb-1">
          Patient
        </p>
        <p className="font-semibold text-zinc-900 dark:text-zinc-100">
          {consultation.patient_name}
        </p>
      </div>
      <div className="bg-gradient-to-br from-sky-500/5 via-blue-500/5 to-violet-500/5 dark:from-sky-500/10 dark:via-blue-500/10 dark:to-violet-500/10 border border-sky-200/50 dark:border-sky-700/30 rounded-xl p-5">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-sky-500">✦</span>
          <span className="text-xs font-medium text-sky-600 dark:text-sky-400 uppercase tracking-wider">
            AI Generated
          </span>
        </div>
        <pre className="whitespace-pre-wrap text-sm text-zinc-700 dark:text-zinc-300 font-sans leading-relaxed">
          {consultation.ai_summary}
        </pre>
      </div>
      <div className="mt-5 flex justify-end">
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      </div>
    </Modal>
  );
}

function DeleteConsultationModal({ onConfirm, onClose, loading }) {
  return (
    <Modal title="Delete Consultation" onClose={onClose}>
      <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-6">
        Are you sure you want to delete this consultation? Any AI summary will
        also be lost. This action cannot be undone.
      </p>
      <div className="flex gap-2 justify-end">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="danger" onClick={onConfirm} disabled={loading}>
          {loading ? "Deleting…" : "Delete Consultation"}
        </Button>
      </div>
    </Modal>
  );
}

function ConsultationCard({ c, patients, onRefresh }) {
  const [genLoading, setGenLoading] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [genError, setGenError] = useState("");
  const [data, setData] = useState(c);

  // Keep local data in sync if parent re-fetches
  useEffect(() => {
    setData(c);
  }, [c]);

  const generate = async () => {
    setGenLoading(true);
    setGenError("");
    try {
      const res = await apiFetch(
        `/consultations/${data.id}/generate-summary/`,
        { method: "POST" },
      );
      setData(res);
      setShowSummary(true);
    } catch {
      setGenError("Failed to generate summary.");
    } finally {
      setGenLoading(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await apiFetch(`/consultations/${data.id}/`, { method: "DELETE" });
      onRefresh();
    } catch {
      setDeleting(false);
      setShowDelete(false);
    }
  };

  return (
    <div className="grid grid-rows-[auto,1fr,auto] bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 hover:border-zinc-300 dark:hover:border-zinc-700 hover:shadow-sm transition-all duration-200 group">
      {showSummary && (
        <SummaryModal
          consultation={data}
          onClose={() => setShowSummary(false)}
        />
      )}
      {showEdit && (
        <Modal title="Edit Consultation" onClose={() => setShowEdit(false)}>
          <ConsultationForm
            initial={data}
            patients={patients}
            onSuccess={() => {
              setShowEdit(false);
              apiFetch(`/consultations/${data.id}/`)
                .then((res) => setData(res))
                .catch(() => {});
            }}
            onClose={() => setShowEdit(false)}
          />
        </Modal>
      )}
      {showDelete && (
        <DeleteConsultationModal
          onConfirm={handleDelete}
          onClose={() => setShowDelete(false)}
          loading={deleting}
        />
      )}

      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <p className="font-semibold text-sm text-zinc-900 dark:text-zinc-100">
            {data.patient_name}
          </p>
          <p className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-0.5">
            {formatDate(data.created_at)}
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <Badge
            text={data.ai_summary ? "✓ Summarized" : "Pending"}
            color={data.ai_summary ? "green" : "gray"}
          />
          <div className="flex gap-0.5 transition-opacity duration-150">
            <button
              onClick={() => setShowEdit(true)}
              className="w-7 h-7 flex items-center justify-center rounded-lg text-zinc-400 hover:text-sky-500 hover:bg-sky-50 dark:hover:bg-sky-500/10 transition-colors"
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
              className="w-7 h-7 flex items-center justify-center rounded-lg text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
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
      </div>

      {/* Body */}
      <div className="space-y-3 mb-4 max-h-[300px] overflow-y-auto">
        <div>
          <p className="text-[10px] font-semibold text-zinc-400 dark:text-zinc-600 uppercase tracking-widest mb-1">
            Symptoms
          </p>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
            {data.symptoms}
          </p>
        </div>
        {data.diagnosis && (
          <div>
            <p className="text-[10px] font-semibold text-zinc-400 dark:text-zinc-600 uppercase tracking-widest mb-1">
              Diagnosis
            </p>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {data.diagnosis}
            </p>
          </div>
        )}
      </div>

      {genError && <p className="text-red-500 text-xs mb-3">{genError}</p>}

      {/* Actions */}
      <div className="flex gap-2 pt-3 border-t border-zinc-100 dark:border-zinc-800">
        {data.ai_summary && (
          <Button
            variant="outline"
            className="flex-1 text-xs py-1.5"
            onClick={() => setShowSummary(true)}
          >
            View Summary
          </Button>
        )}
        <Button
          variant={data.ai_summary ? "secondary" : "success"}
          className="flex-1 text-xs py-1.5"
          onClick={generate}
          disabled={genLoading}
        >
          {genLoading ? (
            <>
              <svg
                className="w-3 h-3 animate-spin"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              Generating…
            </>
          ) : data.ai_summary ? (
            "↺ Regenerate"
          ) : (
            "✦ Generate Summary"
          )}
        </Button>
      </div>
    </div>
  );
}

export function ConsultationsSection({ onCountChange }) {
  const [showForm, setShowForm] = useState(false);
  const [filterPatient, setFilterPatient] = useState("");
  // We still need a flat patient list for the "select patient" dropdown
  const [allPatients, setAllPatients] = useState([]);

  const {
    data: consultations,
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
  } = usePagination("/consultations/");

  // Initial fetch + patient list for dropdowns
  useEffect(() => {
    goTo(1);
    apiFetch("/patients/")
      .then((d) => setAllPatients(d.results ?? d))
      .catch(() => {});
  }, [goTo]);

  useEffect(() => {
    onCountChange?.(count);
  }, [count, onCountChange]);

  // When filter changes, go back to page 1
  // (filter is client-side on the current page — for server-side filtering you'd add a query param)
  const handleFilterChange = (e) => {
    setFilterPatient(e.target.value);
  };

  const visible = filterPatient
    ? consultations.filter((c) => String(c.patient) === filterPatient)
    : consultations;

  return (
    <section>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
            Consultations
          </h2>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">
            {count} records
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
          New Consultation
        </Button>
      </div>

      {/* Patient filter */}
      {allPatients.length > 0 && (
        <div className="mb-5">
          <select
            className="border border-zinc-200 dark:border-zinc-700 rounded-xl px-3.5 py-2 text-sm bg-zinc-50 dark:bg-zinc-800/50 text-zinc-700 dark:text-zinc-300 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
            value={filterPatient}
            onChange={handleFilterChange}
          >
            <option value="">All Patients</option>
            {allPatients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.full_name}
              </option>
            ))}
          </select>
        </div>
      )}

      {showForm && (
        <Modal title="New Consultation" onClose={() => setShowForm(false)}>
          <ConsultationForm
            patients={allPatients}
            onSuccess={() => {
              setShowForm(false);
              goTo(1);
            }}
            onClose={() => setShowForm(false)}
          />
        </Modal>
      )}

      {error && <Alert type="error" msg={error} onClose={() => {}} />}

      {loading ? (
        <Spinner />
      ) : visible.length === 0 ? (
        <EmptyState
          icon="📋"
          title="No consultations yet"
          subtitle="Create your first consultation above"
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            {visible.map((c) => (
              <ConsultationCard
                key={c.id}
                c={c}
                patients={allPatients}
                onRefresh={refresh}
              />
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
