"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api/client";
import { cn, formatDate } from "@/lib/utils";
import { formatINR, formatINRCompact } from "@/lib/pricing/engine";
import { CarFormModal } from "./CarFormModal";
import type {
  Car,
  ConfigurationWithCar,
  TestDriveRequest,
  TestDriveStatus,
  User,
} from "@/types";

type Tab = "cars" | "test-drives" | "configurations" | "users";

const TABS: { id: Tab; label: string }[] = [
  { id: "cars", label: "Models" },
  { id: "test-drives", label: "Test drives" },
  { id: "configurations", label: "Configurations" },
  { id: "users", label: "Users" },
];

const STATUSES: TestDriveStatus[] = ["NEW", "CONTACTED", "SCHEDULED", "CLOSED"];

export function AdminDashboard() {
  const { toast } = useToast();
  const [tab, setTab] = useState<Tab>("cars");
  const [cars, setCars] = useState<Car[] | null>(null);
  const [testDrives, setTestDrives] = useState<(TestDriveRequest & { carName: string })[] | null>(null);
  const [configs, setConfigs] = useState<ConfigurationWithCar[] | null>(null);
  const [users, setUsers] = useState<User[] | null>(null);
  const [editingCar, setEditingCar] = useState<Car | "new" | null>(null);

  const loadCars = useCallback(async () => {
    const res = await api<Car[]>("/api/cars");
    if (res.ok) setCars(res.data);
    else toast(res.error.message, "error");
  }, [toast]);

  const loadTab = useCallback(
    async (t: Tab) => {
      if (t === "cars") return loadCars();
      if (t === "test-drives") {
        const res = await api<(TestDriveRequest & { carName: string })[]>("/api/admin/test-drives");
        if (res.ok) setTestDrives(res.data);
        else toast(res.error.message, "error");
      }
      if (t === "configurations") {
        const res = await api<ConfigurationWithCar[]>("/api/admin/configurations");
        if (res.ok) setConfigs(res.data);
        else toast(res.error.message, "error");
      }
      if (t === "users") {
        const res = await api<User[]>("/api/admin/users");
        if (res.ok) setUsers(res.data);
        else toast(res.error.message, "error");
      }
    },
    [loadCars, toast],
  );

  useEffect(() => {
    loadTab(tab);
  }, [tab, loadTab]);

  const deleteCar = async (car: Car) => {
    if (!window.confirm(`Delete ${car.name}? This removes its options, images and configurations.`)) return;
    const res = await api<{ deleted: boolean }>(`/api/admin/cars/${car.id}`, { method: "DELETE" });
    if (res.ok) {
      toast(`${car.name} deleted.`, "success");
      loadCars();
    } else toast(res.error.message, "error");
  };

  const setStatus = async (id: string, status: TestDriveStatus) => {
    const res = await api(`/api/admin/test-drives/${id}`, { method: "PUT", json: { status } });
    if (res.ok) {
      setTestDrives((prev) => prev?.map((t) => (t.id === id ? { ...t, status } : t)) ?? null);
      toast("Status updated.", "success");
    } else toast(res.error.message, "error");
  };

  const skeleton = (
    <div className="space-y-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="skeleton h-16 w-full rounded-xl" />
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-carbon-950 pt-28 pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="text-eyebrow">Admin</p>
        <h1 className="text-display mt-2 text-4xl font-semibold text-steel-100">Dashboard</h1>

        <div className="mt-10 flex gap-2 overflow-x-auto rounded-full border border-carbon-700 bg-carbon-900 p-1.5 sm:inline-flex" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                "whitespace-nowrap rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] transition-colors",
                tab === t.id ? "bg-steel-100 text-carbon-950" : "text-steel-300 hover:text-steel-100",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="mt-8">
          {/* ------------------------------------------------- Models tab */}
          {tab === "cars" && (
            <div>
              <div className="mb-5 flex justify-end">
                <Button size="sm" onClick={() => setEditingCar("new")}>
                  Add model
                </Button>
              </div>
              {!cars ? (
                skeleton
              ) : cars.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-carbon-600 p-10 text-center text-steel-400">
                  No models yet. Add your first one.
                </p>
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-carbon-700">
                  <table className="w-full min-w-[720px] text-left text-sm">
                    <thead className="bg-carbon-900 text-[11px] uppercase tracking-[0.18em] text-steel-400">
                      <tr>
                        <th className="px-5 py-4">Model</th>
                        <th className="px-5 py-4">Type</th>
                        <th className="px-5 py-4">Base price</th>
                        <th className="px-5 py-4">0–100</th>
                        <th className="px-5 py-4">Range</th>
                        <th className="px-5 py-4">Power</th>
                        <th className="px-5 py-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-carbon-800 bg-carbon-850">
                      {cars.map((car) => (
                        <tr key={car.id}>
                          <td className="px-5 py-3.5 font-medium text-steel-100">{car.name}</td>
                          <td className="px-5 py-3.5 text-steel-400">{car.type}</td>
                          <td className="px-5 py-3.5 text-steel-100">{formatINRCompact(car.basePrice)}</td>
                          <td className="px-5 py-3.5 text-steel-400">{car.accelSec}s</td>
                          <td className="px-5 py-3.5 text-steel-400">{car.rangeKm} km</td>
                          <td className="px-5 py-3.5 text-steel-400">{car.powerHp} HP</td>
                          <td className="px-5 py-3.5">
                            <div className="flex justify-end gap-2">
                              <Button variant="ghost" size="sm" onClick={() => setEditingCar(car)}>
                                Edit
                              </Button>
                              <Button variant="danger" size="sm" onClick={() => deleteCar(car)}>
                                Delete
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* --------------------------------------------- Test drives tab */}
          {tab === "test-drives" &&
            (!testDrives ? (
              skeleton
            ) : testDrives.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-carbon-600 p-10 text-center text-steel-400">
                No test-drive requests yet.
              </p>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-carbon-700">
                <table className="w-full min-w-[820px] text-left text-sm">
                  <thead className="bg-carbon-900 text-[11px] uppercase tracking-[0.18em] text-steel-400">
                    <tr>
                      <th className="px-5 py-4">Name</th>
                      <th className="px-5 py-4">Contact</th>
                      <th className="px-5 py-4">City</th>
                      <th className="px-5 py-4">Model</th>
                      <th className="px-5 py-4">Date</th>
                      <th className="px-5 py-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-carbon-800 bg-carbon-850">
                    {testDrives.map((td) => (
                      <tr key={td.id}>
                        <td className="px-5 py-3.5 font-medium text-steel-100">{td.name}</td>
                        <td className="px-5 py-3.5 text-steel-400">
                          {td.email}
                          <span className="block text-xs">{td.phone}</span>
                        </td>
                        <td className="px-5 py-3.5 text-steel-400">{td.city}</td>
                        <td className="px-5 py-3.5 text-steel-100">{td.carName}</td>
                        <td className="px-5 py-3.5 text-steel-400">{formatDate(td.preferredDate)}</td>
                        <td className="px-5 py-3.5">
                          <select
                            value={td.status}
                            onChange={(e) => setStatus(td.id, e.target.value as TestDriveStatus)}
                            aria-label={`Status for ${td.name}`}
                            className="rounded-lg border border-carbon-600 bg-carbon-900 px-2.5 py-1.5 text-xs text-steel-100"
                          >
                            {STATUSES.map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}

          {/* ------------------------------------------- Configurations tab */}
          {tab === "configurations" &&
            (!configs ? (
              skeleton
            ) : configs.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-carbon-600 p-10 text-center text-steel-400">
                No saved configurations yet.
              </p>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-carbon-700">
                <table className="w-full min-w-[680px] text-left text-sm">
                  <thead className="bg-carbon-900 text-[11px] uppercase tracking-[0.18em] text-steel-400">
                    <tr>
                      <th className="px-5 py-4">Name</th>
                      <th className="px-5 py-4">Model</th>
                      <th className="px-5 py-4">Total price</th>
                      <th className="px-5 py-4">Options</th>
                      <th className="px-5 py-4">Updated</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-carbon-800 bg-carbon-850">
                    {configs.map((config) => (
                      <tr key={config.id}>
                        <td className="px-5 py-3.5 font-medium text-steel-100">{config.name}</td>
                        <td className="px-5 py-3.5 text-steel-400">{config.car.name}</td>
                        <td className="px-5 py-3.5 text-accent-400">{formatINR(config.totalPrice)}</td>
                        <td className="px-5 py-3.5 text-xs text-steel-400">
                          {Object.entries(config.selections)
                            .filter(([, v]) => v)
                            .slice(0, 4)
                            .map(([k, v]) => `${k}: ${v}`)
                            .join(" · ")}
                          …
                        </td>
                        <td className="px-5 py-3.5 text-steel-400">{formatDate(config.updatedAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}

          {/* -------------------------------------------------- Users tab */}
          {tab === "users" &&
            (!users ? (
              skeleton
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-carbon-700">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead className="bg-carbon-900 text-[11px] uppercase tracking-[0.18em] text-steel-400">
                    <tr>
                      <th className="px-5 py-4">Name</th>
                      <th className="px-5 py-4">Email</th>
                      <th className="px-5 py-4">Role</th>
                      <th className="px-5 py-4">Joined</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-carbon-800 bg-carbon-850">
                    {users.map((user) => (
                      <tr key={user.id}>
                        <td className="px-5 py-3.5 font-medium text-steel-100">{user.name}</td>
                        <td className="px-5 py-3.5 text-steel-400">{user.email}</td>
                        <td className="px-5 py-3.5">
                          <span
                            className={cn(
                              "rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.15em]",
                              user.role === "ADMIN" ? "bg-accent-500/15 text-accent-400" : "bg-carbon-700 text-steel-300",
                            )}
                          >
                            {user.role}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-steel-400">{formatDate(user.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
        </div>
      </div>

      {editingCar && (
        <CarFormModal
          car={editingCar === "new" ? null : editingCar}
          onClose={() => setEditingCar(null)}
          onSaved={() => {
            setEditingCar(null);
            loadCars();
          }}
        />
      )}
    </div>
  );
}
