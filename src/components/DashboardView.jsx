import { useEffect, useMemo, useState } from "react";
import {
  formatDate,
  formatDateTime,
  getTaskTone,
  groupTasksByStatus,
  sanitizeTaskPayload,
  statusMeta,
  statusOptions,
  toDateInputValue,
} from "../lib/utils";

const emptyTask = {
  title: "",
  description: "",
  status: "TODO",
  dueDate: "",
};

export default function DashboardView({
  activityLogs,
  activityLoading,
  error,
  filters,
  onCreateTask,
  onDeleteTask,
  onFilterChange,
  onLogout,
  onRefreshActivity,
  onUpdateTask,
  profile,
  taskBusy,
  tasks,
}) {
  const [taskForm, setTaskForm] = useState(emptyTask);
  const [editingTask, setEditingTask] = useState(null);
  const groups = useMemo(() => groupTasksByStatus(tasks), [tasks]);
  const completionRate = tasks.length ? Math.round((groups.DONE.length / tasks.length) * 100) : 0;
  const upcomingTasks = useMemo(
    () =>
      [...tasks]
        .filter((task) => task.dueDate && task.status !== "DONE")
        .sort((left, right) => new Date(left.dueDate) - new Date(right.dueDate))
        .slice(0, 3),
    [tasks]
  );

  useEffect(() => {
    if (editingTask) {
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "";
      };
    }

    return undefined;
  }, [editingTask]);

  const submitTask = async (event) => {
    event.preventDefault();

    try {
      await onCreateTask(sanitizeTaskPayload(taskForm));
      setTaskForm(emptyTask);
    } catch (error) {
      return;
    }
  };

  const saveEdit = async (event) => {
    event.preventDefault();
    await onUpdateTask(editingTask._id, sanitizeTaskPayload(editingTask));
    setEditingTask(null);
  };

  return (
    <div className="min-h-screen bg-[#f4efe6] text-slate-900">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <header className="overflow-hidden rounded-[2rem] bg-slate-950 text-white shadow-2xl shadow-slate-900/20">
          <div className="relative isolate px-6 py-8 sm:px-8 lg:px-10">
            <div className="absolute inset-y-0 right-0 w-80 bg-[radial-gradient(circle_at_center,_rgba(250,204,21,0.25),_transparent_48%)]" />
            <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent" />
            <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.28em] text-slate-400">Mission control</p>
                <h1 className="mt-3 font-display text-3xl sm:text-4xl">
                  Welcome back, {profile.name.split(" ")[0]}
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
                  Organize work, keep deadlines visible, and move faster without leaving your task
                  board.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <InfoChip label={profile.role} value="Access level" />
                <InfoChip label={formatDate(profile.createdAt)} value="Member since" />
                <button
                  className="rounded-full border border-white/15 bg-white/8 px-5 py-3 text-sm font-semibold transition hover:bg-white/14"
                  onClick={onLogout}
                  type="button"
                >
                  Sign out
                </button>
              </div>
            </div>
          </div>
        </header>

        {error ? (
          <div className="mt-6 rounded-[1.5rem] border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700 shadow-sm shadow-rose-100/70">
            {error}
          </div>
        ) : null}

        <section className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Total tasks" value={tasks.length} tone="bg-slate-950 text-white" />
          <StatCard label="In progress" value={groups.IN_PROGRESS.length} tone="bg-sky-100 text-sky-950" />
          <StatCard label="Done" value={`${completionRate}%`} tone="bg-emerald-100 text-emerald-950" />
          <StatCard label="Upcoming" value={upcomingTasks.length} tone="bg-amber-100 text-amber-950" />
        </section>

        <section className="mt-6 grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <form
            className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/70 sm:p-6"
            onSubmit={submitTask}
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Create task</p>
                <h2 className="mt-2 font-display text-2xl">Add a new piece of work</h2>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-slate-600">
                Linked to your API
              </span>
            </div>

            <div className="mt-6 grid gap-4">
              <Field label="Title">
                <input
                  className="input-base"
                  maxLength="150"
                  minLength="3"
                  onChange={(event) =>
                    setTaskForm((current) => ({ ...current, title: event.target.value }))
                  }
                  placeholder="Design landing page copy"
                  required
                  value={taskForm.title}
                />
              </Field>

              <Field label="Description">
                <textarea
                  className="input-base min-h-28 resize-y"
                  maxLength="1000"
                  onChange={(event) =>
                    setTaskForm((current) => ({ ...current, description: event.target.value }))
                  }
                  placeholder="Add context, blockers, or expected outcome"
                  value={taskForm.description}
                />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Status">
                  <select
                    className="input-base"
                    onChange={(event) =>
                      setTaskForm((current) => ({ ...current, status: event.target.value }))
                    }
                    value={taskForm.status}
                  >
                    {statusOptions.map((status) => (
                      <option key={status} value={status}>
                        {statusMeta[status].label}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Due date">
                  <input
                    className="input-base"
                    onChange={(event) =>
                      setTaskForm((current) => ({ ...current, dueDate: event.target.value }))
                    }
                    type="date"
                    value={taskForm.dueDate}
                  />
                </Field>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                className="rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                disabled={taskBusy}
                type="submit"
              >
                {taskBusy ? "Saving..." : "Create task"}
              </button>
              <button
                className="rounded-full border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                onClick={() => setTaskForm(emptyTask)}
                type="button"
              >
                Reset
              </button>
            </div>
          </form>

          <aside className="grid gap-6">
            <section className="rounded-[1.75rem] bg-[linear-gradient(160deg,_#dbeafe_0%,_#f8fafc_45%,_#fef3c7_100%)] p-6 shadow-sm shadow-slate-200/70">
              <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Focus radar</p>
              <h2 className="mt-2 font-display text-2xl text-slate-900">What needs attention next</h2>
              <div className="mt-5 space-y-3">
                {upcomingTasks.length ? (
                  upcomingTasks.map((task) => (
                    <article key={task._id} className="rounded-3xl bg-white/80 p-4 shadow-sm">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-semibold text-slate-900">{task.title}</p>
                          <p className={`mt-2 text-sm ${getTaskTone(task)}`}>
                            Due {formatDate(task.dueDate)}
                          </p>
                        </div>
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusMeta[task.status].chip}`}>
                          {statusMeta[task.status].label}
                        </span>
                      </div>
                    </article>
                  ))
                ) : (
                  <div className="rounded-3xl bg-white/80 p-4 text-sm text-slate-600 shadow-sm">
                    No urgent dates right now. You have breathing room.
                  </div>
                )}
              </div>
            </section>

            <section className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/70">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Profile</p>
                  <h2 className="mt-2 font-display text-2xl">Session details</h2>
                </div>
                {profile.role === "ADMIN" ? (
                  <button
                    className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-600 transition hover:bg-slate-50"
                    onClick={onRefreshActivity}
                    type="button"
                  >
                    Refresh logs
                  </button>
                ) : null}
              </div>

              <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                <Detail label="Email" value={profile.email} />
                <Detail label="Role" value={profile.role} />
                <Detail label="Joined" value={formatDate(profile.createdAt)} />
                <Detail label="Updated" value={formatDate(profile.updatedAt)} />
              </dl>
            </section>
          </aside>
        </section>

        <section className="mt-6 rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/70 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Board filters</p>
              <h2 className="mt-2 font-display text-2xl">Tasks in motion</h2>
            </div>

            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px] lg:w-[36rem]">
              <input
                className="input-base"
                onChange={(event) => onFilterChange("search", event.target.value)}
                placeholder="Search title or description"
                value={filters.search}
              />
              <select
                className="input-base"
                onChange={(event) => onFilterChange("status", event.target.value)}
                value={filters.status}
              >
                <option value="ALL">All statuses</option>
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {statusMeta[status].label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-6 grid gap-4 xl:grid-cols-3">
            {statusOptions.map((status) => (
              <section
                key={status}
                className="rounded-[1.5rem] border border-slate-200 bg-slate-50/70 p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-xl">{statusMeta[status].label}</h3>
                    <p className="mt-1 text-sm text-slate-500">{groups[status].length} tasks</p>
                  </div>
                  <div className={`h-3 w-20 rounded-full bg-gradient-to-r ${statusMeta[status].accent}`} />
                </div>

                <div className="mt-4 space-y-3">
                  {groups[status].length ? (
                    groups[status].map((task) => (
                      <article key={task._id} className="rounded-[1.35rem] bg-white p-4 shadow-sm">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h4 className="font-semibold text-slate-900">{task.title}</h4>
                            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                              {task.description || "No description provided."}
                            </p>
                          </div>
                          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusMeta[task.status].chip}`}>
                            {statusMeta[task.status].label}
                          </span>
                        </div>

                        <div className="mt-4 flex items-center justify-between gap-3 text-sm">
                          <span className={getTaskTone(task)}>
                            {task.dueDate ? `Due ${formatDate(task.dueDate)}` : "No due date"}
                          </span>
                          <span className="text-slate-400">Created {formatDate(task.createdAt)}</span>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2">
                          <button
                            className="rounded-full bg-slate-950 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-slate-800"
                            onClick={() =>
                              setEditingTask({
                                ...task,
                                dueDate: toDateInputValue(task.dueDate),
                              })
                            }
                            type="button"
                          >
                            Edit
                          </button>
                          <button
                            className="rounded-full border border-rose-200 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-rose-600 transition hover:bg-rose-50"
                            onClick={() => onDeleteTask(task._id)}
                            type="button"
                          >
                            Delete
                          </button>
                        </div>
                      </article>
                    ))
                  ) : (
                    <div className="rounded-[1.35rem] border border-dashed border-slate-300 bg-white/70 p-4 text-sm text-slate-500">
                      No tasks here yet.
                    </div>
                  )}
                </div>
              </section>
            ))}
          </div>
        </section>

        {profile.role === "ADMIN" ? (
          <section className="mt-6 rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/70 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Admin view</p>
                <h2 className="mt-2 font-display text-2xl">Recent activity logs</h2>
              </div>
              {activityLoading ? (
                <span className="text-sm text-slate-500">Loading...</span>
              ) : null}
            </div>

            <div className="mt-6 overflow-hidden rounded-[1.5rem] border border-slate-200">
              <div className="hidden grid-cols-[1.2fr_0.7fr_1fr] bg-slate-50 px-5 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 md:grid">
                <span>Details</span>
                <span>User</span>
                <span>Time</span>
              </div>

              <div className="divide-y divide-slate-200">
                {activityLogs.length ? (
                  activityLogs.map((log) => (
                    <div
                      key={log._id}
                      className="grid gap-2 px-5 py-4 md:grid-cols-[1.2fr_0.7fr_1fr] md:items-center"
                    >
                      <div>
                        <p className="font-semibold text-slate-900">{log.details}</p>
                        <p className="mt-1 text-sm text-slate-500">
                          {log.action} {log.entityType}
                        </p>
                      </div>
                      <div className="text-sm text-slate-600">
                        {log.user?.name || "Unknown user"}
                        <div className="text-slate-400">{log.user?.email}</div>
                      </div>
                      <div className="text-sm text-slate-500">{formatDateTime(log.createdAt)}</div>
                    </div>
                  ))
                ) : (
                  <div className="px-5 py-8 text-sm text-slate-500">
                    No activity logs available yet.
                  </div>
                )}
              </div>
            </div>
          </section>
        ) : null}
      </div>

      {editingTask ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4">
          <form
            className="w-full max-w-2xl rounded-[2rem] bg-[#fbf8f1] p-6 shadow-2xl shadow-slate-950/30"
            onSubmit={saveEdit}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Edit task</p>
                <h2 className="mt-2 font-display text-2xl">{editingTask.title}</h2>
              </div>
              <button
                className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
                onClick={() => setEditingTask(null)}
                type="button"
              >
                Close
              </button>
            </div>

            <div className="mt-6 grid gap-4">
              <Field label="Title">
                <input
                  className="input-base"
                  maxLength="150"
                  minLength="3"
                  onChange={(event) =>
                    setEditingTask((current) => ({ ...current, title: event.target.value }))
                  }
                  required
                  value={editingTask.title}
                />
              </Field>

              <Field label="Description">
                <textarea
                  className="input-base min-h-28 resize-y"
                  maxLength="1000"
                  onChange={(event) =>
                    setEditingTask((current) => ({ ...current, description: event.target.value }))
                  }
                  value={editingTask.description}
                />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Status">
                  <select
                    className="input-base"
                    onChange={(event) =>
                      setEditingTask((current) => ({ ...current, status: event.target.value }))
                    }
                    value={editingTask.status}
                  >
                    {statusOptions.map((status) => (
                      <option key={status} value={status}>
                        {statusMeta[status].label}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Due date">
                  <input
                    className="input-base"
                    onChange={(event) =>
                      setEditingTask((current) => ({ ...current, dueDate: event.target.value }))
                    }
                    type="date"
                    value={editingTask.dueDate || ""}
                  />
                </Field>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                className="rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                disabled={taskBusy}
                type="submit"
              >
                {taskBusy ? "Saving..." : "Save changes"}
              </button>
              <button
                className="rounded-full border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                onClick={() => setEditingTask(null)}
                type="button"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div className="rounded-3xl bg-slate-50 p-4">
      <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">{label}</dt>
      <dd className="mt-2 text-sm text-slate-700">{value}</dd>
    </div>
  );
}

function Field({ children, label }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      {children}
    </label>
  );
}

function InfoChip({ label, value }) {
  return (
    <div className="rounded-full border border-white/12 bg-white/8 px-4 py-3">
      <div className="text-[0.65rem] font-semibold uppercase tracking-[0.24em] text-slate-400">
        {value}
      </div>
      <div className="mt-1 text-sm font-semibold text-white">{label}</div>
    </div>
  );
}

function StatCard({ label, tone, value }) {
  return (
    <article className={`rounded-[1.6rem] p-5 shadow-sm shadow-slate-200/70 ${tone}`}>
      <p className="text-xs font-semibold uppercase tracking-[0.24em] opacity-70">{label}</p>
      <p className="mt-4 font-display text-4xl">{value}</p>
    </article>
  );
}
