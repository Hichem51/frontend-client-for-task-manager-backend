export const statusMeta = {
  TODO: {
    label: "To do",
    accent: "from-amber-300/80 to-orange-500/80",
    chip: "bg-amber-200/80 text-amber-950",
  },
  IN_PROGRESS: {
    label: "In progress",
    accent: "from-sky-300/80 to-cyan-500/80",
    chip: "bg-sky-200/80 text-sky-950",
  },
  DONE: {
    label: "Done",
    accent: "from-emerald-300/80 to-teal-500/80",
    chip: "bg-emerald-200/80 text-emerald-950",
  },
};

export const statusOptions = Object.keys(statusMeta);

export const formatDate = (value, options) => {
  if (!value) {
    return "No due date";
  }

  return new Intl.DateTimeFormat(
    "en",
    options || {
      month: "short",
      day: "numeric",
      year: "numeric",
    }
  ).format(new Date(value));
};

export const formatDateTime = (value) =>
  formatDate(value, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

export const toDateInputValue = (value) => {
  if (!value) {
    return "";
  }

  return new Date(value).toISOString().slice(0, 10);
};

export const getTaskTone = (task) => {
  if (!task.dueDate || task.status === "DONE") {
    return "text-slate-300";
  }

  const dueTime = new Date(task.dueDate).setHours(23, 59, 59, 999);

  if (dueTime < Date.now()) {
    return "text-rose-300";
  }

  return "text-amber-200";
};

export const groupTasksByStatus = (tasks) =>
  statusOptions.reduce((groups, status) => {
    groups[status] = tasks.filter((task) => task.status === status);
    return groups;
  }, {});

export const sanitizeTaskPayload = (payload) => ({
  title: payload.title.trim(),
  description: payload.description.trim(),
  status: payload.status,
  dueDate: payload.dueDate || undefined,
});
