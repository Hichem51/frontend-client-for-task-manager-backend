import { useEffect, useMemo, useState } from "react";
import AuthView from "./components/AuthView";
import DashboardView from "./components/DashboardView";
import { activityApi, authApi, taskApi } from "./lib/api";

const tokenStorageKey = "orbit-tasks-token";

export default function App() {
  const [authMode, setAuthMode] = useState("login");
  const [token, setToken] = useState(() => localStorage.getItem(tokenStorageKey));
  const [profile, setProfile] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [filters, setFilters] = useState({
    search: "",
    status: "ALL",
  });
  const [booting, setBooting] = useState(true);
  const [authBusy, setAuthBusy] = useState(false);
  const [taskBusy, setTaskBusy] = useState(false);
  const [activityLoading, setActivityLoading] = useState(false);
  const [error, setError] = useState("");

  const visibleTasks = useMemo(() => {
    const search = filters.search.trim().toLowerCase();

    return tasks.filter((task) => {
      const matchesStatus = filters.status === "ALL" || task.status === filters.status;
      const matchesSearch =
        !search ||
        task.title.toLowerCase().includes(search) ||
        task.description.toLowerCase().includes(search);

      return matchesStatus && matchesSearch;
    });
  }, [filters, tasks]);

  useEffect(() => {
    const boot = async () => {
      if (!token) {
        setBooting(false);
        return;
      }

      try {
        const [profileResponse, tasksResponse] = await Promise.all([
          authApi.me(token),
          taskApi.list(token),
        ]);

        setProfile(profileResponse.user);
        setTasks(tasksResponse.tasks || []);

        if (profileResponse.user.role === "ADMIN") {
          setActivityLoading(true);
          const logsResponse = await activityApi.list(token);
          setActivityLogs(logsResponse.logs || []);
        }
      } catch (bootError) {
        resetSession();
        setError(bootError.message);
      } finally {
        setActivityLoading(false);
        setBooting(false);
      }
    };

    boot();
  }, [token]);

  const handleLogin = async (payload) => {
    setAuthBusy(true);
    setError("");

    try {
      const response = await authApi.login(payload);
      await storeSession(response);
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleRegister = async (payload) => {
    setAuthBusy(true);
    setError("");

    try {
      const response = await authApi.register(payload);
      await storeSession(response);
    } catch (registerError) {
      setError(registerError.message);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleCreateTask = async (payload) => {
    setTaskBusy(true);
    setError("");

    try {
      const response = await taskApi.create(token, payload);
      setTasks((current) => [response.task, ...current]);

      if (profile?.role === "ADMIN") {
        await refreshActivity();
      }
    } catch (taskError) {
      setError(taskError.message);
      throw taskError;
    } finally {
      setTaskBusy(false);
    }
  };

  const handleUpdateTask = async (taskId, payload) => {
    setTaskBusy(true);
    setError("");

    try {
      const response = await taskApi.update(token, taskId, payload);
      setTasks((current) =>
        current.map((task) => (task._id === taskId ? response.task : task))
      );

      if (profile?.role === "ADMIN") {
        await refreshActivity();
      }
    } catch (taskError) {
      setError(taskError.message);
      throw taskError;
    } finally {
      setTaskBusy(false);
    }
  };

  const handleDeleteTask = async (taskId) => {
    setTaskBusy(true);
    setError("");

    try {
      await taskApi.remove(token, taskId);
      setTasks((current) => current.filter((task) => task._id !== taskId));

      if (profile?.role === "ADMIN") {
        await refreshActivity();
      }
    } catch (taskError) {
      setError(taskError.message);
    } finally {
      setTaskBusy(false);
    }
  };

  const refreshActivity = async () => {
    if (profile?.role !== "ADMIN") {
      return;
    }

    setActivityLoading(true);

    try {
      const response = await activityApi.list(token);
      setActivityLogs(response.logs || []);
    } catch (activityError) {
      setError(activityError.message);
    } finally {
      setActivityLoading(false);
    }
  };

  const storeSession = async (response) => {
    localStorage.setItem(tokenStorageKey, response.token);
    setToken(response.token);
    setProfile(response.user);
    setError("");
    setBooting(false);

    try {
      const tasksResponse = await taskApi.list(response.token);
      setTasks(tasksResponse.tasks || []);

      if (response.user.role === "ADMIN") {
        setActivityLoading(true);
        const logsResponse = await activityApi.list(response.token);
        setActivityLogs(logsResponse.logs || []);
      } else {
        setActivityLogs([]);
      }
    } catch (sessionError) {
      setError(sessionError.message);
    } finally {
      setActivityLoading(false);
    }
  };

  const resetSession = () => {
    localStorage.removeItem(tokenStorageKey);
    setToken(null);
    setProfile(null);
    setTasks([]);
    setActivityLogs([]);
  };

  if (booting) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 px-6 text-white">
        <div className="rounded-[2rem] border border-white/10 bg-white/6 px-8 py-6 text-center shadow-2xl shadow-black/20 backdrop-blur-xl">
          <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Orbit Tasks</p>
          <h1 className="mt-3 font-display text-3xl">Preparing your workspace</h1>
          <p className="mt-3 text-slate-300">Checking your session and syncing tasks.</p>
        </div>
      </div>
    );
  }

  return profile ? (
    <DashboardView
      activityLoading={activityLoading}
      activityLogs={activityLogs}
      error={error}
      filters={filters}
      onCreateTask={handleCreateTask}
      onDeleteTask={handleDeleteTask}
      onFilterChange={(name, value) =>
        setFilters((current) => ({ ...current, [name]: value }))
      }
      onLogout={resetSession}
      onRefreshActivity={refreshActivity}
      onUpdateTask={handleUpdateTask}
      profile={profile}
      taskBusy={taskBusy}
      tasks={visibleTasks}
    />
  ) : (
    <AuthView
      authMode={authMode}
      busy={authBusy}
      error={error}
      onLogin={handleLogin}
      onModeChange={(mode) => {
        setError("");
        setAuthMode(mode);
      }}
      onRegister={handleRegister}
    />
  );
}
